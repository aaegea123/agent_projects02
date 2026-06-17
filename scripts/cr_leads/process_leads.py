"""
Process raw Apify Google Maps data into clean cr_leads.json.
Deduplicates by name+address, adds Google search URL, extracts owner name.

Usage:
  python process_leads.py
"""

import json
import re
import datetime
import urllib.parse
from pathlib import Path

RAW_DIR = Path(__file__).parent.parent.parent / "data" / "raw"
DATA_DIR = Path(__file__).parent.parent.parent / "data"


def extract_city(address):
    if not address:
        return ""
    parts = address.split(",")
    for part in reversed(parts):
        part = part.strip()
        if "Costa Rica" in part or not part:
            continue
        if any(c.isdigit() for c in part):
            continue
        return part
    return ""


def detect_category(item):
    name = (item.get("title") or item.get("name") or "").lower()
    categories = [c.lower() for c in (item.get("categories") or [])]
    combined = name + " ".join(categories)
    if any(w in combined for w in ["hotel", "hostel", "lodge", "resort", "inn", "bungalow", "villa", "posada"]):
        return "hotel"
    return "restaurant"


def build_google_search_url(name, city):
    query = f"{name} {city} Costa Rica".strip()
    return f"https://www.google.com/search?q={urllib.parse.quote_plus(query)}"


def normalise(item):
    name = item.get("title") or item.get("name") or ""
    address = item.get("address") or item.get("street") or ""
    phone_raw = item.get("phone") or item.get("phoneUnformatted") or ""
    phone = re.sub(r"[^\d+\-\s()]", "", str(phone_raw)).strip() if phone_raw else None
    city = extract_city(address)

    owner_info = item.get("additionalInfo", {}) or {}
    owner_name = None
    if isinstance(owner_info, dict):
        owner_name = owner_info.get("ownerName") or owner_info.get("owner")

    if not owner_name:
        reviews = item.get("reviews") or []
        if reviews and isinstance(reviews, list):
            first_review = reviews[0] if reviews else {}
            owner_name = first_review.get("responseFromOwnerText") and None

    return {
        "name": name,
        "owner_name": owner_name or None,
        "category": detect_category(item),
        "phone": phone,
        "address": address,
        "city": city,
        "rating": item.get("totalScore") or item.get("rating"),
        "review_count": item.get("reviewsCount") or item.get("reviewCount") or 0,
        "google_maps_url": item.get("url") or item.get("placeUrl") or "",
        "google_search_url": build_google_search_url(name, city),
        "website": item.get("website") or None,
        "scraped_date": datetime.date.today().isoformat(),
    }


def dedup_key(lead):
    name = (lead.get("name") or "").lower().strip()
    address = (lead.get("address") or "").lower().strip()[:50]
    return f"{name}|{address}"


def load_and_process():
    raw_files = sorted(RAW_DIR.glob("cr_leads_*.json"))
    if not raw_files:
        print("No raw leads files found in data/raw/. Run scrape_leads.py first.")
        return []

    all_items = []
    for path in raw_files:
        data = json.loads(path.read_text(encoding="utf-8"))
        all_items.extend(data)
    print(f"Loaded {len(all_items)} raw items from {len(raw_files)} file(s)")

    seen = set()
    leads = []
    for item in all_items:
        lead = normalise(item)
        if not lead["name"]:
            continue
        key = dedup_key(lead)
        if key in seen:
            continue
        seen.add(key)
        leads.append(lead)

    leads_with_phone = [l for l in leads if l["phone"]]
    print(f"After dedup: {len(leads)} unique leads ({len(leads_with_phone)} with phone numbers)")

    leads.sort(key=lambda x: (-(x["rating"] or 0), x["name"]))
    return leads


if __name__ == "__main__":
    leads = load_and_process()

    out_path = DATA_DIR / "cr_leads.json"
    output = {
        "meta": {
            "generated": datetime.date.today().isoformat(),
            "total": len(leads),
            "with_phone": sum(1 for l in leads if l["phone"]),
        },
        "leads": leads,
    }
    out_path.write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {len(leads)} leads → {out_path}")
