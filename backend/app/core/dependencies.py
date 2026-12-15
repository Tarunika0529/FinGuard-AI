from __future__ import annotations

from typing import Any

from fastapi import Depends, Header, HTTPException, status

from app.core.security import decode_access_token
from app.db.store import DataStore


def sanitize_user(user: dict[str, Any], organization_name: str | None = None) -> dict[str, Any]:
    """Return user payload without sensitive password hash."""
    return {
        'user_id': user['user_id'],
        'name': user['name'],
        'email': user['email'],
        'role': user['role'],
        'organization_id': user.get('organization_id'),
        'organization_name': organization_name,
        'status': user.get('status', 'ACTIVE'),
        'access_status': user.get('access_status', 'GRANTED'),
        'last_login': user.get('last_login'),
        'created_at': user.get('created_at'),
    }


def get_current_user(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    """Authenticate Bearer JWT and enforce account/organization active status."""
    if not authorization or not authorization.lower().startswith('bearer '):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Authentication credentials were not provided.',
        )
    token = authorization.split(' ', 1)[1].strip()
    claims = decode_access_token(token)
    if not claims or not claims.get('sub'):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid or expired session token.',
        )

    user = DataStore.get_user_by_id(str(claims['sub']))
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='User account no longer exists.',
        )

    if user.get('role') not in ('ADMIN', 'ANALYST'):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Unsupported user role.',
        )

    if user.get('status') != 'ACTIVE' or user.get('access_status') != 'GRANTED':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Your account is inactive or platform access has been revoked.',
        )

    org_name: str | None = None
    if user['role'] == 'ANALYST':
        org_id = user.get('organization_id')
        if not org_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail='Analyst account is not assigned to any organization.',
            )
        org = DataStore.get_organization(org_id)
        if not org or org.get('status') not in ('APPROVED', 'ACTIVE'):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail='Your organization is suspended, revoked, or not approved. Contact your administrator.',
            )
        org_name = org.get('organization_name')

    enriched = dict(user)
    enriched['organization_name'] = org_name
    return enriched


def require_admin(current_user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    """Restrict endpoint strictly to ADMIN role."""
    if current_user.get('role') != 'ADMIN':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Administrator privileges are required for this operation.',
        )
    return current_user


def get_scoped_organization_id(current_user: dict[str, Any] = Depends(get_current_user)) -> str | None:
    """Return mandatory organization_id for ANALYST, or None for ADMIN."""
    if current_user.get('role') == 'ANALYST':
        return current_user['organization_id']
    return None
