from __future__ import annotations

import uuid
from datetime import datetime, timezone

from app.db.store import DataStore


def log_activity(
    *,
    user_id: str,
    action: str,
    description: str,
    actor_name: str = '',
    actor_email: str = '',
    actor_role: str = '',
    organization_id: str | None = None,
    timestamp: str | None = None,
) -> dict:
    """Persist an audit activity log entry to the database."""
    entry = {
        'log_id': f'LOG-{uuid.uuid4().hex[:10].upper()}',
        'user_id': user_id,
        'actor_name': actor_name,
        'actor_email': actor_email,
        'actor_role': actor_role,
        'organization_id': organization_id,
        'action': action,
        'description': description,
        'timestamp': timestamp or datetime.now(timezone.utc).isoformat(),
    }
    return DataStore.append_activity_log(entry)
