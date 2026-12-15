from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.dependencies import get_current_user, require_admin
from app.db.store import DataStore
from app.models.issue_report import IssueReportAdminUpdate, IssueReportCreate
from app.services.audit_service import log_activity

analyst_issues_router = APIRouter()
admin_issues_router = APIRouter(dependencies=[Depends(require_admin)])


@analyst_issues_router.post('', status_code=status.HTTP_201_CREATED)
def submit_issue_report(
    payload: IssueReportCreate,
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict:
    if current_user.get('role') != 'ANALYST':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Only Fraud Analysts can submit analyst issue reports.',
        )

    description = payload.description.strip()
    if payload.problem == 'Other' and not description:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail='Please describe the problem when selecting "Other".',
        )

    org_id = current_user.get('organization_id')
    if not org_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Analyst is not assigned to an organization.',
        )

    org = DataStore.get_organization(org_id)
    if not org or org.get('status') not in ('APPROVED', 'ACTIVE'):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Your organization is suspended, revoked, or inactive.',
        )

    now_iso = datetime.now(timezone.utc).isoformat()
    doc = {
        'report_id': f'ISS-{uuid.uuid4().hex[:8].upper()}',
        'analyst_id': current_user['user_id'],
        'analyst_name': current_user['name'],
        'analyst_email': current_user['email'],
        'organization_id': org['organization_id'],
        'organization_name': org['organization_name'],
        'problem': payload.problem,
        'description': description,
        'status': 'NEW',
        'admin_response': '',
        'responded_by': None,
        'responded_at': None,
        'is_read': False,
        'created_at': now_iso,
        'updated_at': now_iso,
    }
    created = DataStore.create_issue_report(doc)
    log_activity(
        user_id=current_user['user_id'],
        actor_name=current_user['name'],
        actor_email=current_user['email'],
        actor_role='ANALYST',
        organization_id=org['organization_id'],
        action='ISSUE_REPORTED',
        description=f"Reported issue {created['report_id']}: {created['problem']}",
        timestamp=now_iso,
    )
    return {'status': 'success', 'report': created}


@analyst_issues_router.get('/mine')
def list_my_issue_reports(current_user: dict[str, Any] = Depends(get_current_user)) -> dict:
    if current_user.get('role') != 'ANALYST':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Only Fraud Analysts can access personal analyst issue reports.',
        )
    org_id = current_user.get('organization_id')
    reports = DataStore.list_issue_reports(
        analyst_id=current_user['user_id'],
        organization_id=org_id,
    )
    return {'status': 'success', 'reports': reports}


@admin_issues_router.get('/unread-count')
def get_unread_issue_count() -> dict:
    all_reports = DataStore.list_issue_reports()
    unread_count = sum(1 for r in all_reports if not r.get('is_read', False))
    new_count = sum(1 for r in all_reports if r.get('status') == 'NEW')
    return {'unread_count': unread_count, 'new_count': new_count}


@admin_issues_router.get('')
def admin_list_issue_reports(
    organization_id: str = Query(default='ALL'),
    status_filter: str = Query(default='ALL', alias='status'),
    search: str = Query(default=''),
    date: str = Query(default=''),
) -> dict:
    all_reports = DataStore.list_issue_reports()
    q = search.strip().lower()
    date_prefix = date.strip()

    filtered = []
    for report in all_reports:
        if organization_id != 'ALL' and report.get('organization_id') != organization_id:
            continue
        if status_filter != 'ALL' and report.get('status') != status_filter:
            continue
        if date_prefix and not str(report.get('created_at', '')).startswith(date_prefix):
            continue
        if q:
            haystack = (
                f"{report.get('report_id', '')} "
                f"{report.get('analyst_name', '')} "
                f"{report.get('analyst_email', '')} "
                f"{report.get('problem', '')}"
            ).lower()
            if q not in haystack:
                continue
        filtered.append(report)

    unread_count = sum(1 for r in all_reports if not r.get('is_read', False))
    stats = {
        'total': len(all_reports),
        'unread': unread_count,
        'new': sum(1 for r in all_reports if r.get('status') == 'NEW'),
        'in_progress': sum(1 for r in all_reports if r.get('status') == 'IN_PROGRESS'),
        'resolved': sum(1 for r in all_reports if r.get('status') == 'RESOLVED'),
    }
    return {
        'status': 'success',
        'reports': filtered,
        'unread_count': unread_count,
        'stats': stats,
    }


@admin_issues_router.post('/mark-all-read')
def admin_mark_all_issues_read() -> dict:
    now_iso = datetime.now(timezone.utc).isoformat()
    updated_count = DataStore.mark_all_issue_reports_read(now_iso)
    return {'status': 'success', 'marked_read': updated_count}


@admin_issues_router.post('/{report_id}/read')
def admin_mark_issue_read(report_id: str) -> dict:
    existing = DataStore.get_issue_report(report_id)
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Issue report not found.')
    now_iso = datetime.now(timezone.utc).isoformat()
    updated = DataStore.update_issue_report(report_id, {'is_read': True, 'updated_at': now_iso}) or existing
    return {'status': 'success', 'report': updated}


@admin_issues_router.get('/{report_id}')
def admin_get_issue_report(report_id: str) -> dict:
    report = DataStore.get_issue_report(report_id)
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Issue report not found.')
    return {'status': 'success', 'report': report}


@admin_issues_router.patch('/{report_id}')
def admin_update_issue_report(
    report_id: str,
    payload: IssueReportAdminUpdate,
    admin: dict[str, Any] = Depends(require_admin),
) -> dict:
    existing = DataStore.get_issue_report(report_id)
    if not existing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Issue report not found.')

    now_iso = datetime.now(timezone.utc).isoformat()
    patch: dict[str, Any] = {'updated_at': now_iso}
    if payload.status is not None:
        patch['status'] = payload.status
    if payload.is_read is not None:
        patch['is_read'] = payload.is_read
    else:
        patch['is_read'] = True

    if payload.admin_response is not None:
        patch['admin_response'] = payload.admin_response.strip()
        patch['responded_by'] = admin['email']
        patch['responded_at'] = now_iso

    updated = DataStore.update_issue_report(report_id, patch) or existing
    log_activity(
        user_id=admin['user_id'],
        actor_name=admin['name'],
        actor_email=admin['email'],
        actor_role='ADMIN',
        organization_id=existing.get('organization_id'),
        action='ISSUE_UPDATED',
        description=f"Updated issue {report_id} status to {updated.get('status')}",
        timestamp=now_iso,
    )
    return {'status': 'success', 'report': updated}
