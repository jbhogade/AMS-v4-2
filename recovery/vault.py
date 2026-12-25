#-------------- Start Code for encrypted root recovery -----------------
"""Encrypted, external recovery snapshots. Never print password hashes or keys."""
import json
import logging
import os
import tempfile
import threading
from pathlib import Path
from cryptography.fernet import Fernet, InvalidToken
from django.conf import settings
from django.contrib.auth import get_user_model
from django.utils import timezone
from accounts.models import Role
from accounts.policy import role_for

logger = logging.getLogger(__name__)
_lock = threading.RLock()
ROOT_ROLES = (Role.SUPER_ROOT, Role.SUPREME_ROOT)

class VaultError(Exception):
    pass

def configured():
    return bool(os.environ.get("AMS_RECOVERY_FILE") and os.environ.get("AMS_RECOVERY_KEY"))

def vault_config():
    if not configured():
        raise VaultError("Set AMS_RECOVERY_FILE and AMS_RECOVERY_KEY first.")
    path = Path(os.environ["AMS_RECOVERY_FILE"]).expanduser()
    if not path.is_absolute():
        raise VaultError("The recovery file must use an absolute path outside the project.")
    path = path.resolve()
    if path == Path(settings.BASE_DIR).resolve() or Path(settings.BASE_DIR).resolve() in path.parents:
        raise VaultError("Keep the recovery file outside the project repository.")
    try:
        cipher = Fernet(os.environ["AMS_RECOVERY_KEY"].encode("ascii"))
    except (ValueError, UnicodeError):
        raise VaultError("The recovery key is invalid.") from None
    return path, cipher

def read_vault():
    path, cipher = vault_config()
    try:
        data = json.loads(cipher.decrypt(path.read_bytes()).decode("utf-8"))
        if data.get("version") != 1 or not isinstance(data.get("accounts"), dict):
            raise ValueError()
        return data
    except FileNotFoundError:
        raise VaultError("The recovery backup has not been created.") from None
    except (OSError, InvalidToken, ValueError, UnicodeError, TypeError):
        raise VaultError("The recovery backup could not be read or decrypted.") from None

def write_vault(data):
    path, cipher = vault_config()
    if not path.parent.is_dir():
        raise VaultError("Create and restrict the external recovery folder first.")
    content = cipher.encrypt(json.dumps(data, ensure_ascii=False).encode("utf-8"))
    temp = None
    try:
        fd, temp = tempfile.mkstemp(prefix=".ams-recovery-", dir=path.parent)
        with os.fdopen(fd, "wb") as stream:
            stream.write(content)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temp, path)
    except OSError:
        raise VaultError("The recovery backup could not be written.") from None
    finally:
        if temp and os.path.exists(temp):
            os.unlink(temp)

def snapshot_user(user):
    profile = getattr(user, "ams_profile", None)
    return {"pk": user.pk, "username": user.username, "password_hash": user.password,
            "first_name": user.first_name, "last_name": user.last_name, "email": user.email,
            "role": role_for(user), "site": profile.site if profile else "",
            "is_superuser": user.is_superuser, "is_staff": user.is_staff,
            "must_change_password": profile.must_change_password if profile else False}

def refresh_vault(*, initialize=False, forget=(), restored=(), only=None, retire=()):
    """Preserve missing or unexpectedly changed entries for explicit review."""
    with _lock:
        path, _ = vault_config()
        if path.exists():
            data = read_vault()
        elif initialize:
            data = {"version": 1, "accounts": {}}
        else:
            raise VaultError("The recovery backup has not been created.")
        entries = data["accounts"]
        User = get_user_model()
        for name in forget:
            if User.objects.filter(username__iexact=name).exists():
                raise VaultError("Only missing accounts can be forgotten.")
            if name not in entries:
                raise VaultError("The requested account is not in the backup.")
            del entries[name]
        users = list(User.objects.select_related("ams_profile").all())
        selected = None if only is None else {n.casefold() for n in only}
        restored_names = {n.casefold() for n in restored}
        retired_names = {n.casefold() for n in retire}
        existing = {u.username.casefold(): u for u in users}
        for name, old in list(entries.items()):
            user = existing.get(name.casefold())
            if (name.casefold() in retired_names and user and user.pk == old["pk"]
                    and (not user.is_active or role_for(user) not in ROOT_ROLES)):
                del entries[name]
        for user in users:
            if selected is not None and user.username.casefold() not in selected:
                continue
            if not user.is_active or role_for(user) not in ROOT_ROLES:
                continue
            old = next((v for n, v in entries.items() if n.casefold() == user.username.casefold()), None)
            if old and old["pk"] != user.pk and user.username.casefold() not in restored_names:
                continue
            entries[user.username] = snapshot_user(user)
        if initialize and not entries:
            raise VaultError("No active root accounts were found to back up.")
        data["updated_at"] = timezone.now().isoformat()
        write_vault(data)
        return len(entries)

def check_vault():
    if not configured():
        return {"state": "unconfigured", "missing": [], "conflicts": []}
    try:
        data = read_vault()
    except VaultError as exc:
        return {"state": "unavailable", "message": str(exc), "missing": [], "conflicts": []}
    User = get_user_model()
    missing, conflicts, stale = [], [], []
    for name, entry in data["accounts"].items():
        user = User.objects.filter(username__iexact=name).first()
        if not user:
            missing.append(name)
        elif user.pk != entry["pk"] or not user.is_active or role_for(user) not in ROOT_ROLES:
            conflicts.append(name)
        elif snapshot_user(user) != entry:
            stale.append(name)
    return {"state": "ready", "missing": missing, "conflicts": conflicts, "stale": stale, "updated_at": data.get("updated_at")}

def refresh_if_enabled(username=None, *, retire=False):
    if not configured():
        return
    try:
        path, _ = vault_config()
        if path.exists():
            refresh_vault(only=(username,) if username else None, retire=(username,) if retire and username else ())
    except Exception:
        # Do not expose key material or password hashes in application logs.
        logger.warning("Root recovery backup refresh failed; review recovery status.")

#-------------- End of the code ------------------------------
