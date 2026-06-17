const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
      body: "",
    };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  let userMessage, restaurantData;
  try {
    const body = JSON.parse(event.body);
    userMessage = body.message;
    restaurantData = body.data;
  } catch {
    return { statusCode: 400, body: "Invalid request body" };
  }

  if (!userMessage) {
    return { statusCode: 400, body: "Missing message" };
  }

  const dataContext = restaurantData
    ? `
RESTAURANT DATA SUMMARY:
- Name: ${restaurantData.meta?.restaurant_name || "Pots and Bowls"}
- Last updated: ${restaurantData.meta?.last_updated || "N/A"}
- Total reviews: ${restaurantData.summary?.total_reviews || 0}
- Average rating: ${restaurantData.summary?.avg_rating || "N/A"} / 5
- Sentiment score: ${Math.round((restaurantData.summary?.sentiment_score || 0) * 100)}% positive
- Reviews by platform: ${JSON.stringify(restaurantData.summary?.platforms || {})}

TOP POSITIVE THEMES (what customers love):
${(restaurantData.themes?.positive || []).slice(0, 5).map((t) => `- ${t.label} (${t.count} mentions)`).join("\n")}

TOP NEGATIVE THEMES (what customers complain about):
${(restaurantData.themes?.negative || []).slice(0, 5).map((t) => `- ${t.label} (${t.count} mentions)`).join("\n")}

RATING TREND (last 6 months):
${(restaurantData.trends || []).slice(-6).map((t) => `- ${t.month}: ${t.avg_rating} avg (${t.count} reviews)`).join("\n")}

STRATEGIC RECOMMENDATIONS:
${(restaurantData.recommendations || []).map((r, i) => `${i + 1}. ${r}`).join("\n")}

RECENT REVIEW SAMPLES:
${(restaurantData.reviews || []).slice(0, 5).map((r) => `[${r.source} - ${r.rating}★ - ${r.sentiment}] "${r.text?.slice(0, 150)}..."`).join("\n")}
`
    : "No restaurant data available. Please run the data pipeline first.";

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: {
        type: "text",
        text: `You are a business intelligence assistant for Pots and Bowls restaurant.
Your role is to help the management team make better decisions to increase revenue and reduce costs.
Answer questions based strictly on the data provided. Be specific, actionable, and concise.
Focus on marketing opportunities, operational improvements, and customer experience insights.
When you don't have enough data to answer, say so clearly.

${dataContext}`,
        cache_control: { type: "ephemeral" },
      },
      messages: [{ role: "user", content: userMessage }],
    });

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({
        reply: response.content[0].text,
        usage: response.usage,
      }),
    };
  } catch (err) {
    console.error("Claude API error:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to get response from AI" }),
    };
  }
};
