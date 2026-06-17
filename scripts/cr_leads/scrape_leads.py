"""
Scrape restaurants and hotels in Costa Rica from Google Maps via Apify.
Outputs raw JSON to data/raw/cr_leads_{date}.json

Usage:
  APIFY_API_TOKEN=xxx python scrape_leads.py
"""

import os
import json
import datetime
from pathlib import Path
from apify_client import ApifyClient

APIFY_TOKEN = os.environ["APIFY_API_TOKEN"]
RAW_DIR = Path(__file__).parent.parent.parent / "data" / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)

client = ApifyClient(APIFY_TOKEN)
today = datetime.date.today().isoformat()

SEARCH_QUERIES = [
    "restaurants San José Costa Rica",
    "restaurants Guanacaste Costa Rica",
    "restaurants Manuel Antonio Costa Rica",
    "restaurants Tamarindo Costa Rica",
    "restaurants Liberia Costa Rica",
    "hotels San José Costa Rica",
    "hotels Guanacaste Costa Rica",
    "hotels Manuel Antonio Costa Rica",
    "hotels Tamarindo Costa Rica",
    "hotels Liberia Costa Rica",
    "restaurante San José Costa Rica",
    "hotel boutique Costa Rica",
]

MAX_RESULTS_PER_QUERY = 50


def scrape_query(query):
    print(f"  Scraping: {query}")
    run = client.actor("compass/crawler-google-places").call(
        run_input={
            "searchStringsArray": [query],
            "maxCrawledPlacesPerSearch": MAX_RESULTS_PER_QUERY,
            "language": "en",
            "countryCode": "cr",
            "includeReviews": False,
        }
    )
    items = list(client.dataset(run["defaultDatasetId"]).iterate_items())
    print(f"    → {len(items)} results")
    return items


if __name__ == "__main__":
    all_results = []
    for query in SEARCH_QUERIES:
        try:
            results = scrape_query(query)
            all_results.extend(results)
        except Exception as e:
            print(f"  Error on '{query}': {e}")

    out_path = RAW_DIR / f"cr_leads_{today}.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(all_results, f, ensure_ascii=False, indent=2)

    print(f"\nTotal raw results: {len(all_results)}")
    print(f"Saved → {out_path}")
