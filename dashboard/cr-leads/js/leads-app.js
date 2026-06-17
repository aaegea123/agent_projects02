let allLeads = [];
let filteredLeads = [];

async function loadLeads() {
  try {
    const res = await fetch("/data/cr_leads.json");
    if (!res.ok) throw new Error("No data");
    const json = await res.json();
    return json.leads || [];
  } catch {
    return getDemoLeads();
  }
}

function getDemoLeads() {
  return [
    { name: "Restaurante La Macarena", owner_name: "Carlos Jiménez", category: "restaurant", phone: "+506 2234-5678", city: "San José", rating: 4.3, review_count: 128, google_maps_url: "#", google_search_url: "#", website: "https://example.com" },
    { name: "Hotel Arenal Springs", owner_name: null, category: "hotel", phone: "+506 2460-1000", city: "La Fortuna", rating: 4.7, review_count: 312, google_maps_url: "#", google_search_url: "#", website: null },
    { name: "Soda Típica El Parque", owner_name: "María Solano", category: "restaurant", phone: "+506 2777-8899", city: "Manuel Antonio", rating: 4.1, review_count: 64, google_maps_url: "#", google_search_url: "#", website: null },
    { name: "Tamarindo Boutique Hotel", owner_name: null, category: "hotel", phone: null, city: "Tamarindo", rating: 4.5, review_count: 201, google_maps_url: "#", google_search_url: "#", website: "https://example.com" },
    { name: "Café de la Plaza", owner_name: "Diego Mora", category: "restaurant", phone: "+506 2441-3322", city: "Liberia", rating: 3.9, review_count: 45, google_maps_url: "#", google_search_url: "#", website: null },
  ];
}

function renderStats(leads) {
  document.getElementById("stat-total").textContent = leads.length.toLocaleString();
  document.getElementById("stat-phone").textContent = leads.filter(l => l.phone).length.toLocaleString();
  document.getElementById("stat-restaurants").textContent = leads.filter(l => l.category === "restaurant").length.toLocaleString();
  document.getElementById("stat-hotels").textContent = leads.filter(l => l.category === "hotel").length.toLocaleString();
}

function populateCityFilter(leads) {
  const cities = [...new Set(leads.map(l => l.city).filter(Boolean))].sort();
  const select = document.getElementById("filter-city");
  cities.forEach(city => {
    const opt = document.createElement("option");
    opt.value = city;
    opt.textContent = city;
    select.appendChild(opt);
  });
}

function renderLeads(leads) {
  const tbody = document.getElementById("leads-tbody");
  tbody.innerHTML = "";
  document.getElementById("leads-count").textContent =
    `Showing ${leads.length.toLocaleString()} leads`;

  if (!leads.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="no-data" style="padding:20px">No leads match your filters.</td></tr>';
    return;
  }

  leads.forEach(lead => {
    const stars = lead.rating
      ? "★".repeat(Math.round(lead.rating)) + "☆".repeat(5 - Math.round(lead.rating))
      : "—";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escHtml(lead.name)}</strong></td>
      <td>${lead.owner_name ? escHtml(lead.owner_name) : '<span class="no-data">—</span>'}</td>
      <td><span class="badge badge-${lead.category}">${lead.category}</span></td>
      <td>${escHtml(lead.city || "—")}</td>
      <td class="phone-cell">${lead.phone ? escHtml(lead.phone) : '<span class="no-data">—</span>'}</td>
      <td><span class="star-rating" title="${lead.rating || 0} / 5">${stars}</span><br><small style="color:var(--text-muted)">${lead.review_count || 0} reviews</small></td>
      <td class="link-cell">
        ${lead.google_maps_url ? `<a href="${escHtml(lead.google_maps_url)}" target="_blank" rel="noopener">Maps</a> ` : ""}
        ${lead.google_search_url ? `<a href="${escHtml(lead.google_search_url)}" target="_blank" rel="noopener">Search</a>` : ""}
      </td>
      <td>${lead.website ? `<a href="${escHtml(lead.website)}" target="_blank" rel="noopener" class="leads-table link-cell" style="color:var(--accent)">Visit</a>` : '<span class="no-data">—</span>'}</td>
    `;
    tbody.appendChild(tr);
  });
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function applyFilters() {
  const q = document.getElementById("search-leads").value.toLowerCase();
  const category = document.getElementById("filter-category").value;
  const city = document.getElementById("filter-city").value;
  const phoneOnly = document.getElementById("filter-phone").value === "yes";
  const minRating = parseFloat(document.getElementById("filter-rating").value) || 0;

  filteredLeads = allLeads.filter(l => {
    if (category && l.category !== category) return false;
    if (city && l.city !== city) return false;
    if (phoneOnly && !l.phone) return false;
    if (minRating && (l.rating || 0) < minRating) return false;
    if (q) {
      const haystack = `${l.name} ${l.city} ${l.owner_name || ""}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  renderLeads(filteredLeads);
}

function exportCSV() {
  const leads = filteredLeads.length ? filteredLeads : allLeads;
  const headers = ["Name", "Owner", "Category", "City", "Phone", "Rating", "Reviews", "Google Maps", "Google Search", "Website", "Scraped Date"];
  const rows = leads.map(l => [
    l.name, l.owner_name || "", l.category, l.city, l.phone || "",
    l.rating || "", l.review_count || "",
    l.google_maps_url || "", l.google_search_url || "",
    l.website || "", l.scraped_date || "",
  ]);
  const csv = [headers, ...rows]
    .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `cr_leads_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

async function init() {
  allLeads = await loadLeads();
  filteredLeads = allLeads;

  renderStats(allLeads);
  populateCityFilter(allLeads);
  renderLeads(allLeads);

  document.getElementById("last-updated").textContent =
    `${allLeads.length} leads loaded`;

  ["search-leads", "filter-category", "filter-city", "filter-phone", "filter-rating"]
    .forEach(id => document.getElementById(id).addEventListener("input", applyFilters));
  ["filter-category", "filter-city", "filter-phone", "filter-rating"]
    .forEach(id => document.getElementById(id).addEventListener("change", applyFilters));

  document.getElementById("export-csv").addEventListener("click", exportCSV);
}

document.addEventListener("DOMContentLoaded", init);
