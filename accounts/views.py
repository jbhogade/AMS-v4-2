#-------------- Start Code for User Master -----------------
"""Manage separate AMS-v4-2 login accounts using Django authentication."""
from django.contrib.auth import get_user_model, update_session_auth_hash
from django.contrib.auth.forms import PasswordChangeForm
from django.db import transaction
from django.http import HttpResponseForbidden
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_http_methods
from .forms import AccountForm
from .models import AccountProfile, SecurityEvent, Role
from .policy import can_manage, can_edit, role_for, RANK
from recovery.vault import refresh_if_enabled

User = get_user_model()

def log(actor, target, action, detail=""):
    SecurityEvent.objects.create(actor=actor.username, target=target.username, action=action, detail=detail)

@require_http_methods(["GET"])
def user_master(request):
    if not can_manage(request.user):
        return HttpResponseForbidden("User Master requires Super Root or Supreme Root.")
    users = []
    for user in User.objects.select_related("ams_profile").order_by("username"):
        if can_edit(request.user, user):
            profile = getattr(user, "ams_profile", None)
            users.append({"user": user, "role": dict(Role.choices).get(role_for(user), ""),
                          "site": profile.site if profile else "", "self": user.pk == request.user.pk})
    return render(request, "accounts/users.html", {"users": users, "current_page": "users"})

@require_http_methods(["GET", "POST"])
def account_edit(request, pk=None):
    if not can_manage(request.user):
        return HttpResponseForbidden("Account management is unavailable.")
    target = get_object_or_404(User, pk=pk) if pk else None
    if target and not can_edit(request.user, target):
        return HttpResponseForbidden("You cannot manage this account.")
    form = AccountForm(request.POST or None, actor=request.user, instance=target)
    if target and target.pk == request.user.pk:
        form.fields["role"].disabled = True
    if request.method == "POST" and form.is_valid():
        # Django superusers retain their bootstrap role and cannot be demoted here.
        if target and target.is_superuser and form.cleaned_data["role"] != Role.SUPREME_ROOT:
            form.add_error("role", "A Django superuser remains Supreme Root.")
        else:
            with transaction.atomic():
                user = form.save()
                log(request.user, user, "update" if target else "create", form.cleaned_data["role"])
                transaction.on_commit(lambda: refresh_if_enabled(user.username, retire=True))
            return redirect("user_master")
    return render(request, "accounts/form.html", {"form": form, "editing": bool(target), "current_page": "users"})

@require_http_methods(["POST"])
def account_status(request, pk):
    target = get_object_or_404(User, pk=pk)
    if not can_edit(request.user, target) or target.pk == request.user.pk or role_for(target) == Role.SUPREME_ROOT or (role_for(target) == Role.SUPER_ROOT and role_for(request.user) != Role.SUPREME_ROOT):
        return HttpResponseForbidden("This account cannot be changed here.")
    with transaction.atomic():
        target.is_active = not target.is_active
        target.save(update_fields=["is_active"])
        log(request.user, target, "activate" if target.is_active else "deactivate")
        transaction.on_commit(lambda: refresh_if_enabled(target.username, retire=True))
    return redirect("user_master")

@require_http_methods(["GET", "POST"])
def account_password_change(request):
    form = PasswordChangeForm(request.user, request.POST or None)
    if request.method == "POST" and form.is_valid():
        with transaction.atomic():
            user = form.save()
            AccountProfile.objects.filter(user=user).update(must_change_password=False)
            log(user, user, "password_change")
            transaction.on_commit(lambda: refresh_if_enabled(user.username))
        update_session_auth_hash(request, user)
        return redirect("dashboard")
    return render(request, "accounts/password.html", {"form": form})
#-------------- End of the code ------------------------------
