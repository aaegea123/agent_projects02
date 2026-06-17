"""
Process raw Apify review data into enriched restaurant_data.json.
Reads all raw/*.json files, deduplicates, normalises schema,
then calls analyze.py to add sentiment and themes.
"""

import json
import hashlib
import datetime
from pathlib import Path
from collections import defaultdict

RAW_DIR = Path(__file__).parent.parent.parent / "data" / "raw"
DATA_DIR = Path(__file__).parent.parent.parent / "data"


def normalise_google(item):
    return {
        "source": "google",
        "date": item.get("publishedAtDate", "")[:10],
        "rating": item.get("stars") or item.get("rating"),
        "author": item.get("name", ""),
        "text": item.get("text", "") or item.get("snippet", ""),
        "sentiment": None,
        "themes": [],
    }


def normalise_tripadvisor(item):
    return {
        "source": "tripadvisor",
        "date": item.get("publishedDate", "")[:10],
        "rating": item.get("rating"),
        "author": item.get("userProfile", {}).get("displayName", "") if isinstance(item.get("userProfile"), dict) else "",
        "text": item.get("text", "") or item.get("title", ""),
        "sentiment": None,
        "themes": [],
    }


def dedup_key(review):
    text = (review.get("text") or "")[:100]
    author = review.get("author", "")
    return hashlib.md5(f"{author}|{text}".encode()).hexdigest()


def load_raw_reviews():
    reviews = []
    seen = set()
    for path in sorted(RAW_DIR.glob("google_*.json")):
        for item in json.loads(path.read_text(encoding="utf-8")):
            r = normalise_google(item)
            if r["text"] and (k := dedup_key(r)) not in seen:
                seen.add(k)
                reviews.append(r)
    for path in sorted(RAW_DIR.glob("tripadvisor_*.json")):
        for item in json.loads(path.read_text(encoding="utf-8")):
            r = normalise_tripadvisor(item)
            if r["text"] and (k := dedup_key(r)) not in seen:
                seen.add(k)
                reviews.append(r)
    return reviews


def compute_trends(reviews):
    monthly = defaultdict(list)
    for r in reviews:
        month = r["date"][:7]
        if month and r["rating"]:
            monthly[month].append(float(r["rating"]))
    return [
        {"month": m, "avg_rating": round(sum(v) / len(v), 2), "count": len(v)}
        for m, v in sorted(monthly.items())
    ]


def compute_summary(reviews):
    ratings = [float(r["rating"]) for r in reviews if r["rating"]]
    platform_counts = defaultdict(int)
    for r in reviews:
        platform_counts[r["source"]] += 1
    sentiment_counts = defaultdict(int)
    for r in reviews:
        if r["sentiment"]:
            sentiment_counts[r["sentiment"]] += 1
    total = len(reviews)
    positive = sentiment_counts.get("positive", 0)
    return {
        "total_reviews": total,
        "avg_rating": round(sum(ratings) / len(ratings), 2) if ratings else 0,
        "sentiment_score": round(positive / total, 4) if total else 0,
        "platforms": dict(platform_counts),
    }


def build_restaurant_data(reviews, recommendations=None):
    summary = compute_summary(reviews)
    trends = compute_trends(reviews)
    return {
        "meta": {
            "restaurant_name": "Pots and Bowls",
            "last_updated": datetime.date.today().isoformat(),
            "total_reviews": len(reviews),
        },
        "summary": summary,
        "trends": trends,
        "themes": {"positive": [], "negative": []},
        "recommendations": recommendations or [],
        "reviews": sorted(reviews, key=lambda r: r["date"], reverse=True),
    }


if __name__ == "__main__":
    from analyze import analyze_reviews

    print("Loading raw reviews...")
    reviews = load_raw_reviews()
    print(f"  Loaded {len(reviews)} unique reviews")

    print("Analyzing sentiment and themes...")
    reviews, themes, recommendations = analyze_reviews(reviews)

    data = build_restaurant_data(reviews, recommendations)
    data["themes"] = themes

    out_path = DATA_DIR / "restaurant_data.json"
    out_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved → {out_path}")
