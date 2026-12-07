// 👇 OYAGE MAPBOX PUBLIC TOKEN (pk.ey...) .env / VERCEL ENV EKEN AUTO LOAD WENAWA
let MAPBOX_ACCESS_TOKEN = "";

const API_BASE = "/api/ai";
const HOME_STORAGE_KEY = "lankavoyage_saved_home_v1";

function hasValidMapboxToken() {
  return (
    typeof MAPBOX_ACCESS_TOKEN === "string" &&
    MAPBOX_ACCESS_TOKEN.trim().startsWith("pk.")
  );
}

// ==========================================
// Sri Lankan Vehicle Database
// ==========================================
const SRI_LANKA_VEHICLES = [
  { model: "Bajaj Platina 125", type: "Motorbike", year: "2012–2024", tankLiters: 11.0, kmPerL: 62, fuelGrade: "PETROL_92" },
  { model: "Bajaj Platina 100", type: "Motorbike", year: "2010–2024", tankLiters: 11.5, kmPerL: 68, fuelGrade: "PETROL_92" },
  { model: "Bajaj CT 100", type: "Motorbike", year: "2008–2024", tankLiters: 10.5, kmPerL: 66, fuelGrade: "PETROL_92" },
  { model: "Bajaj Discover 125", type: "Motorbike", year: "2011–2023", tankLiters: 10.0, kmPerL: 58, fuelGrade: "PETROL_92" },
  { model: "Bajaj Pulsar 150", type: "Motorbike", year: "2010–2024", tankLiters: 15.0, kmPerL: 48, fuelGrade: "PETROL_92" },
  { model: "Bajaj Pulsar NS160 / N160", type: "Motorbike", year: "2018–2025", tankLiters: 12.0, kmPerL: 45, fuelGrade: "PETROL_92" },
  { model: "Bajaj Pulsar NS200", type: "Motorbike", year: "2015–2025", tankLiters: 12.0, kmPerL: 36, fuelGrade: "PETROL_95" },
  { model: "Yamaha FZ-S V2 / V3", type: "Motorbike", year: "2015–2024", tankLiters: 12.0, kmPerL: 45, fuelGrade: "PETROL_92" },
  { model: "Yamaha MT-15", type: "Motorbike", year: "2019–2025", tankLiters: 10.0, kmPerL: 46, fuelGrade: "PETROL_95" },
  { model: "Yamaha R15 V3 / V4", type: "Motorbike", year: "2018–2025", tankLiters: 11.0, kmPerL: 44, fuelGrade: "PETROL_95" },
  { model: "Honda Dio 110", type: "Motorbike", year: "2014–2024", tankLiters: 5.3, kmPerL: 48, fuelGrade: "PETROL_92" },
  { model: "Honda Hornet 250", type: "Motorbike", year: "2000–2007", tankLiters: 16.0, kmPerL: 26, fuelGrade: "PETROL_95" },
  { model: "Honda XR 250 Baja", type: "Motorbike", year: "1998–2006", tankLiters: 14.0, kmPerL: 28, fuelGrade: "PETROL_92" },
  { model: "TVS NTorq 125", type: "Motorbike", year: "2018–2024", tankLiters: 5.8, kmPerL: 44, fuelGrade: "PETROL_92" },
  { model: "TVS Apache RTR 160 4V", type: "Motorbike", year: "2018–2024", tankLiters: 12.0, kmPerL: 45, fuelGrade: "PETROL_92" },
  { model: "Hero Splendor Plus", type: "Motorbike", year: "2010–2024", tankLiters: 9.8, kmPerL: 65, fuelGrade: "PETROL_92" },
  { model: "Hero Hunk 150", type: "Motorbike", year: "2012–2023", tankLiters: 12.4, kmPerL: 48, fuelGrade: "PETROL_92" },
  { model: "KTM 250 Duke", type: "Motorbike", year: "2017–2025", tankLiters: 13.4, kmPerL: 32, fuelGrade: "PETROL_95" },
  { model: "Suzuki GN 125", type: "Motorbike", year: "2005–2020", tankLiters: 10.3, kmPerL: 46, fuelGrade: "PETROL_92" },

  { model: "Suzuki Alto 800", type: "Car / Van", year: "2010–2020", tankLiters: 35.0, kmPerL: 18, fuelGrade: "PETROL_92" },
  { model: "Suzuki Wagon R (Hybrid)", type: "Car / Van", year: "2014–2023", tankLiters: 27.0, kmPerL: 20, fuelGrade: "PETROL_92" },
  { model: "Suzuki Spacia", type: "Car / Van", year: "2015–2023", tankLiters: 27.0, kmPerL: 19, fuelGrade: "PETROL_92" },
  { model: "Suzuki Every Van", type: "Car / Van", year: "2012–2022", tankLiters: 37.0, kmPerL: 14, fuelGrade: "PETROL_92" },
  { model: "Toyota Aqua (Hybrid)", type: "Car / Van", year: "2012–2020", tankLiters: 36.0, kmPerL: 22, fuelGrade: "PETROL_92" },
  { model: "Toyota Prius (Hybrid)", type: "Car / Van", year: "2010–2020", tankLiters: 45.0, kmPerL: 20, fuelGrade: "PETROL_92" },
  { model: "Toyota Vitz", type: "Car / Van", year: "2008–2020", tankLiters: 42.0, kmPerL: 15, fuelGrade: "PETROL_92" },
  { model: "Toyota Axio / Premio", type: "Car / Van", year: "2008–2020", tankLiters: 50.0, kmPerL: 14, fuelGrade: "PETROL_92" },
  { model: "Toyota KDH Van (Diesel)", type: "Car / Van", year: "2008–2020", tankLiters: 70.0, kmPerL: 10, fuelGrade: "AUTO_DIESEL" },
  { model: "Honda Vezel (Hybrid)", type: "Car / Van", year: "2014–2020", tankLiters: 40.0, kmPerL: 17, fuelGrade: "PETROL_92" },
  { model: "Honda Fit GP5", type: "Car / Van", year: "2013–2019", tankLiters: 40.0, kmPerL: 18, fuelGrade: "PETROL_92" },
  { model: "Perodua Axia", type: "Car / Van", year: "2015–2020", tankLiters: 33.0, kmPerL: 17, fuelGrade: "PETROL_92" },
  { model: "Micro Panda", type: "Car / Van", year: "2011–2018", tankLiters: 35.0, kmPerL: 14, fuelGrade: "PETROL_92" }
];

// Core Trip State
const tripState = {
  tripName: "",
  destination: "",
  tripType: "Couple",
  travelers: 2,
  startDate: "",
  departureTime: "06:00",
  endDate: "",
  returnTime: "20:00",
  days: 3,
  nights: 2,
  transportMode: "Motorbike",
  vehicleModel: "",
  vehicleSpecs: null,
  roundTrip: true,
  totalDistanceKm: 0,
  totalDurationText: "",
  startLocation: null,
  bucketList: [], // [{ name, lat, lng }]
  accommodation: {
    type: "Paid",
    name: "",
    priceLKR: 0,
    contact: ""
  }
};

// AI Area Explorer State
let discoveredPlaces = [];
let activeAiCategory = "All";
let lastDiscoveredDestination = "";

// AI Stay Finder State
let discoveredStays = [];
let lastStayRouteSignature = "";

let mapClickMode = "stop";
let activeMapLayerKey = "mapbox";

// ==========================================
// Initialize Mapbox GL JS 3D Globe + 3-Mode Switcher (Mapbox | OSM | Traffic)
// ==========================================
let map = null;
let activeMarkers = [];
let currentRouteGeoJSON = null;
let isMapFullscreen = false;

function getMapStyleForLayer(layerKey) {
  if (layerKey === "osm") {
    return {
      version: 8,
      projection: { name: "globe" },
      sources: {
        osm: {
          type: "raster",
          tiles: [
            "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
            "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
            "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png"
          ],
          tileSize: 256,
          attribution: "&copy; OpenStreetMap contributors"
        }
      },
      layers: [{ id: "osm-layer", type: "raster", source: "osm" }]
    };
  }

  if (layerKey === "traffic") {
    return {
      version: 8,
      projection: { name: "globe" },
      sources: {
        traffic: {
          type: "raster",
          tiles: ["https://mt1.google.com/vt/lyrs=m,traffic&x={x}&y={y}&z={z}"],
          tileSize: 256,
          attribution: "&copy; Google Maps Traffic"
        }
      },
      layers: [{ id: "traffic-layer", type: "raster", source: "traffic" }]
    };
  }

  // Default: "mapbox" (Crisp Mapbox Streets v12 3D Globe matching reference)
  return "mapbox://styles/mapbox/streets-v12";
}

function applyGlobeAtmosphere() {
  if (!map) return;
  try {
    map.setProjection("globe");
    map.setFog({
      color: "rgb(186, 210, 235)",       // Lower atmosphere glow
      "high-color": "rgb(36, 92, 223)",  // Upper atmosphere blue halo
      "horizon-blend": 0.03,             // Soft glowing horizon edge
      "space-color": "rgb(11, 18, 34)",  // Deep space background
      "star-intensity": 0.65             // Visible stars around Earth
    });
  } catch (e) {
    console.warn("Globe fog setup:", e);
  }
}

function renderRouteGeoJSONOnMap() {
  if (!map || !currentRouteGeoJSON) return;
  try {
    if (map.getSource("trip-route")) {
      map.getSource("trip-route").setData(currentRouteGeoJSON);
    } else {
      map.addSource("trip-route", {
        type: "geojson",
        data: currentRouteGeoJSON
      });
      map.addLayer({
        id: "trip-route-outline",
        type: "line",
        source: "trip-route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#0f172a",
          "line-width": 7,
          "line-opacity": 0.65
        }
      });
      map.addLayer({
        id: "trip-route-line",
        type: "line",
        source: "trip-route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#14b8a6",
          "line-width": 4.5,
          "line-opacity": 0.95
        }
      });
    }
  } catch (e) {
    // Style still loading; style.load will trigger this right after
  }
}

function initMapboxGlobe() {
  if (map) return;
  const noticeEl = document.getElementById("mapboxTokenNotice");

  if (!hasValidMapboxToken()) {
    if (noticeEl) noticeEl.classList.remove("hidden");
    return;
  }

  if (noticeEl) noticeEl.classList.add("hidden");
  mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN.trim();

  map = new mapboxgl.Map({
    container: "tripMap",
    style: getMapStyleForLayer(activeMapLayerKey),
    center: [80.7718, 7.8731], // Sri Lanka [lng, lat]
    zoom: 6.3,
    projection: "globe",
    antialias: true
  });

  map.addControl(new mapboxgl.NavigationControl(), "top-left");

  map.on("style.load", () => {
    applyGlobeAtmosphere();
    renderRouteGeoJSONOnMap();
  });

  map.on("click", (e) => {
    const { lng, lat } = e.lngLat;
    if (mapClickMode === "customStart") {
      const customName = prompt(
        "Enter a name for this Custom Starting Location:",
        `Start (${lat.toFixed(3)}, ${lng.toFixed(3)})`
      );
      if (customName && customName.trim()) {
        setStartLocation(customName.trim(), lat, lng, false);
      }
    } else {
      const customName = prompt(
        "Enter a name for this Destination Stop:",
        `Pinned Spot (${lat.toFixed(3)}, ${lng.toFixed(3)})`
      );
      if (customName && customName.trim()) {
        addPlaceToState(customName.trim(), lat, lng);
      }
    }
  });

  // Render any saved home or stops once map initializes
  updateMapAndRoute();
}

function switchMapLayer(layerKey) {
  activeMapLayerKey = layerKey;

  document.querySelectorAll(".map-layer-btn").forEach((btn) => {
    const isSelected = btn.dataset.layer === layerKey;
    btn.className = isSelected
      ? "map-layer-btn px-3 py-1.5 rounded-full font-semibold bg-indigo-600 text-white shadow-sm transition"
      : "map-layer-btn px-3 py-1.5 rounded-full font-medium text-slate-300 hover:text-white transition";
  });

  if (map) {
    map.setStyle(getMapStyleForLayer(layerKey));
  }
}

// Wire 3-Mode Map Switcher Buttons
document.querySelectorAll(".map-layer-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    switchMapLayer(btn.dataset.layer);
  });
});

// Wire Full Screen Toggle Button (matches reference bottom-left Full Screen / Exit Full Screen)
const toggleFullscreenBtn = document.getElementById("toggleFullscreenBtn");
const mapWrapper = document.getElementById("mapWrapper");
const tripMapEl = document.getElementById("tripMap");

function setMapFullscreen(enable) {
  isMapFullscreen = enable;
  if (enable) {
    mapWrapper.className = "fixed inset-0 z-50 bg-slate-950 flex flex-col";
    tripMapEl.className = "flex-1 w-full";
    document.getElementById("fullscreenIcon").textContent = "↙";
    document.getElementById("fullscreenLabel").textContent = "Exit Full Screen";
  } else {
    mapWrapper.className = "rounded-xl overflow-hidden border border-slate-800 mb-4 bg-slate-950 relative";
    tripMapEl.className = "h-64 sm:h-80 w-full";
    document.getElementById("fullscreenIcon").textContent = "⛶";
    document.getElementById("fullscreenLabel").textContent = "Full Screen";
  }
  if (map) {
    setTimeout(() => map.resize(), 100);
  }
}

toggleFullscreenBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  setMapFullscreen(!isMapFullscreen);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isMapFullscreen) {
    setMapFullscreen(false);
  }
});

// Wire Quick 3D Globe Zoom-Out Button
document.getElementById("globeZoomBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  if (!map) return;
  map.flyTo({
    center: [80.7718, 12.0],
    zoom: 1.55,
    pitch: 0,
    bearing: 0,
    duration: 1800
  });
});

// Sync server .env / Vercel MAPBOX_ACCESS_TOKEN via /api/ai/config and boot 3D Globe
(async function syncServerMapConfig() {
  if (hasValidMapboxToken()) {
    const badge = document.getElementById("searchEngineBadge");
    if (badge) badge.textContent = "⚡ Mapbox 3D Globe";
    initMapboxGlobe();
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/config`);
    if (res.ok) {
      const cfg = await res.json();
      if (cfg.mapboxToken && cfg.mapboxToken.trim().startsWith("pk.")) {
        MAPBOX_ACCESS_TOKEN = cfg.mapboxToken.trim();
        const badge = document.getElementById("searchEngineBadge");
        if (badge) badge.textContent = "⚡ Mapbox 3D Globe";
        initMapboxGlobe();
        return;
      }
    }
  } catch (e) {
    console.warn("Mapbox config fetch skipped:", e);
  }
  initMapboxGlobe();
})();

window.addEventListener("resize", () => {
  if (map) setTimeout(() => map.resize(), 150);
});

function formatTime12Hour(time24) {
  if (!time24) return "-";
  const [hStr, mStr] = time24.split(":");
  let h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
}

function formatDurationSeconds(seconds) {
  if (!seconds || seconds <= 0) return "";
  const totalMins = Math.round(seconds / 60);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs === 0) return `~${mins}m`;
  return mins > 0 ? `~${hrs}h ${mins}m` : `~${hrs}h`;
}

function getAllRoutePoints() {
  const points = [];
  if (tripState.startLocation) {
    points.push(tripState.startLocation);
  }
  tripState.bucketList.forEach((stop) => points.push(stop));
  return points;
}

function updateSummary() {
  document.getElementById("headerTripTitle").textContent = tripState.tripName || "Untitled Trip";
  document.getElementById("sumStartPoint").textContent = tripState.startLocation
    ? `${tripState.startLocation.isHome ? "🏠 " : "🚩 "}${tripState.startLocation.name}`
    : "Not set";
  document.getElementById("sumDest").textContent = tripState.destination || "-";
  document.getElementById("sumMeta").textContent =
    `${tripState.days}D / ${tripState.nights}N • ${tripState.tripType} (${tripState.travelers} Pax)`;
  document.getElementById("sumTimeWindow").textContent =
    `Dep ${formatTime12Hour(tripState.departureTime)} → Ret ${formatTime12Hour(tripState.returnTime)}`;

  const transportText = tripState.vehicleModel && tripState.transportMode !== "Public Transport"
    ? `${tripState.transportMode} (${tripState.vehicleModel})`
    : tripState.transportMode;
  document.getElementById("sumTransport").textContent = transportText;

  document.getElementById("sumPlacesCount").textContent = `${tripState.bucketList.length} Stops`;

  const distWithTime = tripState.totalDurationText
    ? `${tripState.totalDistanceKm} km (${tripState.totalDurationText})`
    : `${tripState.totalDistanceKm} km`;
  document.getElementById("sumDistance").textContent = distWithTime;
  document.getElementById("routeStatus").textContent = tripState.totalDurationText
    ? `Route: ${tripState.totalDistanceKm} km • ${tripState.totalDurationText}`
    : `Est. Route: ${tripState.totalDistanceKm} km`;
  document.getElementById("sumStayCost").textContent = `LKR ${Number(tripState.accommodation.priceLKR).toLocaleString()}`;

  const mobDist = document.getElementById("mobileBarDistance");
  if (mobDist) mobDist.textContent = `${tripState.totalDistanceKm} km`;
}

// ==========================================
// Unified High-Accuracy Sri Lanka Geocoding Search (Mapbox + Nominatim Fallback)
// ==========================================
async function geocodeSriLankaPlaces(query) {
  if (hasValidMapboxToken()) {
    try {
      const proximity = tripState.startLocation
        ? `&proximity=${tripState.startLocation.lng},${tripState.startLocation.lat}`
        : `&proximity=80.7718,7.8731`;
      const mbUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?country=lk&limit=5&types=poi,place,locality,neighborhood,address${proximity}&access_token=${MAPBOX_ACCESS_TOKEN.trim()}`;
      const res = await fetch(mbUrl);
      const data = await res.json();

      if (data && Array.isArray(data.features) && data.features.length > 0) {
        return data.features.map((f) => ({
          shortName: f.text || f.place_name.split(",")[0],
          fullName: f.place_name,
          lat: Number(f.center[1]),
          lng: Number(f.center[0])
        }));
      }
    } catch (err) {
      console.warn("Mapbox geocoding fallback to Nominatim:", err);
    }
  }

  const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=lk&limit=5&q=${encodeURIComponent(query)}`;
  const res = await fetch(nomUrl);
  const results = await res.json();
  return (results || []).map((item) => ({
    shortName: item.display_name.split(",").slice(0, 2).join(", "),
    fullName: item.display_name,
    lat: Number(item.lat),
    lng: Number(item.lon)
  }));
}

async function reverseGeocodeSriLanka(lat, lng) {
  if (hasValidMapboxToken()) {
    try {
      const mbUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?country=lk&limit=1&access_token=${MAPBOX_ACCESS_TOKEN.trim()}`;
      const res = await fetch(mbUrl);
      const data = await res.json();
      if (data && data.features && data.features.length > 0) {
        return data.features[0].place_name.split(",").slice(0, 2).join(", ");
      }
    } catch (e) {
      console.warn("Mapbox reverse geocode fallback:", e);
    }
  }

  const revUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
  const res = await fetch(revUrl);
  const data = await res.json();
  if (data && data.address) {
    const area = data.address.village || data.address.suburb || data.address.town || data.address.city || data.address.county;
    const district = data.address.state_district || data.address.state;
    if (area) {
      return district && area !== district ? `${area}, ${district}` : area;
    }
  }
  return null;
}

// ==========================================
// Starting Location Management (Home GPS + Custom Start)
// ==========================================
const startModeHomeBtn = document.getElementById("startModeHomeBtn");
const startModeCustomBtn = document.getElementById("startModeCustomBtn");
const homeStartPanel = document.getElementById("homeStartPanel");
const customStartPanel = document.getElementById("customStartPanel");
const activeStartNameEl = document.getElementById("activeStartName");
const startBadgeTagEl = document.getElementById("startBadgeTag");
const activeStartMapLink = document.getElementById("activeStartMapLink");
const clearStartBtn = document.getElementById("clearStartBtn");
const mapClickHint = document.getElementById("mapClickHint");

function setMapClickMode(mode) {
  mapClickMode = mode;
  if (mode === "customStart") {
    mapClickHint.innerHTML = `📌 <strong class="text-indigo-400">Custom Start Mode:</strong> Tap anywhere on the globe to set your starting point.`;
  } else {
    mapClickHint.innerHTML = `Tap map to drop a <strong class="text-teal-400">Destination Stop</strong> pin.`;
  }
}

function renderStartLocationUI() {
  if (tripState.startLocation) {
    const loc = tripState.startLocation;
    startBadgeTagEl.textContent = loc.isHome ? "🏠 HOME START" : "🚩 CUSTOM START";
    startBadgeTagEl.className = loc.isHome
      ? "px-2 py-0.5 rounded text-[10px] font-bold bg-teal-950 text-teal-300 border border-teal-500/30 shrink-0"
      : "px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-950 text-indigo-300 border border-indigo-500/30 shrink-0";
    activeStartNameEl.textContent = `${loc.name} (${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)})`;
    activeStartNameEl.className = "text-white font-medium truncate";
    activeStartMapLink.href = `https://www.google.com/maps/search/?api=1&query=${loc.lat},${loc.lng}`;
    activeStartMapLink.classList.remove("hidden");
    clearStartBtn.classList.remove("hidden");
  } else {
    startBadgeTagEl.textContent = "START";
    startBadgeTagEl.className = "px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700 shrink-0";
    activeStartNameEl.textContent = "No starting location set yet";
    activeStartNameEl.className = "text-slate-400 truncate";
    activeStartMapLink.classList.add("hidden");
    clearStartBtn.classList.add("hidden");
  }
  updateMapAndRoute();
}

function setStartLocation(name, lat, lng, isHome = false) {
  tripState.startLocation = {
    name,
    lat: Number(lat),
    lng: Number(lng),
    isHome
  };

  if (isHome) {
    try {
      localStorage.setItem(HOME_STORAGE_KEY, JSON.stringify({ name, lat: Number(lat), lng: Number(lng) }));
    } catch (e) {
      console.warn("Could not save home to localStorage", e);
    }
  }

  setMapClickMode("stop");
  renderStartLocationUI();
}

function loadSavedHomeLocation() {
  try {
    const raw = localStorage.getItem(HOME_STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && saved.name && saved.lat && saved.lng) {
        tripState.startLocation = { ...saved, isHome: true };
      }
    }
  } catch (e) {
    console.warn("Failed to load saved home", e);
  }
  renderStartLocationUI();
}

startModeHomeBtn.addEventListener("click", () => {
  startModeHomeBtn.className = "flex-1 sm:flex-initial px-3 py-1.5 rounded-md bg-indigo-600 text-white font-medium transition";
  startModeCustomBtn.className = "flex-1 sm:flex-initial px-3 py-1.5 rounded-md text-slate-400 hover:text-white transition";
  homeStartPanel.classList.remove("hidden");
  customStartPanel.classList.add("hidden");
  setMapClickMode("stop");
  loadSavedHomeLocation();
});

startModeCustomBtn.addEventListener("click", () => {
  startModeCustomBtn.className = "flex-1 sm:flex-initial px-3 py-1.5 rounded-md bg-indigo-600 text-white font-medium transition";
  startModeHomeBtn.className = "flex-1 sm:flex-initial px-3 py-1.5 rounded-md text-slate-400 hover:text-white transition";
  customStartPanel.classList.remove("hidden");
  homeStartPanel.classList.add("hidden");
});

clearStartBtn.addEventListener("click", () => {
  tripState.startLocation = null;
  renderStartLocationUI();
});

const useGpsHomeBtn = document.getElementById("useGpsHomeBtn");
useGpsHomeBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Your browser/device does not support GPS location. Use the search box next to it to set Home.");
    return;
  }

  useGpsHomeBtn.disabled = true;
  useGpsHomeBtn.innerHTML = `<span>⏳ Getting GPS...</span>`;

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      let placeName = `My Home (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

      try {
        const resolved = await reverseGeocodeSriLanka(lat, lng);
        if (resolved) placeName = resolved;
      } catch (err) {
        console.warn("Reverse geocode fallback to GPS coords:", err);
      }

      setStartLocation(placeName, lat, lng, true);
      useGpsHomeBtn.disabled = false;
      useGpsHomeBtn.innerHTML = `<span>📡 Use Current GPS Location</span>`;
    },
    (err) => {
      useGpsHomeBtn.disabled = false;
      useGpsHomeBtn.innerHTML = `<span>📡 Use Current GPS Location</span>`;
      alert("GPS access denied or unavailable (" + err.message + "). Please enable Location permission or search your town manually.");
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
});

async function searchLocationDropdown(inputEl, resultsContainerEl, isHomeSave) {
  const query = inputEl.value.trim();
  if (!query) return;

  resultsContainerEl.classList.remove("hidden");
  resultsContainerEl.innerHTML = `<div class="p-2.5 text-xs text-slate-400">Searching Sri Lanka...</div>`;

  try {
    const results = await geocodeSriLankaPlaces(query);

    if (results.length === 0) {
      resultsContainerEl.innerHTML = `<div class="p-2.5 text-xs text-slate-400">No match found. Try a nearby town.</div>`;
      return;
    }

    resultsContainerEl.innerHTML = "";
    results.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "w-full text-left px-3 py-2 text-xs hover:bg-slate-900 transition flex flex-col gap-0.5";
      btn.innerHTML = `
        <span class="font-medium text-white">${item.shortName}</span>
        <span class="text-[11px] text-slate-500 truncate">${item.fullName}</span>
      `;
      btn.onclick = () => {
        setStartLocation(item.shortName, item.lat, item.lng, isHomeSave);
        resultsContainerEl.classList.add("hidden");
        inputEl.value = "";
      };
      resultsContainerEl.appendChild(btn);
    });
  } catch (err) {
    resultsContainerEl.innerHTML = `<div class="p-2.5 text-xs text-rose-400">Search error.</div>`;
  }
}

const homeSearchInput = document.getElementById("homeSearchInput");
const saveHomeSearchBtn = document.getElementById("saveHomeSearchBtn");
const homeSearchResults = document.getElementById("homeSearchResults");

saveHomeSearchBtn.addEventListener("click", () => searchLocationDropdown(homeSearchInput, homeSearchResults, true));
homeSearchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") { e.preventDefault(); searchLocationDropdown(homeSearchInput, homeSearchResults, true); }
});

const customStartInput = document.getElementById("customStartInput");
const searchCustomStartBtn = document.getElementById("searchCustomStartBtn");
const customStartResults = document.getElementById("customStartResults");

searchCustomStartBtn.addEventListener("click", () => searchLocationDropdown(customStartInput, customStartResults, false));
customStartInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") { e.preventDefault(); searchLocationDropdown(customStartInput, customStartResults, false); }
});

document.getElementById("pickStartOnMapBtn").addEventListener("click", () => {
  setMapClickMode("customStart");
  document.getElementById("tripMap").scrollIntoView({ behavior: "smooth", block: "center" });
});

// ==========================================
// Trip Group Type Pills
// ==========================================
const tripTypeBtns = document.querySelectorAll(".trip-type-btn");
const travelersInput = document.getElementById("travelers");

tripTypeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const selectedType = btn.dataset.type;
    const defaultPax = Number(btn.dataset.defaultPax) || 1;

    tripTypeBtns.forEach((b) => {
      b.className = "trip-type-btn min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200";
    });
    btn.className = "trip-type-btn min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition bg-teal-950/80 border-teal-500 text-teal-300 shadow-sm";

    tripState.tripType = selectedType;
    tripState.travelers = defaultPax;
    travelersInput.value = defaultPax;
    updateSummary();
  });
});

travelersInput.addEventListener("input", (e) => {
  tripState.travelers = Math.max(1, Number(e.target.value) || 1);
  updateSummary();
});

// ==========================================
// Transport Mode Icon Cards + Searchable Vehicle Dropdown
// ==========================================
const transportCards = document.querySelectorAll(".transport-card");
const vehicleModelBox = document.getElementById("vehicleModelBox");
const vehicleSearchInput = document.getElementById("vehicleSearchInput");
const vehicleDropdown = document.getElementById("vehicleDropdown");
const clearVehicleBtn = document.getElementById("clearVehicleBtn");
const selectedVehiclePill = document.getElementById("selectedVehiclePill");

function renderVehicleDropdown(query = "") {
  const q = query.trim().toLowerCase();
  const modeVehicles = SRI_LANKA_VEHICLES.filter((v) => v.type === tripState.transportMode);
  const filtered = q
    ? modeVehicles.filter((v) => v.model.toLowerCase().includes(q) || v.year.includes(q))
    : modeVehicles;

  vehicleDropdown.innerHTML = "";

  filtered.forEach((v) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "w-full text-left px-3.5 py-2.5 hover:bg-slate-900 active:bg-slate-800 transition flex flex-wrap items-center justify-between gap-2";
    item.innerHTML = `
      <div>
        <div class="text-xs font-semibold text-white">${v.model}</div>
        <div class="text-[11px] text-slate-500">Year: ${v.year}</div>
      </div>
      <div class="flex items-center gap-1.5 text-[11px]">
        <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-teal-300 font-medium">⛽ ${v.tankLiters}L Tank</span>
        <span class="px-2 py-0.5 rounded bg-indigo-950/70 border border-indigo-500/30 text-indigo-300 font-medium">~${v.kmPerL} km/L</span>
      </div>
    `;
    item.addEventListener("mousedown", (e) => {
      e.preventDefault();
      selectKnownVehicle(v);
    });
    vehicleDropdown.appendChild(item);
  });

  if (q.length > 0) {
    const customBtn = document.createElement("button");
    customBtn.type = "button";
    customBtn.className = "w-full text-left px-3.5 py-2.5 bg-indigo-950/30 hover:bg-indigo-950/60 transition flex items-center justify-between gap-2";
    customBtn.innerHTML = `
      <span class="text-xs text-indigo-300">✍️ Use custom vehicle: <strong class="text-white">"${query.trim()}"</strong></span>
      <span class="text-[10px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30">AI Auto-Specs</span>
    `;
    customBtn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      selectCustomVehicle(query.trim());
    });
    vehicleDropdown.appendChild(customBtn);
  }

  vehicleDropdown.classList.remove("hidden");
}

function selectKnownVehicle(v) {
  tripState.vehicleModel = v.model;
  tripState.vehicleSpecs = {
    isKnown: true,
    year: v.year,
    tankCapacityLiters: v.tankLiters,
    fuelEconomyKmPerL: v.kmPerL,
    fuelGrade: v.fuelGrade
  };

  vehicleSearchInput.value = v.model;
  clearVehicleBtn.classList.remove("hidden");
  vehicleDropdown.classList.add("hidden");

  selectedVehiclePill.classList.remove("hidden");
  document.getElementById("pillVehicleName").textContent = v.model;
  document.getElementById("pillVehicleYear").textContent = `(${v.year})`;
  document.getElementById("pillVehicleSpecs").innerHTML = `
    <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-teal-300">Tank: ${v.tankLiters}L</span>
    <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-indigo-300">~${v.kmPerL} km/L</span>
  `;

  updateSummary();
}

function selectCustomVehicle(customName) {
  tripState.vehicleModel = customName;
  tripState.vehicleSpecs = null;

  vehicleSearchInput.value = customName;
  clearVehicleBtn.classList.remove("hidden");
  vehicleDropdown.classList.add("hidden");

  if (customName) {
    selectedVehiclePill.classList.remove("hidden");
    document.getElementById("pillVehicleName").textContent = customName;
    document.getElementById("pillVehicleYear").textContent = "(Custom)";
    document.getElementById("pillVehicleSpecs").innerHTML = `
      <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">AI Auto-Detects Tank & km/L</span>
    `;
  } else {
    selectedVehiclePill.classList.add("hidden");
  }

  updateSummary();
}

function clearVehicleSelection() {
  tripState.vehicleModel = "";
  tripState.vehicleSpecs = null;
  vehicleSearchInput.value = "";
  clearVehicleBtn.classList.add("hidden");
  selectedVehiclePill.classList.add("hidden");
  updateSummary();
}

vehicleSearchInput.addEventListener("focus", () => renderVehicleDropdown(vehicleSearchInput.value));
vehicleSearchInput.addEventListener("input", (e) => {
  const val = e.target.value;
  clearVehicleBtn.classList.toggle("hidden", val.length === 0);

  const exactMatch = SRI_LANKA_VEHICLES.find(
    (v) => v.type === tripState.transportMode && v.model.toLowerCase() === val.trim().toLowerCase()
  );

  if (exactMatch) {
    tripState.vehicleModel = exactMatch.model;
    tripState.vehicleSpecs = {
      isKnown: true,
      year: exactMatch.year,
      tankCapacityLiters: exactMatch.tankLiters,
      fuelEconomyKmPerL: exactMatch.kmPerL,
      fuelGrade: exactMatch.fuelGrade
    };
  } else {
    tripState.vehicleModel = val.trim();
    tripState.vehicleSpecs = null;
    if (val.trim()) {
      selectedVehiclePill.classList.remove("hidden");
      document.getElementById("pillVehicleName").textContent = val.trim();
      document.getElementById("pillVehicleYear").textContent = "(Manual Entry)";
      document.getElementById("pillVehicleSpecs").innerHTML = `
        <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">AI Auto-Detects Tank & km/L</span>
      `;
    } else {
      selectedVehiclePill.classList.add("hidden");
    }
  }

  renderVehicleDropdown(val);
  updateSummary();
});

vehicleSearchInput.addEventListener("blur", () => {
  setTimeout(() => vehicleDropdown.classList.add("hidden"), 150);
});

clearVehicleBtn.addEventListener("click", clearVehicleSelection);

transportCards.forEach((card) => {
  card.addEventListener("click", () => {
    const mode = card.dataset.mode;
    transportCards.forEach((c) => {
      c.className = "transport-card min-h-[64px] p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200";
    });
    card.className = "transport-card min-h-[64px] p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition bg-teal-950/80 border-teal-500 text-teal-300 shadow-sm";

    if (tripState.transportMode !== mode) {
      clearVehicleSelection();
    }
    tripState.transportMode = mode;

    if (mode === "Public Transport") {
      vehicleModelBox.style.display = "none";
    } else {
      vehicleModelBox.style.display = "block";
      vehicleSearchInput.placeholder = mode === "Motorbike"
        ? "Search e.g. Bajaj Platina 125, Pulsar N160, MT-15... or type manually"
        : "Search e.g. Wagon R, Aqua, Vitz, KDH Van... or type manually";
    }

    updateSummary();
  });
});

// ==========================================
// 3D Globe Markers, High-Accuracy Routing (Mapbox + OSRM) & Destination Bucket List
// ==========================================
const placeSearchInput = document.getElementById("placeSearchInput");
const searchPlaceBtn = document.getElementById("searchPlaceBtn");
const searchResultsEl = document.getElementById("searchResults");
const bucketListEl = document.getElementById("bucketList");
const emptyBucketMsg = document.getElementById("emptyBucketMsg");

function clearMapMarkersAndRoute() {
  activeMarkers.forEach((m) => m.remove());
  activeMarkers = [];
  currentRouteGeoJSON = null;

  if (map) {
    try {
      if (map.getLayer("trip-route-line")) map.removeLayer("trip-route-line");
      if (map.getLayer("trip-route-outline")) map.removeLayer("trip-route-outline");
      if (map.getSource("trip-route")) map.removeSource("trip-route");
    } catch (e) {
      // Ignore if style not ready
    }
  }
}

async function updateMapAndRoute() {
  clearMapMarkersAndRoute();

  if (map) {
    // 1. Add Start / Home Pin
    if (tripState.startLocation) {
      const s = tripState.startLocation;
      const startEl = document.createElement("div");
      startEl.innerHTML = `<div style="background:#4f46e5;color:#fff;border:2px solid #a5b4fc;border-radius:9999px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;box-shadow:0 4px 12px rgba(79,70,229,0.65);cursor:pointer;">🚦</div>`;
      const startMarker = new mapboxgl.Marker({ element: startEl })
        .setLngLat([s.lng, s.lat])
        .setPopup(new mapboxgl.Popup({ offset: 18 }).setHTML(`<b>${s.isHome ? "🏠 Home Start" : "🚦 Start"}: ${s.name}</b>`))
        .addTo(map);
      activeMarkers.push(startMarker);
    }

    // 2. Add Numbered Destination Stop Pins
    tripState.bucketList.forEach((place, idx) => {
      const stopEl = document.createElement("div");
      stopEl.innerHTML = `<div style="background:#0d9488;color:#fff;border:2px solid #5eead4;border-radius:9999px;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;box-shadow:0 4px 12px rgba(13,148,136,0.65);cursor:pointer;">${idx + 1}</div>`;
      const stopMarker = new mapboxgl.Marker({ element: stopEl })
        .setLngLat([place.lng, place.lat])
        .setPopup(new mapboxgl.Popup({ offset: 16 }).setHTML(`<b>Stop #${idx + 1}: ${place.name}</b>`))
        .addTo(map);
      activeMarkers.push(stopMarker);
    });
  }

  const allPoints = getAllRoutePoints();

  if (allPoints.length === 0) {
    tripState.totalDistanceKm = 0;
    tripState.totalDurationText = "";
    updateSummary();
    return;
  }

  if (allPoints.length === 1) {
    if (map) {
      map.flyTo({ center: [allPoints[0].lng, allPoints[0].lat], zoom: 11, duration: 1200 });
    }
    tripState.totalDistanceKm = 0;
    tripState.totalDurationText = "";
    updateSummary();
    return;
  }

  const waypoints = [...allPoints];
  if (tripState.roundTrip) {
    waypoints.push(allPoints[0]);
  }

  const coordString = waypoints.map((p) => `${p.lng},${p.lat}`).join(";");
  document.getElementById("routeStatus").textContent = "Calculating accurate road route...";

  let routeSolved = false;

  // 1. Try Mapbox Directions API first
  if (hasValidMapboxToken() && waypoints.length <= 25) {
    try {
      const mbDirUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordString}?geometries=geojson&overview=full&access_token=${MAPBOX_ACCESS_TOKEN.trim()}`;
      const res = await fetch(mbDirUrl);
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        tripState.totalDistanceKm = Number((route.distance / 1000).toFixed(1));
        tripState.totalDurationText = formatDurationSeconds(route.duration);
        currentRouteGeoJSON = { type: "Feature", geometry: route.geometry };
        renderRouteGeoJSONOnMap();

        if (map && route.geometry.coordinates.length > 0) {
          const bounds = new mapboxgl.LngLatBounds();
          route.geometry.coordinates.forEach((c) => bounds.extend([c[0], c[1]]));
          map.fitBounds(bounds, { padding: 45, maxZoom: 13 });
        }
        routeSolved = true;
      }
    } catch (err) {
      console.warn("Mapbox directions fallback to OSRM:", err);
    }
  }

  // 2. Fallback to OSRM Public Routing
  if (!routeSolved) {
    try {
      const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson`);
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        tripState.totalDistanceKm = Number((route.distance / 1000).toFixed(1));
        tripState.totalDurationText = formatDurationSeconds(route.duration);
        currentRouteGeoJSON = { type: "Feature", geometry: route.geometry };
        renderRouteGeoJSONOnMap();

        if (map && route.geometry.coordinates.length > 0) {
          const bounds = new mapboxgl.LngLatBounds();
          route.geometry.coordinates.forEach((c) => bounds.extend([c[0], c[1]]));
          map.fitBounds(bounds, { padding: 45, maxZoom: 13 });
        }
      }
    } catch (err) {
      console.error("Routing error:", err);
    }
  }

  updateSummary();
}

function renderBucketList() {
  bucketListEl.innerHTML = "";
  emptyBucketMsg.style.display = tripState.bucketList.length === 0 ? "block" : "none";

  tripState.bucketList.forEach((place, index) => {
    const pinUrl = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
    const li = document.createElement("li");
    li.className = "flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 px-3 sm:px-3.5 py-2.5 rounded-lg text-xs sm:text-sm";
    li.innerHTML = `
      <div class="flex items-center gap-2 min-w-0 flex-1">
        <span class="px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold shrink-0 bg-teal-950 text-teal-400 border border-teal-500/30">
          STOP #${index + 1}
        </span>
        <span class="text-slate-200 truncate">${place.name}</span>
      </div>
      <div class="flex items-center gap-2 sm:gap-2.5 shrink-0 ml-auto">
        <button type="button" data-action="up" ${index === 0 ? "disabled" : ""}
          title="Move Up" class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300 disabled:opacity-30 hover:border-slate-600">↑</button>
        <button type="button" data-action="down" ${index === tripState.bucketList.length - 1 ? "disabled" : ""}
          title="Move Down" class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300 disabled:opacity-30 hover:border-slate-600">↓</button>
        <a href="${pinUrl}" target="_blank" rel="noopener noreferrer" class="text-xs text-teal-400 hover:underline py-1">Map ↗</a>
        <button type="button" data-action="remove" class="text-xs text-slate-400 hover:text-rose-400 transition py-1">Remove</button>
      </div>
    `;

    li.querySelector('[data-action="up"]').addEventListener("click", () => movePlace(index, -1));
    li.querySelector('[data-action="down"]').addEventListener("click", () => movePlace(index, 1));
    li.querySelector('[data-action="remove"]').addEventListener("click", () => removePlace(index));

    bucketListEl.appendChild(li);
  });

  updateMapAndRoute();
  if (discoveredPlaces.length > 0) {
    renderDiscoveredPlaces();
  }
}

function isPlaceAlreadyInBucket(name) {
  const norm = name.trim().toLowerCase();
  return tripState.bucketList.some((p) => p.name.trim().toLowerCase() === norm);
}

window.addPlaceToState = function(name, lat, lng) {
  if (isPlaceAlreadyInBucket(name)) return;
  tripState.bucketList.push({ name, lat: Number(lat), lng: Number(lng) });
  searchResultsEl.classList.add("hidden");
  placeSearchInput.value = "";
  renderBucketList();
};

window.removePlace = function(index) {
  tripState.bucketList.splice(index, 1);
  renderBucketList();
};

window.movePlace = function(index, direction) {
  const newIndex = index + direction;
  if (newIndex < 0 || newIndex >= tripState.bucketList.length) return;
  const temp = tripState.bucketList[index];
  tripState.bucketList[index] = tripState.bucketList[newIndex];
  tripState.bucketList[newIndex] = temp;
  renderBucketList();
};

async function searchPlaces() {
  const query = placeSearchInput.value.trim();
  if (!query) return;

  searchResultsEl.classList.remove("hidden");
  searchResultsEl.innerHTML = `<div class="p-3 text-xs text-slate-400">Searching Sri Lanka map...</div>`;

  try {
    const results = await geocodeSriLankaPlaces(query);

    if (results.length === 0) {
      searchResultsEl.innerHTML = `<div class="p-3 text-xs text-slate-400">No exact match found. Try a nearby town or tap on the map!</div>`;
      return;
    }

    searchResultsEl.innerHTML = "";
    results.forEach(item => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "w-full text-left px-3.5 py-3 sm:py-2.5 text-xs hover:bg-slate-900 active:bg-slate-800 transition flex flex-col gap-0.5";
      btn.innerHTML = `
        <span class="font-medium text-white">${item.shortName}</span>
        <span class="text-[11px] text-slate-500 truncate">${item.fullName}</span>
      `;
      btn.onclick = () => addPlaceToState(item.shortName, item.lat, item.lng);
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

// Debounced live autocomplete while typing destination stops
let placeSearchTimer = null;
placeSearchInput.addEventListener("input", () => {
  clearTimeout(placeSearchTimer);
  const val = placeSearchInput.value.trim();
  if (val.length < 3) {
    searchResultsEl.classList.add("hidden");
    return;
  }
  placeSearchTimer = setTimeout(() => searchPlaces(), 400);
});

loadSavedHomeLocation();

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
// AI FEATURE 1: Area Places Explorer (Categorized + Zero Repeats)
// ==========================================
const discoverAiBtn = document.getElementById("discoverAiBtn");
const loadMorePlacesBtn = document.getElementById("loadMorePlacesBtn");
const aiCategoryTabsWrapper = document.getElementById("aiCategoryTabsWrapper");
const aiGemsContainer = document.getElementById("aiGemsContainer");
const aiCatTabBtns = document.querySelectorAll(".ai-cat-tab");

function normalizeCategory(rawCat) {
  const c = (rawCat || "").trim().toLowerCase();
  if (c.includes("natur")) return "Natural";
  if (c.includes("advent")) return "Adventure";
  if (c.includes("hist") || c.includes("cultur") || c.includes("templ")) return "History";
  if (c.includes("fun") || c.includes("food") || c.includes("park")) return "Fun";
  return "Natural";
}

function getCategoryBadgeStyle(cat) {
  switch (cat) {
    case "Natural":
      return { icon: "🌿", cls: "bg-emerald-950/90 text-emerald-300 border-emerald-500/30" };
    case "Adventure":
      return { icon: "🧗", cls: "bg-amber-950/90 text-amber-300 border-amber-500/30" };
    case "History":
      return { icon: "🏛️", cls: "bg-purple-950/90 text-purple-300 border-purple-500/30" };
    case "Fun":
      return { icon: "🎡", cls: "bg-pink-950/90 text-pink-300 border-pink-500/30" };
    default:
      return { icon: "📍", cls: "bg-indigo-950/90 text-indigo-300 border-indigo-500/30" };
  }
}

function updateCategoryTabCounts() {
  const counts = { All: discoveredPlaces.length, Natural: 0, Adventure: 0, History: 0, Fun: 0 };
  discoveredPlaces.forEach((p) => {
    const cat = normalizeCategory(p.category);
    if (counts[cat] !== undefined) counts[cat]++;
  });

  document.getElementById("countCatAll").textContent = counts.All;
  document.getElementById("countCatNatural").textContent = counts.Natural;
  document.getElementById("countCatAdventure").textContent = counts.Adventure;
  document.getElementById("countCatHistory").textContent = counts.History;
  document.getElementById("countCatFun").textContent = counts.Fun;
}

function renderDiscoveredPlaces() {
  updateCategoryTabCounts();
  aiCategoryTabsWrapper.classList.remove("hidden");
  aiGemsContainer.innerHTML = "";

  const filtered = activeAiCategory === "All"
    ? discoveredPlaces
    : discoveredPlaces.filter((p) => normalizeCategory(p.category) === activeAiCategory);

  document.getElementById("aiPlacesCountLabel").textContent =
    `Showing ${filtered.length} of ${discoveredPlaces.length} spots`;

  if (filtered.length === 0) {
    aiGemsContainer.innerHTML = `
      <div class="col-span-full bg-slate-950 border border-slate-800 rounded-lg p-4 text-center text-xs text-slate-400">
        No spots in <strong class="text-white">${activeAiCategory}</strong> yet. Tap <strong class="text-indigo-300">+ Load More New Spots</strong> below!
      </div>
    `;
    return;
  }

  filtered.forEach((place) => {
    const cat = normalizeCategory(place.category);
    const badge = getCategoryBadgeStyle(cat);
    const alreadyAdded = isPlaceAlreadyInBucket(place.name);
    const pinUrl = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;

    const card = document.createElement("div");
    card.className = `rounded-xl p-3 flex flex-col justify-between gap-2.5 border transition ${
      alreadyAdded
        ? "bg-teal-950/20 border-teal-500/40"
        : "bg-slate-950 border-slate-800 hover:border-indigo-500/40"
    }`;

    card.innerHTML = `
      <div>
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded border ${badge.cls}">
            <span>${badge.icon}</span><span>${cat}</span>
          </span>
          <a href="${pinUrl}" target="_blank" rel="noopener noreferrer"
            class="text-[11px] text-slate-400 hover:text-teal-300 transition">
            Map ↗
          </a>
        </div>
        <h4 class="text-xs sm:text-sm font-bold text-white mt-1">${place.name}</h4>
        <p class="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">${place.reason}</p>
      </div>

      <button type="button" ${alreadyAdded ? "disabled" : ""}
        class="add-spot-btn w-full min-h-[36px] text-center text-xs py-1.5 rounded-lg transition font-semibold ${
          alreadyAdded
            ? "bg-teal-950/80 text-teal-300 border border-teal-500/40 cursor-default"
            : "bg-indigo-950/80 hover:bg-indigo-900 active:bg-indigo-800 text-indigo-300 border border-indigo-500/40"
        }">
        ${alreadyAdded ? "✓ Added to Route" : "+ Add to Route"}
      </button>
    `;

    const addBtn = card.querySelector(".add-spot-btn");
    if (!alreadyAdded) {
      addBtn.addEventListener("click", () => addPlaceToState(place.name, place.lat, place.lng));
    }

    aiGemsContainer.appendChild(card);
  });
}

aiCatTabBtns.forEach((tab) => {
  tab.addEventListener("click", () => {
    activeAiCategory = tab.dataset.cat;
    aiCatTabBtns.forEach((t) => {
      t.className = "ai-cat-tab px-3 py-1.5 rounded-lg text-xs font-medium border transition shrink-0 bg-slate-950 border-slate-800 text-slate-400 hover:text-white";
    });
    tab.className = "ai-cat-tab px-3 py-1.5 rounded-lg text-xs font-semibold border transition shrink-0 bg-indigo-600 border-indigo-500 text-white";
    renderDiscoveredPlaces();
  });
});

async function fetchAreaPlaces(isLoadMore = false) {
  const dest = tripState.destination.trim() || (tripState.bucketList[0]?.name) || "";
  if (!dest) {
    alert("Please enter a Main Destination in Step 1 first (e.g. Hambantota, Ella, Jaffna)!");
    document.getElementById("destination").focus();
    return;
  }

  if (dest.toLowerCase() !== lastDiscoveredDestination.toLowerCase()) {
    discoveredPlaces = [];
    lastDiscoveredDestination = dest;
    activeAiCategory = "All";
    aiCatTabBtns.forEach((t) => {
      t.className = t.dataset.cat === "All"
        ? "ai-cat-tab px-3 py-1.5 rounded-lg text-xs font-semibold border transition shrink-0 bg-indigo-600 border-indigo-500 text-white"
        : "ai-cat-tab px-3 py-1.5 rounded-lg text-xs font-medium border transition shrink-0 bg-slate-950 border-slate-800 text-slate-400 hover:text-white";
    });
  }

  const excludedSet = new Set([
    ...discoveredPlaces.map((p) => p.name.trim()),
    ...tripState.bucketList.map((p) => p.name.trim())
  ]);
  const excludePlaces = Array.from(excludedSet);

  discoverAiBtn.disabled = true;
  loadMorePlacesBtn.disabled = true;
  discoverAiBtn.textContent = "🔍 Searching Area...";
  loadMorePlacesBtn.textContent = "⏳ Finding More...";

  try {
    const res = await fetch(`${API_BASE}/suggestions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destination: dest,
        startLocation: tripState.startLocation,
        excludePlaces,
        days: tripState.days,
        tripType: tripState.tripType,
        travelers: tripState.travelers,
        count: isLoadMore ? 8 : 12
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Server error");

    const incoming = Array.isArray(data.places) ? data.places : [];
    const existingLower = new Set(discoveredPlaces.map((p) => p.name.trim().toLowerCase()));

    let addedCount = 0;
    incoming.forEach((item) => {
      const key = (item.name || "").trim().toLowerCase();
      if (key && !existingLower.has(key)) {
        existingLower.add(key);
        discoveredPlaces.push({
          name: item.name.trim(),
          category: normalizeCategory(item.category),
          reason: item.reason,
          lat: Number(item.lat),
          lng: Number(item.lng)
        });
        addedCount++;
      }
    });

    if (addedCount === 0 && isLoadMore) {
      alert("All major spots around " + dest + " are already listed!");
    }

    renderDiscoveredPlaces();
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    discoverAiBtn.disabled = false;
    loadMorePlacesBtn.disabled = false;
    discoverAiBtn.textContent = "✨ Discover All Area Spots";
    loadMorePlacesBtn.textContent = "+ Load More New Spots";
  }
}

discoverAiBtn.addEventListener("click", () => fetchAreaPlaces(false));
loadMorePlacesBtn.addEventListener("click", () => fetchAreaPlaces(true));

// ==========================================
// Dedicated Section 3 AI Stay Suggestions (Bucket-List Matched + Zero Repeats)
// ==========================================
const findStaysAiBtn = document.getElementById("findStaysAiBtn");

findStaysAiBtn.addEventListener("click", async () => {
  const dest = tripState.destination.trim() || (tripState.bucketList[0]?.name) || "";
  if (!dest && tripState.bucketList.length === 0) {
    alert("Please enter a Main Destination or add Bucket List stops first!");
    return;
  }

  const currentSignature = `${dest.toLowerCase()}|${tripState.bucketList.map(p => p.name.toLowerCase()).sort().join(",")}`;
  const staysBox = document.getElementById("aiStaysContainer");
  if (currentSignature !== lastStayRouteSignature) {
    discoveredStays = [];
    staysBox.innerHTML = "";
    lastStayRouteSignature = currentSignature;
  }

  findStaysAiBtn.disabled = true;
  findStaysAiBtn.textContent = "🔍 Matching Stays to Stops...";

  try {
    const res = await fetch(`${API_BASE}/stays`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destination: dest,
        bucketList: tripState.bucketList,
        startLocation: tripState.startLocation,
        excludeStays: discoveredStays.map(s => s.name),
        days: tripState.days,
        nights: tripState.nights,
        tripType: tripState.tripType,
        travelers: tripState.travelers
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Server error");

    const incoming = Array.isArray(data.staySuggestions) ? data.staySuggestions : [];
    const existingNames = new Set(discoveredStays.map(s => s.name.trim().toLowerCase()));

    incoming.forEach(stay => {
      const key = (stay.name || "").trim().toLowerCase();
      if (!key || existingNames.has(key)) return;
      existingNames.add(key);
      discoveredStays.push(stay);

      const nights = Math.max(1, tripState.nights);
      const estTotal = Math.round(stay.estimatedPricePerNightLKR * nights);
      const mapQuery = (stay.lat && stay.lng)
        ? `${stay.lat},${stay.lng}`
        : encodeURIComponent(`${stay.name}, ${stay.area}, Sri Lanka`);
      const pinUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

      const card = document.createElement("div");
      card.className = "bg-slate-950 border border-indigo-500/25 hover:border-indigo-500/50 rounded-xl p-3 flex flex-col justify-between gap-2.5 transition";
      card.innerHTML = `
        <div>
          <div class="flex items-center justify-between gap-1.5">
            <span class="text-[10px] text-indigo-400 font-semibold truncate">${stay.area}</span>
            <a href="${pinUrl}" target="_blank" rel="noopener noreferrer" class="text-[11px] text-slate-400 hover:text-teal-300 shrink-0">Map ↗</a>
          </div>
          <h4 class="text-xs font-bold text-white mt-0.5">${stay.name}</h4>
          ${stay.nearStop ? `<div class="mt-1 inline-block text-[10px] px-2 py-0.5 rounded bg-teal-950/80 text-teal-300 border border-teal-500/30">📍 Near: ${stay.nearStop}</div>` : ""}
          <p class="text-[11px] text-emerald-400 font-medium mt-1">~LKR ${stay.estimatedPricePerNightLKR.toLocaleString()} / night</p>
          <p class="text-[11px] text-slate-400 mt-1 line-clamp-2">${stay.note}</p>
        </div>
        <button type="button"
          class="use-stay-btn w-full min-h-[36px] text-center text-xs bg-indigo-950 hover:bg-indigo-900 active:bg-indigo-800 text-indigo-300 border border-indigo-500/30 py-1.5 rounded-lg transition font-medium">
          Use Stay (~LKR ${estTotal.toLocaleString()})
        </button>
      `;

      card.querySelector(".use-stay-btn").addEventListener("click", () => {
        applySuggestedStay(stay.name, estTotal);
      });

      staysBox.appendChild(card);
    });
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    findStaysAiBtn.disabled = false;
    findStaysAiBtn.textContent = discoveredStays.length > 0 ? "+ More Stays for Route" : "🏨 Suggest Stays for Route";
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
  const allPoints = getAllRoutePoints();
  if (allPoints.length < 2) {
    alert("Please set a Starting Location (Home or Custom) and add at least 1 Destination Stop first!");
    return;
  }

  calcBtn.disabled = true;
  calcBtn.textContent = "✨ Calculating Exact Budget...";

  try {
    const res = await fetch(`${API_BASE}/budget`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...tripState,
        routePoints: allPoints
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Server error");

    document.getElementById("aiBudgetResult").classList.remove("hidden");

    const formattedTarget = `LKR ${data.recommendedTargetLKR.toLocaleString()}`;
    document.getElementById("resTarget").textContent = formattedTarget;
    document.getElementById("resSubtotal").textContent = `LKR ${data.subtotalLKR.toLocaleString()}`;
    document.getElementById("resPerPerson").textContent = `LKR ${data.perPersonLKR.toLocaleString()} / person`;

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
  const allPoints = getAllRoutePoints();
  if (allPoints.length < 2) {
    alert("Please set a Starting Location (Home or Custom) and add at least 1 Destination Stop first!");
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
        routePoints: allPoints,
        departureTimeFormatted: formatTime12Hour(tripState.departureTime),
        returnTimeFormatted: formatTime12Hour(tripState.returnTime)
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Server error");

    const waypoints = [...allPoints];
    if (tripState.roundTrip) {
      waypoints.push(allPoints[0]);
    }
    const dirCoords = waypoints.map(p => `${p.lat},${p.lng}`).join("/");
    openFullGoogleMapsLink.href = `https://www.google.com/maps/dir/${dirCoords}`;
    fullRouteBanner.classList.remove("hidden");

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