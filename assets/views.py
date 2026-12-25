#-------------- Start Code for Asset Master preview data -----------------
"""Provide fictional records without connecting a database."""
from django.shortcuts import render
from employees.views import SAMPLE_EMPLOYEES

# Each asset has a stable preview key and a separate display identifier.
SAMPLE_ASSETS = []


def asset_list(request):
    """Render the asset directory and employee choices for local preview actions."""
    return render(request, "assets/index.html", {
        "current_page": "assets",
        "asset_seed": SAMPLE_ASSETS,
        "employee_seed": SAMPLE_EMPLOYEES,
    })
#-------------- End of the code -------------------
