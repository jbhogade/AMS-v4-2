#-------------- Start Code for Operations pages -----------------
"""Render inventory workflows without a database connection."""
from django.http import Http404
from django.shortcuts import render
from assets.views import SAMPLE_ASSETS
from employees.views import SAMPLE_EMPLOYEES
from .availability import UNDER_PROCESS_PAGES

PAGES = {
    "distribution": ("Asset Distribution", "Review direct and team holdings by employee."),
    "lifecycle": ("Asset Lifecycle Report", "Review assignment, return and other inventory events."),
    "consumables": ("Consumable Master", "Record stock, restocking and usage."),
    "spare-parts": ("Spare Parts Master", "Track parts and usage against equipment."),
    "accessories": ("Accessories Master", "Maintain accessories by asset category and type."),
    "mobiles": ("Mobile Master", "Track handsets, assignments and linked SIM cards."),
    "sim-cards": ("SIM Card Master", "Track SIM issues and linked handsets."),
    "administration": ("System Administrator", "Maintain shared lookup values."),
    "access": ("User Access & Roles", "Preview role permissions and review activity."),
}


def portal_page(request, page):
    """Serve only known pages and provide fictional starting records."""
    if page not in PAGES:
        raise Http404("Unknown inventory page")
    title, description = PAGES[page]
    if page in UNDER_PROCESS_PAGES:
        return render(request, "operations/under_process.html", {
            "current_page": page, "page_title": title,
        })
    return render(request, "operations/portal.html", {
        "current_page": page, "page_title": title, "description": description,
        "seed": {"employees": SAMPLE_EMPLOYEES, "assets": SAMPLE_ASSETS},
    })
#-------------- End of the code -------------------
