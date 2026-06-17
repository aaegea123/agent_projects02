"""
Trigger Apify actors to scrape reviews for Pots and Bowls restaurant.
Set these environment variables before running:
  APIFY_API_TOKEN  — your Apify token
  GMAPS_URL        — Google Maps URL for the restaurant
  TRIPADVISOR_URL  — TripAdvisor listing URL
"""

import os
import json
import datetime
from pathlib import Path
from apify_client import ApifyClient

APIFY_TOKEN = os.environ["APIFY_API_TOKEN"]
GMAPS_URL = os.environ.get("GMAPS_URL", "")
TRIPADVISOR_URL = os.environ.get("TRIPADVISOR_URL", "")

RAW_DIR = Path(__file__).parent.parent.parent / "data" / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)

client = ApifyClient(APIFY_TOKEN)
today = datetime.date.today().isoformat()


def run_actor(actor_id, run_input, label):
    print(f"Running {label} actor...")
    run = client.actor(actor_id).call(run_input=run_input)
    items = list(client.dataset(run["defaultDatasetId"]).iterate_items())
    out_path = RAW_DIR / f"{label}_{today}.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=2)
    print(f"  Saved {len(items)} items → {out_path}")
    return items


def scrape_google():
    if not GMAPS_URL:
        print("GMAPS_URL not set, skipping Google Maps scrape.")
        return []
    return run_actor(
        "compass/google-maps-reviews-scraper",
        {"startUrls": [{"url": GMAPS_URL}], "maxReviews": 500, "language": "en"},
        "google",
    )


def scrape_tripadvisor():
    if not TRIPADVISOR_URL:
        print("TRIPADVISOR_URL not set, skipping TripAdvisor scrape.")
        return []
    return run_actor(
        "maxcopell/tripadvisor-reviews",
        {"startUrls": [{"url": TRIPADVISOR_URL}], "maxItems": 300},
        "tripadvisor",
    )


if __name__ == "__main__":
    scrape_google()
    scrape_tripadvisor()
    print("Scraping complete.")
