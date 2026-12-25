#-------------- Start Code for authenticated data endpoints -----------------
"""Authenticated, CSRF-protected endpoints for the Django portal."""
import json
from django.http import JsonResponse
from django.db import transaction, DatabaseError
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_http_methods
from .service import KEYS, read_document, write_document
from .models import PortalDocument
from accounts.policy import can_write, can_update_document

def error(message, status):
    return JsonResponse({"error": message}, status=status)

@ensure_csrf_cookie
@require_http_methods(["GET", "POST"])
def documents(request):
    if not request.user.is_authenticated:
        return error("Sign in to continue.", 401)
    try:
        if request.method == "GET":
            return JsonResponse({"documents": {k: read_document(k) for k in KEYS}})
        if not can_write(request.user):
            return error("Your role cannot change portal records.", 403)
        body = json.loads(request.body)
        key = body.get("key")
        if key not in KEYS:
            return error("Unknown collection.", 400)
        value = body.get("value")
        if value is not None and not isinstance(value, dict):
            return error("Invalid document.", 400)
        if not can_update_document(request.user, key, value, read_document(key)["value"]):
            return error("Your role cannot change master settings.", 403)
        revision = write_document(key, value, body.get("revision"))
        return JsonResponse({"revision": revision})
    except (ValueError, TypeError, KeyError, json.JSONDecodeError) as exc:
        return error(str(exc), 400)
    except RuntimeError as exc:
        return error(str(exc), 409)
    except DatabaseError:
        return error("Database unavailable. Check the connection and migrations.", 503)

@require_http_methods(["POST"])
def import_browser(request):
    """Import only into an empty database; keep original browser storage untouched."""
    if not request.user.is_authenticated:
        return error("Sign in to continue.", 401)
    if not can_write(request.user):
        return error("Your role cannot import or clean portal records.", 403)
    try:
        from .sample_cleanup import clean_documents
        incoming = json.loads(request.body).get("documents", {})
        if not isinstance(incoming, dict) or any(k not in KEYS for k in incoming):
            return error("Invalid browser data.", 400)
        cleaned = clean_documents(incoming)
        with transaction.atomic():
            if PortalDocument.objects.filter(revision__gt=0).exists():
                return error("The database already contains portal data. Import is only available before the first save.", 409)
            for key, value in cleaned.items():
                if value is not None:
                    if not isinstance(value, dict) or not can_update_document(request.user, key, value, None):
                        return error("Your role cannot import master settings.", 403)
            for key, value in cleaned.items():
                if value is not None:
                    write_document(key, value, 0)
        return JsonResponse({"ok": True})
    except (ValueError, TypeError, KeyError, json.JSONDecodeError) as exc:
        return error(str(exc), 400)
    except (RuntimeError, DatabaseError):
        return error("Import failed. Check the database connection and try again.", 409)
#-------------- End of the code ------------------------------

#-------------- Start Code for optional browser sample cleanup -----------------
@require_http_methods(["POST"])
def clean_browser(request):
    """Return cleaned copies without modifying any database records."""
    if not request.user.is_authenticated:
        return error("Sign in to continue.", 401)
    if not can_write(request.user):
        return error("Your role cannot import or clean portal records.", 403)
    try:
        from .sample_cleanup import clean_documents
        incoming = json.loads(request.body).get("documents", {})
        if not isinstance(incoming, dict) or any(k not in KEYS for k in incoming):
            return error("Invalid browser data.", 400)
        return JsonResponse({"documents": clean_documents(incoming)})
    except (ValueError, TypeError, KeyError, json.JSONDecodeError) as exc:
        return error(str(exc), 400)
#-------------- End of browser sample cleanup ------------------------------
