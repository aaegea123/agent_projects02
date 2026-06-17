async function loadRestaurantData() {
  try {
    const res = await fetch("/data/restaurant_data.json");
    if (!res.ok) throw new Error("No data file");
    return await res.json();
  } catch {
    return getDemoData();
  }
}

function getDemoData() {
  return {
    meta: {
      restaurant_name: "Pots and Bowls",
      last_updated: "2026-06-01",
      total_reviews: 247,
    },
    summary: {
      total_reviews: 247,
      avg_rating: 4.2,
      sentiment_score: 0.74,
      platforms: { google: 158, tripadvisor: 72, instagram: 17 },
    },
    trends: [
      { month: "2025-12", avg_rating: 4.0, count: 28 },
      { month: "2026-01", avg_rating: 4.1, count: 34 },
      { month: "2026-02", avg_rating: 4.3, count: 41 },
      { month: "2026-03", avg_rating: 4.2, count: 38 },
      { month: "2026-04", avg_rating: 4.4, count: 52 },
      { month: "2026-05", avg_rating: 4.3, count: 54 },
    ],
    themes: {
      positive: [
        { label: "food quality", count: 94 },
        { label: "portion size", count: 71 },
        { label: "staff friendliness", count: 58 },
        { label: "price/value", count: 43 },
        { label: "ambiance", count: 29 },
      ],
      negative: [
        { label: "wait time", count: 31 },
        { label: "service", count: 18 },
        { label: "menu variety", count: 12 },
        { label: "cleanliness", count: 7 },
      ],
    },
    recommendations: [
      "Highlight portion size and value in social media posts — these are your top differentiators vs competitors.",
      "Implement a queue management or reservation system to address the #1 complaint: wait times.",
      "Train staff on upselling sides and drinks — customers love the food, so a curated add-on menu can increase ticket size.",
      "Launch a loyalty program targeting your Google reviewers — 158 engaged Google customers are a warm audience.",
      "Rotate 2–3 seasonal menu items quarterly to address the 'limited variety' feedback and drive repeat visits.",
    ],
    reviews: [
      { source: "google", date: "2026-05-28", rating: 5, sentiment: "positive", themes: ["food quality", "portion size"], text: "Absolutely loved the food! Huge portions and the flavors were incredible. Will definitely be back." },
      { source: "tripadvisor", date: "2026-05-25", rating: 4, sentiment: "positive", themes: ["staff friendliness", "ambiance"], text: "Great atmosphere and very friendly staff. Food was delicious. Slightly long wait but worth it." },
      { source: "google", date: "2026-05-20", rating: 2, sentiment: "negative", themes: ["wait time", "service"], text: "Waited 40 minutes for our food and no one came to check on us. Food was ok when it finally arrived." },
      { source: "google", date: "2026-05-18", rating: 5, sentiment: "positive", themes: ["food quality", "price/value"], text: "Best value for money in the area. Everything was fresh and tasty. Highly recommend!" },
      { source: "tripadvisor", date: "2026-05-15", rating: 3, sentiment: "neutral", themes: ["menu variety"], text: "Food is good but the menu hasn't changed in months. Would love to see more options." },
    ],
  };
}
