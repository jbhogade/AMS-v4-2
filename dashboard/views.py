#-------------- Start Code for inventory dashboard report -----------------
"""Report current persisted inventory without changing the dashboard layout."""
from datetime import timedelta
from django.db.models import F
from django.shortcuts import render
from django.utils import timezone
from records import models as M

def dashboard(request):
    """Build report values from current database records."""
    today = timezone.localdate()
    assets = M.Asset.objects.all()
    consumables = M.Consumable.objects.all()
    parts = M.SparePart.objects.all()
    accessories = M.Accessory.objects.all()
    mobiles = M.Mobile.objects.all()
    sims = M.SimCard.objects.all()
    counts = [q.count() for q in (assets, consumables, parts, accessories, mobiles, sims)]
    total = sum(counts)
    assigned = set(M.Assignment.objects.exclude(assignment_status__iexact="Returned").values_list("asset_id", flat=True))
    low = sum(q.filter(qty__lte=F("reorder")).count() for q in (consumables, parts))
    due = assets.filter(warranty_end__gte=today.isoformat(), warranty_end__lte=(today + timedelta(days=30)).isoformat()).count()
    categories = [(label, count, round(count * 100 / total) if total else 0, color)
                  for label, count, color in zip(
                      ("Assets", "Consumables", "Spare parts", "Equipment & accessories"),
                      (counts[0], counts[1], counts[2], sum(counts[3:])),
                      ("violet", "cyan", "blue", "amber"))]
    inventory = []
    for query, category in ((assets, "Asset"), (consumables, "Consumable"), (parts, "Spare part"),
                            (accessories, "Accessory"), (mobiles, "Mobile"), (sims, "SIM card")):
        for row in query.order_by("position")[:10]:
            name = row.payload.get("name") or " ".join(str(row.payload.get(k) or "") for k in ("make", "model")).strip() or row.key
            inventory.append({"name": name, "tag": row.key, "category": category,
                              "location": row.payload.get("current_site") or row.payload.get("site") or "—",
                              "status": "Assigned" if row.key in assigned else row.payload.get("status") or "In stock"})
    activity = []
    for event in M.InventoryEvent.objects.order_by("-at", "-date")[:6]:
        activity.append((event.event or "Inventory updated", event.record_key, event.at or event.date or "—", "IN"))
    return render(request, "dashboard/index.html", {
        "current_page": "dashboard", "total": total,
        "metrics": [("Tracked items", total, "All inventory"), ("In use", len(assigned - {""}), "Assigned items"),
                    ("Low stock", low, "At or below reorder level"), ("Warranty due", due, "Next 30 days")],
        "categories": categories, "inventory": inventory[:10], "activity": activity,
    })
#-------------- End of the code ------------------------------
