// 👇 OYAGE CARTO API KEY EKA PAHALA QUOTES ATHULATA PASTE KARANNA
const CARTO_API_KEY = "OYAGE_CARTO_API_KEY_EKA_METHANATA_DANNA";
const API_BASE = "/api/ai";

// Core Trip State
const tripState = {
  tripName: "",
  destination: "",
  startDate: "",
  departureTime: "06:00",
  endDate: "",
  returnTime: "20:00",
  days: 3,
  nights: 2,
  travelers: 2,
  transportMode: "Motorbike",
  vehicleModel: "",
  roundTrip: true,
  totalDistanceKm: 0,
  bucketList: [], // [{ name, lat, lng }]
  accommodation: {
    type: "Paid",
    name: "",
    priceLKR: 0,
    contact: ""
  }
};

// Initialize Leaflet Map
const map = L.map("tripMap").setView([7.8731, 80.7718], 7);
L.tileLayer(`https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=cb1_5i34_1_ff5136eb4d890c16a8dc146d`, {
  attribution: "&copy; OpenStreetMap &copy; CARTO",
  maxZoom: 19
}).addTo(map);

// Fix map rendering when rotating mobile screen or resizing window
window.addEventListener("resize", () => {
  setTimeout(() => map.invalidateSize(), 200);
});

let markersLayer = L.layerGroup().addTo(map);
let routeLine = null;

// DOM Elements
const placeSearchInput = document.getElementById("placeSearchInput");
const searchPlaceBtn = document.getElementById("searchPlaceBtn");
const searchResultsEl = document.getElementById("searchResults");
const bucketListEl = document.getElementById("bucketList");
const emptyBucketMsg = document.getElementById("emptyBucketMsg");

function formatTime12Hour(time24) {
  if (!time24) return "-";
  const [hStr, mStr] = time24.split(":");
  let h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
}

function updateSummary() {
  document.getElementById("headerTripTitle").textContent = tripState.tripName || "Untitled Trip";
  document.getElementById("sumDest").textContent = tripState.destination || "-";
  document.getElementById("sumMeta").textContent = `${tripState.days}D / ${tripState.nights}N • ${tripState.travelers} Pax`;
  document.getElementById("sumTimeWindow").textContent =
    `Dep ${formatTime12Hour(tripState.departureTime)} → Ret ${formatTime12Hour(tripState.returnTime)}`;

  const transportText = tripState.vehicleModel && tripState.transportMode !== "Public Transport"
    ? `${tripState.transportMode} (${tripState.vehicleModel})`
    : tripState.transportMode;
  document.getElementById("sumTransport").textContent = transportText;

  document.getElementById("sumPlacesCount").textContent = `${tripState.bucketList.length} Stops`;
  document.getElementById("sumDistance").textContent = `${tripState.totalDistanceKm} km`;
  document.getElementById("routeStatus").textContent = `Est. Route: ${tripState.totalDistanceKm} km`;
  document.getElementById("sumStayCost").textContent = `LKR ${Number(tripState.accommodation.priceLKR).toLocaleString()}`;

  // Update Mobile Bottom Bar
  const mobDist = document.getElementById("mobileBarDistance");
  if (mobDist) mobDist.textContent = `${tripState.totalDistanceKm} km`;
}

async function updateMapAndRoute() {
  markersLayer.clearLayers();
  if (routeLine) {
    map.removeLayer(routeLine);
    routeLine = null;
  }

  tripState.bucketList.forEach((place, idx) => {
    const marker = L.marker([place.lat, place.lng]).addTo(markersLayer);
    const label = idx === 0 ? `Start: ${place.name}` : `Stop ${idx}: ${place.name}`;
    marker.bindPopup(`<b>${label}</b>`);
  });

  if (tripState.bucketList.length === 0) {
    tripState.totalDistanceKm = 0;
    updateSummary();
    return;
  }

  if (tripState.bucketList.length === 1) {
    map.setView([tripState.bucketList[0].lat, tripState.bucketList[0].lng], 11);
    tripState.totalDistanceKm = 0;
    updateSummary();
    return;
  }

  const waypoints = [...tripState.bucketList];
  if (tripState.roundTrip) {
    waypoints.push(tripState.bucketList[0]);
  }

  const coordString = waypoints.map(p => `${p.lng},${p.lat}`).join(";");

  try {
    document.getElementById("routeStatus").textContent = "Calculating road route...";
    const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson`);
    const data = await res.json();

    if (data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      tripState.totalDistanceKm = Number((route.distance / 1000).toFixed(1));
      const latLngs = route.geometry.coordinates.map(c => [c[1], c[0]]);
      routeLine = L.polyline(latLngs, { color: "#14b8a6", weight: 4, opacity: 0.85 }).addTo(map);
      map.fitBounds(routeLine.getBounds(), { padding: [25, 25] });
    }
  } catch (err) {
    console.error("Routing error:", err);
  }

  updateSummary();
}

function renderBucketList() {
  bucketListEl.innerHTML = "";
  emptyBucketMsg.style.display = tripState.bucketList.length === 0 ? "block" : "none";

  tripState.bucketList.forEach((place, index) => {
    const isStart = index === 0;
    const pinUrl = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
    const li = document.createElement("li");
    li.className = "flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 px-3 sm:px-3.5 py-2.5 rounded-lg text-xs sm:text-sm";
    li.innerHTML = `
      <div class="flex items-center gap-2 min-w-0 flex-1">
        <span class="px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold shrink-0 ${isStart ? "bg-indigo-950 text-indigo-300 border border-indigo-500/30" : "bg-teal-950 text-teal-400 border border-teal-500/30"}">
          ${isStart ? "START" : `#${index}`}
        </span>
        <span class="text-slate-200 truncate">${place.name}</span>
      </div>
      <div class="flex items-center gap-3 shrink-0 ml-auto">
        <a href="${pinUrl}" target="_blank" rel="noopener noreferrer" class="text-xs text-teal-400 hover:underline py-1">Map ↗</a>
        <button onclick="removePlace(${index})" class="text-xs text-slate-400 hover:text-rose-400 transition py-1">Remove</button>
      </div>
    `;
    bucketListEl.appendChild(li);
  });

  updateMapAndRoute();
}

window.addPlaceToState = function(name, lat, lng) {
  tripState.bucketList.push({ name, lat: Number(lat), lng: Number(lng) });
  searchResultsEl.classList.add("hidden");
  placeSearchInput.value = "";
  renderBucketList();
};

window.removePlace = function(index) {
  tripState.bucketList.splice(index, 1);
  renderBucketList();
};

async function searchPlaces() {
  const query = placeSearchInput.value.trim();
  if (!query) return;

  searchResultsEl.classList.remove("hidden");
  searchResultsEl.innerHTML = `<div class="p-3 text-xs text-slate-400">Searching Sri Lanka map...</div>`;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=lk&limit=5&q=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    const results = await res.json();

    if (results.length === 0) {
      searchResultsEl.innerHTML = `<div class="p-3 text-xs text-slate-400">No exact match found. Try a nearby town or tap on the map!</div>`;
      return;
    }

    searchResultsEl.innerHTML = "";
    results.forEach(item => {
      const shortName = item.display_name.split(",").slice(0, 2).join(", ");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "w-full text-left px-3.5 py-3 sm:py-2.5 text-xs hover:bg-slate-900 active:bg-slate-800 transition flex flex-col gap-0.5";
      btn.innerHTML = `
        <span class="font-medium text-white">${shortName}</span>
        <span class="text-[11px] text-slate-500 truncate">${item.display_name}</span>
      `;
      btn.onclick = () => addPlaceToState(shortName, item.lat, item.lon);
      searchResultsEl.appendChild(btn);
    });
  } catch (err) {
    searchResultsEl.innerHTML = `<div class="p-3 text-xs text-rose-400">Search error. Check internet connection.</div>`;
  }
}

searchPlaceBtn.addEventListener("click", searchPlaces);
placeSearchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") { e.preventDefault(); searchPlaces(); }
});

map.on("click", (e) => {
  const { lat, lng } = e.latlng;
  const customName = prompt("Enter a name for this pinned location:", `Pinned Spot (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
  if (customName && customName.trim()) {
    addPlaceToState(customName.trim(), lat, lng);
  }
});

// ==========================================
// Date Range & Departure/Return Times
// ==========================================
const startDateInput = document.getElementById("startDate");
const departureTimeInput = document.getElementById("departureTime");
const endDateInput = document.getElementById("endDate");
const returnTimeInput = document.getElementById("returnTime");
const durationBadge = document.getElementById("durationBadge");

function initDefaultDates() {
  const today = new Date();
  const twoDaysLater = new Date(today);
  twoDaysLater.setDate(today.getDate() + 2);

  const fmt = (d) => d.toISOString().split("T")[0];
  startDateInput.value = fmt(today);
  endDateInput.value = fmt(twoDaysLater);
  endDateInput.min = startDateInput.value;
  calculateDuration();
}

function calculateDuration() {
  const startVal = startDateInput.value;
  const endVal = endDateInput.value;
  if (!startVal || !endVal) return;

  endDateInput.min = startVal;
  if (endVal < startVal) {
    endDateInput.value = startVal;
  }

  const start = new Date(startDateInput.value + "T00:00:00");
  const end = new Date(endDateInput.value + "T00:00:00");
  const diffMs = end - start;

  const nights = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)));
  const days = nights + 1;

  tripState.startDate = startDateInput.value;
  tripState.endDate = endDateInput.value;
  tripState.days = days;
  tripState.nights = nights;

  const nightLabel = nights === 1 ? "1 Night" : `${nights} Nights`;
  const dayLabel = days === 1 ? "1 Day" : `${days} Days`;
  durationBadge.textContent = `${dayLabel} / ${nightLabel}`;

  updateSummary();
}

startDateInput.addEventListener("change", calculateDuration);
endDateInput.addEventListener("change", calculateDuration);

departureTimeInput.addEventListener("change", (e) => {
  tripState.departureTime = e.target.value || "06:00";
  updateSummary();
});

returnTimeInput.addEventListener("change", (e) => {
  tripState.returnTime = e.target.value || "20:00";
  updateSummary();
});

initDefaultDates();

// ==========================================
// AI FEATURE 1: Discover Hidden Gems & Stays
// ==========================================
const discoverAiBtn = document.getElementById("discoverAiBtn");
discoverAiBtn.addEventListener("click", async () => {
  const dest = tripState.destination || (tripState.bucketList[1]?.name) || "Sri Lanka";
  discoverAiBtn.disabled = true;
  discoverAiBtn.textContent = "Thinking...";

  try {
    const res = await fetch(`${API_BASE}/suggestions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destination: dest,
        bucketList: tripState.bucketList,
        days: tripState.days
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Server error");

    const gemsBox = document.getElementById("aiGemsContainer");
    gemsBox.innerHTML = "";
    data.hiddenGems.forEach(gem => {
      const card = document.createElement("div");
      card.className = "bg-slate-950 border border-indigo-500/20 rounded-lg p-3 flex flex-col justify-between gap-2.5";
      card.innerHTML = `
        <div>
          <span class="text-[10px] text-indigo-400 font-semibold uppercase">${gem.category}</span>
          <h4 class="text-xs font-bold text-white mt-0.5">${gem.name}</h4>
          <p class="text-[11px] text-slate-400 mt-1 line-clamp-2">${gem.reason}</p>
        </div>
        <button type="button" onclick="addPlaceToState('${gem.name.replace(/'/g, "\\'")}', ${gem.lat}, ${gem.lng})"
          class="w-full min-h-[36px] text-center text-xs bg-teal-950 hover:bg-teal-900 active:bg-teal-800 text-teal-300 border border-teal-500/30 py-1.5 rounded transition font-medium">
          + Add to Route
        </button>
      `;
      gemsBox.appendChild(card);
    });

    const staysBox = document.getElementById("aiStaysContainer");
    staysBox.innerHTML = "";
    data.staySuggestions.forEach(stay => {
      const nights = Math.max(1, tripState.nights);
      const estTotal = stay.estimatedPricePerNightLKR * nights;
      const card = document.createElement("div");
      card.className = "bg-slate-950 border border-indigo-500/20 rounded-lg p-3 flex flex-col justify-between gap-2.5";
      card.innerHTML = `
        <div>
          <span class="text-[10px] text-indigo-400 font-semibold">${stay.area}</span>
          <h4 class="text-xs font-bold text-white mt-0.5">${stay.name}</h4>
          <p class="text-[11px] text-emerald-400 font-medium mt-0.5">~LKR ${stay.estimatedPricePerNightLKR.toLocaleString()} / night</p>
          <p class="text-[11px] text-slate-400 mt-1 line-clamp-2">${stay.note}</p>
        </div>
        <button type="button" onclick="applySuggestedStay('${stay.name.replace(/'/g, "\\'")}', ${estTotal})"
          class="w-full min-h-[36px] text-center text-xs bg-indigo-950 hover:bg-indigo-900 active:bg-indigo-800 text-indigo-300 border border-indigo-500/30 py-1.5 rounded transition font-medium">
          Use Stay (~LKR ${estTotal.toLocaleString()})
        </button>
      `;
      staysBox.appendChild(card);
    });
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    discoverAiBtn.disabled = false;
    discoverAiBtn.textContent = "Find Nearby Gems & Stays";
  }
});

window.applySuggestedStay = function(name, totalPrice) {
  document.getElementById("paidStayTab").click();
  document.getElementById("stayName").value = name;
  document.getElementById("stayPrice").value = totalPrice;
  tripState.accommodation.name = name;
  tripState.accommodation.priceLKR = totalPrice;
  updateSummary();
};

// ==========================================
// AI FEATURE 2: Deterministic Budget & Fuel
// ==========================================
const calcBtn = document.getElementById("calculateBudgetBtn");
calcBtn.addEventListener("click", async () => {
  if (tripState.bucketList.length < 2) {
    alert("Please add at least a Start Point and 1 Destination on the map first so AI can calculate distance & fuel!");
    return;
  }

  calcBtn.disabled = true;
  calcBtn.textContent = "✨ Calculating Exact Budget...";

  try {
    const res = await fetch(`${API_BASE}/budget`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tripState)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Server error");

    document.getElementById("aiBudgetResult").classList.remove("hidden");

    const formattedTarget = `LKR ${data.recommendedTargetLKR.toLocaleString()}`;
    document.getElementById("resTarget").textContent = formattedTarget;
    document.getElementById("resSubtotal").textContent = `LKR ${data.subtotalLKR.toLocaleString()}`;
    document.getElementById("resPerPerson").textContent = `LKR ${data.perPersonLKR.toLocaleString()} / person`;

    // Update Mobile Sticky Bottom Bar Budget
    const mobBudget = document.getElementById("mobileBarBudget");
    if (mobBudget) mobBudget.textContent = formattedTarget;

    const vt = data.vehicleTelemetry;
    const tankGrid = document.getElementById("tankStatsGrid");
    const refuelBadge = document.getElementById("resRefuelBadge");

    if (vt.isPrivateVehicle) {
      tankGrid.style.display = "grid";
      refuelBadge.style.display = "inline-block";
      document.getElementById("resFuelSpecs").textContent =
        `${vt.vehicleName} • Est. ${vt.fuelEconomyKmPerL} km/L • Tank: ${vt.tankCapacityLiters}L (${vt.fuelType} @ LKR ${vt.fuelPricePerLiterLKR}/L)`;
      document.getElementById("resLitersNeeded").textContent = `${vt.litersNeeded} L`;
      document.getElementById("resTanksNeeded").textContent = `${vt.tanksNeeded}x`;
      document.getElementById("resMaxRange").textContent = `${vt.maxRangePerTankKm} km`;

      if (vt.refuelNeeded) {
        refuelBadge.textContent = "⚠️ Refuel Stop Needed";
        refuelBadge.className = "px-2 py-0.5 rounded text-[11px] font-medium bg-amber-950 text-amber-300 border border-amber-500/30";
      } else {
        refuelBadge.textContent = "✅ 1 Full Tank Enough";
        refuelBadge.className = "px-2 py-0.5 rounded text-[11px] font-medium bg-teal-950 text-teal-300 border border-teal-500/30";
      }
    } else {
      tankGrid.style.display = "none";
      refuelBadge.style.display = "none";
      document.getElementById("resFuelSpecs").textContent = vt.note;
    }

    const b = data.breakdown;
    document.getElementById("resTransport").textContent = `LKR ${b.transportLKR.toLocaleString()}`;
    document.getElementById("resStay").textContent = `LKR ${b.accommodationLKR.toLocaleString()}`;
    document.getElementById("resMainMeals").textContent = `LKR ${b.mainMealsLKR.toLocaleString()}`;
    document.getElementById("resSnacks").textContent = `LKR ${b.snacksSupermarketLKR.toLocaleString()}`;
    document.getElementById("resTickets").textContent = `LKR ${b.ticketsAndActivitiesLKR.toLocaleString()}`;
    document.getElementById("resMisc").textContent = `LKR ${b.miscAndPharmacyLKR.toLocaleString()}`;
    document.getElementById("resBuffer").textContent = `LKR ${b.emergencyBufferLKR.toLocaleString()}`;

    const tipsList = document.getElementById("resTips");
    tipsList.innerHTML = "";
    data.tips.forEach(tip => {
      const li = document.createElement("li");
      li.textContent = tip;
      tipsList.appendChild(li);
    });
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    calcBtn.disabled = false;
    calcBtn.textContent = "✨ Calculate Exact Smart Budget";
  }
});

// ==========================================
// AI FEATURE 3: Smart Timeline + Google Maps Links
// ==========================================
const timelineBtn = document.getElementById("generateTimelineBtn");
const timelineContainer = document.getElementById("timelineContainer");
const fullRouteBanner = document.getElementById("fullRouteBanner");
const openFullGoogleMapsLink = document.getElementById("openFullGoogleMapsLink");

function getFormattedDateForDay(startDateStr, dayOffset) {
  if (!startDateStr) return "";
  const d = new Date(startDateStr + "T00:00:00");
  d.setDate(d.getDate() + dayOffset);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function getTagBadgeClasses(tag) {
  if (tag.includes("Bucket")) return "bg-teal-950 text-teal-300 border-teal-500/30";
  if (tag.includes("Stay")) return "bg-indigo-950 text-indigo-300 border-indigo-500/30";
  if (tag.includes("Departure") || tag.includes("Return")) return "bg-slate-800 text-slate-300 border-slate-700";
  return "bg-amber-950/70 text-amber-300 border-amber-500/30";
}

timelineBtn.addEventListener("click", async () => {
  if (tripState.bucketList.length < 2) {
    alert("Please add at least a Start Point and 1 Destination on the map first!");
    return;
  }

  timelineBtn.disabled = true;
  timelineBtn.textContent = "⏳ Building Schedule...";

  try {
    const res = await fetch(`${API_BASE}/timeline`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...tripState,
        departureTimeFormatted: formatTime12Hour(tripState.departureTime),
        returnTimeFormatted: formatTime12Hour(tripState.returnTime)
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Server error");

    // 1. Build Full Multi-Stop Google Maps Route URL
    const waypoints = [...tripState.bucketList];
    if (tripState.roundTrip) {
      waypoints.push(tripState.bucketList[0]);
    }
    const dirCoords = waypoints.map(p => `${p.lat},${p.lng}`).join("/");
    openFullGoogleMapsLink.href = `https://www.google.com/maps/dir/${dirCoords}`;
    fullRouteBanner.classList.remove("hidden");

    // 2. Render Day-by-Day Timeline
    timelineContainer.innerHTML = "";
    let previousStop = null;

    data.schedule.forEach((dayObj) => {
      const dateLabel = getFormattedDateForDay(tripState.startDate, dayObj.dayNumber - 1);
      const dayWrapper = document.createElement("div");
      dayWrapper.className = "space-y-3";

      dayWrapper.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <div class="flex items-center gap-2 min-w-0">
            <span class="px-2.5 py-0.5 rounded-md bg-teal-600 text-white text-xs font-bold shrink-0">Day ${dayObj.dayNumber}</span>
            <h3 class="text-xs sm:text-sm font-semibold text-white truncate">${dayObj.dayTitle}</h3>
          </div>
          <span class="text-[11px] sm:text-xs text-slate-400 shrink-0">${dateLabel}</span>
        </div>
      `;

      const eventsList = document.createElement("div");
      eventsList.className = "relative border-l-2 border-slate-800 ml-2.5 sm:ml-3 pl-4 sm:pl-5 space-y-3.5 sm:space-y-4 py-1";

      dayObj.events.forEach((ev) => {
        const hasCoords = ev.lat && ev.lng && (ev.lat !== 0 || ev.lng !== 0);
        const queryParam = hasCoords ? `${ev.lat},${ev.lng}` : encodeURIComponent(`${ev.placeName}, Sri Lanka`);

        const placeMapUrl = `https://www.google.com/maps/search/?api=1&query=${queryParam}`;
        const originParam = previousStop ? `&origin=${previousStop}` : "";
        const directionsUrl = `https://www.google.com/maps/dir/?api=1${originParam}&destination=${queryParam}`;

        previousStop = queryParam;

        const itemEl = document.createElement("div");
        itemEl.className = "relative bg-slate-950 border border-slate-800/90 rounded-xl p-3 sm:p-3.5 hover:border-slate-700 transition";
        itemEl.innerHTML = `
          <!-- Timeline Dot -->
          <span class="absolute -left-[23px] sm:-left-[27px] top-4 w-3 h-3 rounded-full bg-teal-400 ring-4 ring-slate-900"></span>

          <div class="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[11px] sm:text-xs font-bold text-teal-400 bg-teal-950/60 px-2 py-0.5 rounded shrink-0">${ev.time}</span>
              <h4 class="text-xs sm:text-sm font-semibold text-white">${ev.placeName}</h4>
            </div>
            <span class="text-[10px] px-2 py-0.5 rounded border font-medium ${getTagBadgeClasses(ev.tag)}">
              ${ev.tag}
            </span>
          </div>

          <p class="text-xs text-slate-400 leading-relaxed mb-3">${ev.description}</p>

          <!-- Touch-Friendly Google Maps Action Links -->
          <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/70">
            <a href="${placeMapUrl}" target="_blank" rel="noopener noreferrer"
              class="flex-1 sm:flex-initial justify-center inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-2 sm:py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-teal-300 border border-slate-700 transition">
              📍 Google Maps Pin ↗
            </a>
            <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer"
              class="flex-1 sm:flex-initial justify-center inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-2 sm:py-1 rounded-md bg-indigo-950/70 hover:bg-indigo-900/70 text-indigo-300 border border-indigo-500/30 transition">
              🧭 Directions ↗
            </a>
          </div>
        `;
        eventsList.appendChild(itemEl);
      });

      dayWrapper.appendChild(eventsList);
      timelineContainer.appendChild(dayWrapper);
    });
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    timelineBtn.disabled = false;
    timelineBtn.textContent = "🗓️ Generate Timeline";
  }
});

// Standard Form Listeners
document.getElementById("roundTripCheck").addEventListener("change", (e) => { tripState.roundTrip = e.target.checked; updateMapAndRoute(); });
document.getElementById("tripName").addEventListener("input", (e) => { tripState.tripName = e.target.value; updateSummary(); });
document.getElementById("destination").addEventListener("input", (e) => { tripState.destination = e.target.value; updateSummary(); });
document.getElementById("travelers").addEventListener("input", (e) => { tripState.travelers = Number(e.target.value) || 1; updateSummary(); });
document.getElementById("vehicleModel").addEventListener("input", (e) => { tripState.vehicleModel = e.target.value; updateSummary(); });

document.getElementById("transportMode").addEventListener("change", (e) => {
  tripState.transportMode = e.target.value;
  document.getElementById("vehicleModelBox").style.display = e.target.value === "Public Transport" ? "none" : "block";
  updateSummary();
});

const paidStayTab = document.getElementById("paidStayTab");
const freeStayTab = document.getElementById("freeStayTab");
const stayPriceInput = document.getElementById("stayPrice");

paidStayTab.addEventListener("click", () => {
  tripState.accommodation.type = "Paid";
  paidStayTab.className = "flex-1 sm:flex-initial px-3 py-1.5 rounded-md bg-teal-600 text-white font-medium transition";
  freeStayTab.className = "flex-1 sm:flex-initial px-3 py-1.5 rounded-md text-slate-400 hover:text-white transition";
  stayPriceInput.disabled = false;
  updateSummary();
});

freeStayTab.addEventListener("click", () => {
  tripState.accommodation.type = "Friend's Place";
  freeStayTab.className = "flex-1 sm:flex-initial px-3 py-1.5 rounded-md bg-teal-600 text-white font-medium transition";
  paidStayTab.className = "flex-1 sm:flex-initial px-3 py-1.5 rounded-md text-slate-400 hover:text-white transition";
  stayPriceInput.value = 0;
  stayPriceInput.disabled = true;
  tripState.accommodation.priceLKR = 0;
  updateSummary();
});

document.getElementById("stayName").addEventListener("input", (e) => { tripState.accommodation.name = e.target.value; });
stayPriceInput.addEventListener("input", (e) => { tripState.accommodation.priceLKR = Number(e.target.value) || 0; updateSummary(); });
document.getElementById("stayContact").addEventListener("input", (e) => { tripState.accommodation.contact = e.target.value; });