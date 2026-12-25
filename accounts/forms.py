#-------------- Start Code for account forms -----------------
from django import forms
from django.contrib.auth import get_user_model, password_validation
from django.core.exceptions import ValidationError
from .models import Role, AccountProfile

User = get_user_model()

class AccountForm(forms.Form):
    username = forms.CharField(max_length=150)
    full_name = forms.CharField(max_length=150)
    role = forms.ChoiceField()
    site = forms.CharField(max_length=160)
    email = forms.EmailField(required=False)
    password = forms.CharField(required=False, widget=forms.PasswordInput, strip=False,
                               help_text="Required for new accounts. The user must change it at first sign-in.")

    def __init__(self, *args, actor, instance=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.instance = instance
        from .policy import assignable_roles
        self.fields["role"].choices = assignable_roles(actor)
        if instance:
            self.fields["username"].disabled = True
            self.fields["password"].required = False
            from .policy import role_for
            self.initial.update(username=instance.username, full_name=instance.first_name or instance.username,
                email=instance.email, role=role_for(instance),
                site=getattr(getattr(instance, "ams_profile", None), "site", ""))

    def clean_username(self):
        name = self.cleaned_data["username"].strip()
        if not all(c.isalnum() or c in "._@+-" for c in name):
            raise ValidationError("Use letters, numbers or . _ @ + -.")
        query = User.objects.filter(username__iexact=name)
        if self.instance:
            query = query.exclude(pk=self.instance.pk)
        if query.exists():
            raise ValidationError("This username is already in use.")
        return name

    def clean_password(self):
        password = self.cleaned_data.get("password") or ""
        if not self.instance and not password:
            raise ValidationError("A password is required for a new account.")
        if password:
            candidate = User(username=self.cleaned_data.get("username", ""), first_name=self.cleaned_data.get("full_name", ""),
                             email=self.cleaned_data.get("email", ""))
            password_validation.validate_password(password, candidate)
        return password

    def save(self):
        d = self.cleaned_data
        user = self.instance or User(username=d["username"])
        user.first_name, user.email = d["full_name"], d["email"]
        if d["password"]:
            user.set_password(d["password"])
        user.save()
        profile, created = AccountProfile.objects.get_or_create(user=user, defaults={"must_change_password": bool(d["password"])})
        profile.role, profile.site = d["role"], d["site"]
        if d["password"]:
            profile.must_change_password = True
        profile.save()
        return user
#-------------- End of the code ------------------------------
