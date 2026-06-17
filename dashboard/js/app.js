let restaurantData = null;

const CHART_COLORS = {
  accent: "#e85d04",
  positive: "#22c55e",
  neutral: "#f59e0b",
  negative: "#ef4444",
  google: "#4285f4",
  tripadvisor: "#34d399",
  instagram: "#ec4899",
  grid: "rgba(255,255,255,0.06)",
  text: "#7a8099",
};

Chart.defaults.color = CHART_COLORS.text;
Chart.defaults.borderColor = CHART_COLORS.grid;

async function init() {
  restaurantData = await loadRestaurantData();
  renderKPIs();
  renderTrendsChart();
  renderPlatformChart();
  renderSentimentChart();
  renderThemesChart();
  renderRecommendations();
  renderReviews(restaurantData.reviews);
  setupReviewFilters();
  document.getElementById("last-updated").textContent =
    "Updated: " + (restaurantData.meta?.last_updated || "—");
}

function renderKPIs() {
  const { summary } = restaurantData;
  document.getElementById("kpi-rating").textContent = summary.avg_rating?.toFixed(1) || "—";
  document.getElementById("kpi-total").textContent = summary.total_reviews?.toLocaleString() || "—";
  document.getElementById("kpi-sentiment").textContent =
    Math.round((summary.sentiment_score || 0) * 100) + "%";
  const p = summary.platforms || {};
  document.getElementById("kpi-platform-split").textContent =
    `${p.google || 0} / ${p.tripadvisor || 0}`;
  document.getElementById("kpi-platforms").textContent =
    Object.entries(p)
      .map(([k, v]) => `${v} ${k}`)
      .join(" · ");
}

function renderTrendsChart() {
  const trends = restaurantData.trends || [];
  new Chart(document.getElementById("chart-trends"), {
    type: "line",
    data: {
      labels: trends.map((t) => t.month),
      datasets: [
        {
          label: "Avg Rating",
          data: trends.map((t) => t.avg_rating),
          borderColor: CHART_COLORS.accent,
          backgroundColor: "rgba(232,93,4,0.1)",
          tension: 0.4,
          fill: true,
          pointRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      scales: {
        y: { min: 1, max: 5, grid: { color: CHART_COLORS.grid } },
        x: { grid: { color: CHART_COLORS.grid } },
      },
      plugins: { legend: { display: false } },
    },
  });
}

function renderPlatformChart() {
  const platforms = restaurantData.summary?.platforms || {};
  const labels = Object.keys(platforms);
  const data = Object.values(platforms);
  new Chart(document.getElementById("chart-platforms"), {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: [
            CHART_COLORS.google,
            CHART_COLORS.tripadvisor,
            CHART_COLORS.instagram,
            CHART_COLORS.accent,
          ],
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom", labels: { padding: 16, font: { size: 12 } } },
      },
      cutout: "65%",
    },
  });
}

function renderSentimentChart() {
  const reviews = restaurantData.reviews || [];
  const counts = { positive: 0, neutral: 0, negative: 0 };
  reviews.forEach((r) => { if (r.sentiment) counts[r.sentiment]++; });
  new Chart(document.getElementById("chart-sentiment"), {
    type: "bar",
    data: {
      labels: ["Positive", "Neutral", "Negative"],
      datasets: [
        {
          data: [counts.positive, counts.neutral, counts.negative],
          backgroundColor: [CHART_COLORS.positive, CHART_COLORS.neutral, CHART_COLORS.negative],
          borderRadius: 6,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { x: { grid: { color: CHART_COLORS.grid } }, y: { grid: { display: false } } },
    },
  });
}

function renderThemesChart() {
  const themes = restaurantData.themes || {};
  const pos = (themes.positive || []).slice(0, 5);
  const neg = (themes.negative || []).slice(0, 5);
  const labels = [...new Set([...pos.map((t) => t.label), ...neg.map((t) => t.label)])];
  const posMap = Object.fromEntries(pos.map((t) => [t.label, t.count]));
  const negMap = Object.fromEntries(neg.map((t) => [t.label, t.count]));
  new Chart(document.getElementById("chart-themes"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Positive mentions",
          data: labels.map((l) => posMap[l] || 0),
          backgroundColor: CHART_COLORS.positive,
          borderRadius: 4,
        },
        {
          label: "Negative mentions",
          data: labels.map((l) => negMap[l] || 0),
          backgroundColor: CHART_COLORS.negative,
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { position: "top" } },
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: CHART_COLORS.grid } },
      },
    },
  });
}

function renderRecommendations() {
  const recs = restaurantData.recommendations || [];
  const container = document.getElementById("recommendations-list");
  container.innerHTML = "";
  if (!recs.length) {
    container.innerHTML = '<div class="rec-card" style="grid-column:span 3;color:var(--text-muted)">Run the data pipeline to generate AI recommendations.</div>';
    return;
  }
  recs.forEach((rec) => {
    const div = document.createElement("div");
    div.className = "rec-card";
    div.textContent = rec;
    container.appendChild(div);
  });
}

function renderReviews(reviews) {
  const tbody = document.getElementById("reviews-tbody");
  tbody.innerHTML = "";
  const shown = (reviews || []).slice(0, 50);
  shown.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.date || "—"}</td>
      <td><span class="badge badge-${r.source}">${r.source || "—"}</span></td>
      <td>${"★".repeat(r.rating || 0)}${"☆".repeat(5 - (r.rating || 0))}</td>
      <td><span class="badge badge-${r.sentiment || "neutral"}">${r.sentiment || "—"}</span></td>
      <td>${(r.text || "").slice(0, 200)}${(r.text || "").length > 200 ? "…" : ""}</td>
    `;
    tbody.appendChild(tr);
  });
  if (!shown.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:var(--text-muted);padding:20px">No reviews match your filters.</td></tr>';
  }
}

function setupReviewFilters() {
  const searchInput = document.getElementById("review-search");
  const sourceSelect = document.getElementById("review-filter-source");
  const sentimentSelect = document.getElementById("review-filter-sentiment");

  function applyFilters() {
    const q = searchInput.value.toLowerCase();
    const source = sourceSelect.value;
    const sentiment = sentimentSelect.value;
    const filtered = (restaurantData.reviews || []).filter((r) => {
      if (source && r.source !== source) return false;
      if (sentiment && r.sentiment !== sentiment) return false;
      if (q && !(r.text || "").toLowerCase().includes(q)) return false;
      return true;
    });
    renderReviews(filtered);
  }

  searchInput.addEventListener("input", applyFilters);
  sourceSelect.addEventListener("change", applyFilters);
  sentimentSelect.addEventListener("change", applyFilters);
}

document.addEventListener("DOMContentLoaded", init);
