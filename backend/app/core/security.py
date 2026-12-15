from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

from dotenv import find_dotenv, load_dotenv

load_dotenv(find_dotenv(usecwd=True))

_PBKDF2_ITERATIONS = 310_000


def hash_password(password: str) -> str:
    """Hash a plaintext password using PBKDF2-HMAC-SHA256 with a random salt."""
    if not password or len(password) < 6:
        raise ValueError('Password must be at least 6 characters long.')
    salt = secrets.token_bytes(16)
    derived = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, _PBKDF2_ITERATIONS)
    return f"pbkdf2_sha256${_PBKDF2_ITERATIONS}${salt.hex()}${derived.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a plaintext password against a stored PBKDF2-HMAC-SHA256 hash."""
    if not password or not stored_hash:
        return False
    try:
        algorithm, iterations_str, salt_hex, hash_hex = stored_hash.split('$', 3)
        if algorithm != 'pbkdf2_sha256':
            return False
        iterations = int(iterations_str)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)
        candidate = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, iterations)
        return hmac.compare_digest(candidate, expected)
    except Exception:
        return False


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b'=').decode('ascii')


def _b64url_decode(data: str) -> bytes:
    padding = '=' * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def _get_jwt_secret() -> bytes:
    secret = os.getenv('JWT_SECRET', '').strip()
    if not secret:
        secret = 'finguard-fallback-dev-secret-configure-env'
    return secret.encode('utf-8')


def create_access_token(payload: dict[str, Any], expires_hours: int | None = None) -> str:
    """Create a signed HS256 JWT token for authenticated FinGuard sessions."""
    hours = expires_hours or int(os.getenv('JWT_EXPIRES_HOURS', '24') or 24)
    now = datetime.now(timezone.utc)
    claims = {
        **payload,
        'iat': int(now.timestamp()),
        'exp': int((now + timedelta(hours=hours)).timestamp()),
    }
    header_b64 = _b64url_encode(json.dumps({'alg': 'HS256', 'typ': 'JWT'}, separators=(',', ':')).encode('utf-8'))
    payload_b64 = _b64url_encode(json.dumps(claims, separators=(',', ':')).encode('utf-8'))
    signing_input = f'{header_b64}.{payload_b64}'.encode('ascii')
    signature = hmac.new(_get_jwt_secret(), signing_input, hashlib.sha256).digest()
    return f'{header_b64}.{payload_b64}.{_b64url_encode(signature)}'


def decode_access_token(token: str) -> dict[str, Any] | None:
    """Verify signature and expiration of an HS256 JWT token and return claims."""
    if not token:
        return None
    try:
        parts = token.split('.')
        if len(parts) != 3:
            return None
        header_b64, payload_b64, sig_b64 = parts
        signing_input = f'{header_b64}.{payload_b64}'.encode('ascii')
        expected_sig = hmac.new(_get_jwt_secret(), signing_input, hashlib.sha256).digest()
        actual_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, actual_sig):
            return None
        claims = json.loads(_b64url_decode(payload_b64).decode('utf-8'))
        exp = claims.get('exp')
        if exp is None or datetime.now(timezone.utc).timestamp() > float(exp):
            return None
        return claims
    except Exception:
        return None
