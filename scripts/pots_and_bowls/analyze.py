"""
Use Claude API to batch-analyze reviews for sentiment and themes,
then generate strategic business recommendations.
Uses prompt caching on the system prompt to reduce cost.
"""

import os
import json
from collections import defaultdict
import anthropic

ANTHROPIC_API_KEY = os.environ["ANTHROPIC_API_KEY"]
client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)

BATCH_SIZE = 20

SYSTEM_PROMPT = """You are a restaurant analytics AI. Given a batch of customer reviews,
return a JSON array where each element corresponds to one review (same order) with:
- "sentiment": "positive", "neutral", or "negative"
- "themes": array of relevant tags from this list only:
  ["food quality", "service", "price/value", "wait time", "ambiance", "portion size",
   "cleanliness", "location", "menu variety", "staff friendliness", "packaging", "delivery"]

Return ONLY valid JSON array, no markdown, no explanation."""


def analyze_batch(reviews_batch):
    texts = [
        f"{i+1}. [{r['source']} {r['rating']}★] {r['text'][:300]}"
        for i, r in enumerate(reviews_batch)
    ]
    prompt = "Analyze these reviews:\n\n" + "\n\n".join(texts)

    response = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=2048,
        system=[
            {
                "type": "text",
                "text": SYSTEM_PROMPT,
                "cache_control": {"type": "ephemeral"},
            }
        ],
        messages=[{"role": "user", "content": prompt}],
    )

    try:
        results = json.loads(response.content[0].text)
        return results
    except json.JSONDecodeError:
        return [{"sentiment": "neutral", "themes": []} for _ in reviews_batch]


def generate_recommendations(summary_text):
    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        messages=[
            {
                "role": "user",
                "content": f"""Based on this restaurant review analysis, give exactly 5 specific,
actionable business recommendations (mix of marketing, operations, and cost strategies):

{summary_text}

Return a JSON array of 5 strings. Each string is one recommendation. No markdown, no extra text.""",
            }
        ],
    )
    try:
        return json.loads(response.content[0].text)
    except json.JSONDecodeError:
        return ["Analyze customer feedback to identify improvement areas."]


def build_theme_counts(reviews):
    positive_themes = defaultdict(int)
    negative_themes = defaultdict(int)
    for r in reviews:
        for theme in r.get("themes", []):
            if r["sentiment"] == "positive":
                positive_themes[theme] += 1
            elif r["sentiment"] == "negative":
                negative_themes[theme] += 1
    pos = sorted([{"label": k, "count": v} for k, v in positive_themes.items()], key=lambda x: -x["count"])
    neg = sorted([{"label": k, "count": v} for k, v in negative_themes.items()], key=lambda x: -x["count"])
    return {"positive": pos, "negative": neg}


def analyze_reviews(reviews):
    print(f"  Analyzing {len(reviews)} reviews in batches of {BATCH_SIZE}...")
    for i in range(0, len(reviews), BATCH_SIZE):
        batch = reviews[i : i + BATCH_SIZE]
        results = analyze_batch(batch)
        for j, result in enumerate(results):
            reviews[i + j]["sentiment"] = result.get("sentiment", "neutral")
            reviews[i + j]["themes"] = result.get("themes", [])
        print(f"  Processed {min(i + BATCH_SIZE, len(reviews))}/{len(reviews)}")

    themes = build_theme_counts(reviews)

    pos_count = sum(1 for r in reviews if r["sentiment"] == "positive")
    neg_count = sum(1 for r in reviews if r["sentiment"] == "negative")
    ratings = [float(r["rating"]) for r in reviews if r["rating"]]
    avg_rating = round(sum(ratings) / len(ratings), 2) if ratings else 0
    top_pos = ", ".join(t["label"] for t in themes["positive"][:3])
    top_neg = ", ".join(t["label"] for t in themes["negative"][:3])

    summary_text = f"""
Total reviews: {len(reviews)}
Positive: {pos_count} | Negative: {neg_count} | Neutral: {len(reviews) - pos_count - neg_count}
Average rating: {avg_rating}/5
Top praised areas: {top_pos}
Top complaints: {top_neg}
"""
    print("  Generating strategic recommendations...")
    recommendations = generate_recommendations(summary_text)

    return reviews, themes, recommendations
