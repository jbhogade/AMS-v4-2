#-------------- Start Code for inventory page availability -----------------
"""Control which inventory pages are visible during development."""

# Remove a page slug from this set when its workflow is ready to open.
UNDER_PROCESS_PAGES = frozenset({
    "consumables", "spare-parts", "accessories", "mobiles", "sim-cards",
    "distribution", "lifecycle", "administration", "access",
})


def portal_availability(request):
    """Share page availability with the portal navigation."""
    return {"under_process_pages": UNDER_PROCESS_PAGES}
#-------------- End of the code -------------------
