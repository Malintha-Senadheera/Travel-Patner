import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../client")));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL_CHAIN = [
  "gemini-3.5-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.8-flash"
];

const SEARCH_MODEL_CHAIN = [
  "gemini-3.6-flash",
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite"
];

async function generateWithFallback(params, models = MODEL_CHAIN) {
  let lastError;
  for (const modelName of models) {
    try {
      return await ai.models.generateContent({
        model: modelName,
        ...params
      });
    } catch (error) {
      lastError = error;
      const isBusy = error.status === 503 || error.status === 429;
      if (isBusy) {
        console.log(`Model ${modelName} busy (${error.status}). Switching to next model...`);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

// ====================================================
// PUBLIC CLIENT MAP CONFIG (.env / Vercel MAPBOX_ACCESS_TOKEN)
// ====================================================
app.get(["/api/config", "/api/ai/config"], (req, res) => {
  res.json({
    mapboxToken: (process.env.MAPBOX_ACCESS_TOKEN || "").trim()
  });
});

// ====================================================
// LIVE SRI LANKA FUEL PRICE FETCHER (Google Search)
// ====================================================
let cachedFuelData = null;
let lastFuelFetchTime = 0;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

async function getLiveSriLankaFuelPrices() {
  const now = Date.now();
  if (cachedFuelData && now - lastFuelFetchTime < CACHE_TTL_MS) {
    return cachedFuelData;
  }

  try {
    const todayStr = new Date().toISOString().split("T")[0];
    const response = await generateWithFallback(
      {
        contents: `Search for the latest official CEYPETCO (Ceylon Petroleum Corporation) retail fuel prices per liter in Sri Lanka as of ${todayStr}. 
        Reply ONLY in this exact key-value format with numbers only (no Rs or text):
        P92=000, P95=000, AUTO_DIESEL=000, SUPER_DIESEL=000`,
        config: {
          tools: [{ googleSearch: {} }],
          temperature: 0
        }
      },
      SEARCH_MODEL_CHAIN
    );

    const text = response.text || "";
    const p92Match = text.match(/P92\s*=\s*(\d+(?:\.\d+)?)/i);
    const p95Match = text.match(/P95\s*=\s*(\d+(?:\.\d+)?)/i);
    const autoDieselMatch = text.match(/AUTO_DIESEL\s*=\s*(\d+(?:\.\d+)?)/i);
    const superDieselMatch = text.match(/SUPER_DIESEL\s*=\s*(\d+(?:\.\d+)?)/i);

    if (p92Match && autoDieselMatch) {
      cachedFuelData = {
        petrol92: Number(p92Match[1]),
        petrol95: p95Match ? Number(p95Match[1]) : 490,
        autoDiesel: Number(autoDieselMatch[1]),
        superDiesel: superDieselMatch ? Number(superDieselMatch[1]) : 543,
        source: "Live Google Search (CEYPETCO)",
        fetchedAt: todayStr
      };
      lastFuelFetchTime = now;
      return cachedFuelData;
    }
  } catch (err) {
    console.error("Live fuel search error, using latest fallback:", err.message);
  }

  return {
    petrol92: 394,
    petrol95: 490,
    autoDiesel: 397,
    superDiesel: 543,
    source: "CEYPETCO Standard Rate",
    fetchedAt: "Latest"
  };
}

app.get("/api/fuel-prices", async (req, res) => {
  const prices = await getLiveSriLankaFuelPrices();
  res.json(prices);
});

// ====================================================
// 1. Endpoint: AI Area Places Explorer (Google Search Grounded + Categorized + Zero Repeats)
// ====================================================
app.post("/api/ai/suggestions", async (req, res) => {
  try {
    const {
      destination,
      startLocation,
      excludePlaces = [],
      days = 3,
      tripType = "Couple",
      travelers = 2,
      count = 12
    } = req.body;

    const startName = startLocation ? startLocation.name : "Sri Lanka";
    const exclusionText = excludePlaces.length > 0
      ? `STRICT EXCLUSION LIST (Do NOT include ANY of these places or slight spelling variations of them): [${excludePlaces.join(", ")}]`
      : "No exclusions yet.";

    const prompt = `
      You are an expert Sri Lankan travel geography co-pilot.
      Use Google Search to verify real, popular, and hidden-gem tourist attractions, viewpoints, beaches, waterfalls, parks, temples, and fun activities in and around "${destination}", Sri Lanka (and worthwhile stops nearby on the route from "${startName}").

      Trip Context: ${days}-day ${tripType} trip (${travelers} people).
      Target Count: Return ${count} distinct, real travelable locations in Sri Lanka.
      ${exclusionText}

      Categorization Rules (assign EVERY location to the single best-fitting category):
      - "Natural": Beaches, waterfalls, national parks, lagoons, botanical gardens, scenic hills/viewpoints.
      - "Adventure": Wildlife safaris, hiking/trekking trails, boat/lagoon rides, surfing, off-road or thrilling rides.
      - "History": Ancient temples, stupas, archaeological ruins, colonial forts, museums, cultural landmarks.
      - "Fun": Bird/theme parks, local street food hubs, leisure waterfronts, sunset hangout spots, recreational activities.

      Requirements:
      - Provide accurate Sri Lankan latitude (lat: ~5.9 to 9.8) and longitude (lng: ~79.6 to 81.9) for each place.
      - Keep "reason" concise (1 short sentence explaining what makes it worth visiting for a ${tripType} trip).
      - Do NOT include hotels, villas, or accommodations—ONLY places to visit.
    `;

    const requestConfig = {
      temperature: 0.55,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          places: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                category: {
                  type: Type.STRING,
                  enum: ["Natural", "Adventure", "History", "Fun"]
                },
                reason: { type: Type.STRING },
                lat: { type: Type.NUMBER },
                lng: { type: Type.NUMBER }
              },
              required: ["name", "category", "reason", "lat", "lng"]
            }
          }
        },
        required: ["places"]
      }
    };

    let response;
    try {
      response = await generateWithFallback({ contents: prompt, config: requestConfig }, SEARCH_MODEL_CHAIN);
    } catch (toolErr) {
      console.warn("Search grounding fallback for suggestions:", toolErr.message);
      delete requestConfig.tools;
      response = await generateWithFallback({ contents: prompt, config: requestConfig }, MODEL_CHAIN);
    }

    const cleanJson = response.text.replace(/```json|```/gi, "").trim();
    res.json(JSON.parse(cleanJson));
  } catch (error) {
    console.error("AI Area Explorer Error:", error);
    res.status(500).json({ error: error.message || "Failed to discover area places." });
  }
});

// ====================================================
// 1B. Endpoint: Dedicated AI Area Stays Finder (Matched to Bucket List Stops)
// ====================================================
app.post("/api/ai/stays", async (req, res) => {
  try {
    const {
      destination,
      bucketList = [],
      startLocation,
      excludeStays = [],
      days = 3,
      nights = 2,
      tripType = "Couple",
      travelers = 2
    } = req.body;

    const bucketText = bucketList.length > 0
      ? bucketList.map((p, i) => `${i + 1}. ${p.name} (lat: ${p.lat}, lng: ${p.lng})`).join("\n")
      : `General area of ${destination}`;

    const exclusionText = excludeStays.length > 0
      ? `Do NOT repeat any of these already-suggested stays: [${excludeStays.join(", ")}]`
      : "";

    const prompt = `
      You are a Sri Lankan travel accommodation planner.
      Use Google Search to find 3 real, well-rated budget-to-midrange hotels, villas, cabanas, or guesthouses in Sri Lanka that are strategically located closest to the user's selected Bucket List stops below:

      Main Destination: ${destination || "Sri Lanka"}
      Starting Point: ${startLocation ? startLocation.name : "Not specified"}
      Selected Bucket List Stops:
      ${bucketText}

      Trip Details: ${days} Days / ${Math.max(1, nights)} Nights, ${tripType} trip (${travelers} travelers).
      ${exclusionText}

      Rules:
      - Pick stays that minimize backtracking between the selected Bucket List stops (for example, if stops are near Yala/Kataragama, suggest stays in Tissamaharama or Kataragama rather than far away).
      - Include realistic Sri Lankan LKR per-night room rates for ${travelers} people (${tripType}).
      - Set "nearStop" to the exact name of the closest Bucket List stop from the user's list above.
      - Provide approximate Sri Lankan coordinates (lat, lng) for the stay/town.
    `;

    const requestConfig = {
      temperature: 0.4,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          staySuggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                area: { type: Type.STRING },
                nearStop: { type: Type.STRING },
                estimatedPricePerNightLKR: { type: Type.NUMBER },
                note: { type: Type.STRING },
                lat: { type: Type.NUMBER },
                lng: { type: Type.NUMBER }
              },
              required: ["name", "area", "nearStop", "estimatedPricePerNightLKR", "note", "lat", "lng"]
            }
          }
        },
        required: ["staySuggestions"]
      }
    };

    let response;
    try {
      response = await generateWithFallback({ contents: prompt, config: requestConfig }, SEARCH_MODEL_CHAIN);
    } catch (toolErr) {
      console.warn("Search grounding fallback for stays:", toolErr.message);
      delete requestConfig.tools;
      response = await generateWithFallback({ contents: prompt, config: requestConfig }, MODEL_CHAIN);
    }

    const cleanJson = response.text.replace(/```json|```/gi, "").trim();
    res.json(JSON.parse(cleanJson));
  } catch (error) {
    console.error("AI Stays Error:", error);
    res.status(500).json({ error: error.message || "Failed to fetch stay suggestions." });
  }
});

// ====================================================
// 2. Endpoint: Deterministic AI Smart Budget & Live Fuel Calculator
// ====================================================
app.post("/api/ai/budget", async (req, res) => {
  try {
    const trip = req.body;
    const allPoints = trip.routePoints && trip.routePoints.length > 0
      ? trip.routePoints
      : [...(trip.startLocation ? [trip.startLocation] : []), ...(trip.bucketList || [])];

    const stopsList = allPoints.map((p) => p.name).join(" -> ");
    const destinationStopsOnly = (trip.bucketList || []).map((p) => p.name).join(", ") || stopsList;
    const isPrivateVehicle = trip.transportMode === "Motorbike" || trip.transportMode === "Car / Van";
    const knownSpecs = trip.vehicleSpecs && trip.vehicleSpecs.isKnown ? trip.vehicleSpecs : null;

    const liveFuel = isPrivateVehicle ? await getLiveSriLankaFuelPrices() : null;

    const prompt = `
      Provide exact, realistic Sri Lankan travel cost parameters for this trip. Be consistent and standard:
      - Starting Point: ${trip.startLocation ? trip.startLocation.name : allPoints[0]?.name || "Sri Lanka"}
      - Destination: ${trip.destination}
      - Trip Group Type: ${trip.tripType || "Couple"} (${trip.travelers} people)
      - Duration: ${trip.days} days
      - Transport Mode: ${trip.transportMode}
      - Vehicle Model: ${trip.vehicleModel || "Standard Motorbike"}
      - Total Route Distance: ${trip.totalDistanceKm} km
      - Full Route: ${stopsList}
      - Destination Stops for Activity Tickets: ${destinationStopsOnly}
      ${liveFuel ? `- Current Live CEYPETCO Fuel Prices in Sri Lanka (LKR/Liter): Petrol 92 Octane = ${liveFuel.petrol92}, Petrol 95 Octane = ${liveFuel.petrol95}, Auto Diesel = ${liveFuel.autoDiesel}, Super Diesel = ${liveFuel.superDiesel}` : ""}

      Instructions:
      1. Vehicle Specs (if Motorbike or Car/Van):
         - fuelEconomyKmPerL: standard real-world Sri Lankan km/L for "${trip.vehicleModel || trip.transportMode}". If Public Transport, set to 0.
         - tankCapacityLiters: factory fuel tank capacity in liters for "${trip.vehicleModel || trip.transportMode}". If Public Transport, set to 0.
         - fuelGrade: choose ONE from ["PETROL_92", "PETROL_95", "AUTO_DIESEL", "SUPER_DIESEL", "NONE"] appropriate for "${trip.vehicleModel || trip.transportMode}".
      2. publicTransportTotalLKR: ONLY if Transport Mode is "Public Transport", estimate total bus/train/tuk-tuk fares in LKR for ${trip.travelers} people across ${trip.totalDistanceKm} km. Otherwise set to 0.
      3. mainMealPerPersonPerDayLKR: realistic Sri Lankan local breakfast, lunch, and dinner cost per person per day (typically 1100 to 1400 LKR).
      4. snacksAndSupermarketPerPersonPerDayLKR: bottled water, cool drinks, tea/ice cream, and supermarket snacks per person per day (typically 400 to 550 LKR).
      5. ticketsTotalLKR: total local citizen entry fees/activities for ${trip.travelers} people across [${destinationStopsOnly}] (0 if free beaches/temples).
      6. miscAndPharmacyPerTripLKR: small essentials like pain balm, personal hygiene, or minor misc items for the trip (typically 600 to 1000 LKR).
      7. tips: 3 concise practical tips tailored for a ${trip.tripType || "Couple"} trip starting from ${trip.startLocation ? trip.startLocation.name : "start"} (mentioning fuel range/refuel stops if on a bike).
    `;

    const response = await generateWithFallback({
      contents: prompt,
      config: {
        temperature: 0,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fuelEconomyKmPerL: { type: Type.NUMBER },
            tankCapacityLiters: { type: Type.NUMBER },
            fuelGrade: { type: Type.STRING },
            publicTransportTotalLKR: { type: Type.NUMBER },
            mainMealPerPersonPerDayLKR: { type: Type.NUMBER },
            snacksAndSupermarketPerPersonPerDayLKR: { type: Type.NUMBER },
            ticketsTotalLKR: { type: Type.NUMBER },
            miscAndPharmacyPerTripLKR: { type: Type.NUMBER },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: [
            "fuelEconomyKmPerL",
            "tankCapacityLiters",
            "fuelGrade",
            "publicTransportTotalLKR",
            "mainMealPerPersonPerDayLKR",
            "snacksAndSupermarketPerPersonPerDayLKR",
            "ticketsTotalLKR",
            "miscAndPharmacyPerTripLKR",
            "tips"
          ]
        }
      }
    });

    const rates = JSON.parse(response.text);

    const effectiveKmPerL = knownSpecs ? knownSpecs.fuelEconomyKmPerL : rates.fuelEconomyKmPerL;
    const effectiveTankCap = knownSpecs ? knownSpecs.tankCapacityLiters : (rates.tankCapacityLiters > 0 ? rates.tankCapacityLiters : 11);
    const effectiveFuelGrade = knownSpecs ? knownSpecs.fuelGrade : rates.fuelGrade;

    let transportLKR = 0;
    let vehicleTelemetry = null;

    if (isPrivateVehicle && effectiveKmPerL > 0) {
      let livePricePerLiter = liveFuel.petrol92;
      let fuelLabel = "92 Octane Petrol";

      if (effectiveFuelGrade === "PETROL_95") {
        livePricePerLiter = liveFuel.petrol95;
        fuelLabel = "95 Octane Petrol";
      } else if (effectiveFuelGrade === "AUTO_DIESEL") {
        livePricePerLiter = liveFuel.autoDiesel;
        fuelLabel = "Auto Diesel";
      } else if (effectiveFuelGrade === "SUPER_DIESEL") {
        livePricePerLiter = liveFuel.superDiesel;
        fuelLabel = "Super Diesel";
      }

      const litersNeeded = Number((trip.totalDistanceKm / effectiveKmPerL).toFixed(2));
      const tanksNeeded = Number((litersNeeded / effectiveTankCap).toFixed(2));
      const maxRangePerTankKm = Math.round(effectiveKmPerL * effectiveTankCap);

      transportLKR = Math.round(litersNeeded * livePricePerLiter);

      vehicleTelemetry = {
        isPrivateVehicle: true,
        vehicleName: trip.vehicleModel || trip.transportMode,
        fuelEconomyKmPerL: effectiveKmPerL,
        tankCapacityLiters: effectiveTankCap,
        fuelType: `${fuelLabel} (Live)`,
        fuelPricePerLiterLKR: livePricePerLiter,
        litersNeeded,
        tanksNeeded,
        maxRangePerTankKm,
        refuelNeeded: tanksNeeded > 0.85
      };
    } else {
      transportLKR = Math.round(rates.publicTransportTotalLKR);
      vehicleTelemetry = {
        isPrivateVehicle: false,
        note: `Estimated Bus, Train & Local Transit fares for ${trip.travelers} travelers (${trip.totalDistanceKm} km route).`
      };
    }

    const accommodationLKR = Math.round(Number(trip.accommodation.priceLKR) || 0);
    const mainMealsLKR = Math.round(rates.mainMealPerPersonPerDayLKR * trip.travelers * trip.days);
    const snacksSupermarketLKR = Math.round(rates.snacksAndSupermarketPerPersonPerDayLKR * trip.travelers * trip.days);
    const ticketsAndActivitiesLKR = Math.round(rates.ticketsTotalLKR);
    const miscAndPharmacyLKR = Math.round(rates.miscAndPharmacyPerTripLKR);

    const subtotalLKR =
      transportLKR +
      accommodationLKR +
      mainMealsLKR +
      snacksSupermarketLKR +
      ticketsAndActivitiesLKR +
      miscAndPharmacyLKR;

    const emergencyBufferLKR = Math.round(subtotalLKR * 0.10);
    const recommendedTargetLKR = subtotalLKR + emergencyBufferLKR;
    const perPersonLKR = Math.round(recommendedTargetLKR / Math.max(1, trip.travelers));

    res.json({
      vehicleTelemetry,
      breakdown: {
        transportLKR,
        accommodationLKR,
        mainMealsLKR,
        snacksSupermarketLKR,
        ticketsAndActivitiesLKR,
        miscAndPharmacyLKR,
        emergencyBufferLKR
      },
      subtotalLKR,
      recommendedTargetLKR,
      perPersonLKR,
      tips: rates.tips
    });
  } catch (error) {
    console.error("AI Budget Error:", error);
    res.status(500).json({ error: error.message || "Failed to calculate AI budget." });
  }
});

// ====================================================
// 3. Endpoint: AI Day-by-Day Timeline
// ====================================================
app.post("/api/ai/timeline", async (req, res) => {
  try {
    const trip = req.body;
    const depTime = trip.departureTimeFormatted || trip.departureTime || "6:00 AM";
    const retTime = trip.returnTimeFormatted || trip.returnTime || "8:00 PM";

    const allPoints = trip.routePoints && trip.routePoints.length > 0
      ? trip.routePoints
      : [...(trip.startLocation ? [trip.startLocation] : []), ...(trip.bucketList || [])];

    const startPointName = allPoints[0]?.name || "Starting Location";

    const formattedStops = allPoints
      .map((p, i) => `${i === 0 ? "[START LOCATION]" : `[STOP ${i}]`} ${p.name} (lat: ${p.lat}, lng: ${p.lng})`)
      .join("\n");

    const prompt = `
      Create a practical, chronological Day-by-Day travel timeline in Sri Lanka for this user-planned trip:
      - Trip Name: ${trip.tripName || trip.destination}
      - Group Vibe & Size: ${trip.tripType || "Couple"} trip (${trip.travelers} people)
      - Duration: ${trip.days} Days / ${trip.nights} Nights
      - Starting Location: ${startPointName}
      - Start Date & Exact Departure Time: ${trip.startDate} at ${depTime}
      - End Date & Target Return Arrival Time: ${trip.endDate} by ${retTime}
      - Transport: ${trip.transportMode} (${trip.vehicleModel || "Standard"})
      - Round Trip (Return to Starting Location): ${trip.roundTrip ? "Yes" : "No"}
      - Accommodation: ${trip.accommodation.name || trip.accommodation.type} (${trip.accommodation.type})
      - User's Starting Location & Bucket List Stops (with exact coordinates):
      ${formattedStops}

      Strict Timing & Scheduling Rules:
      1. Day 1 MUST begin at the exact user-specified Departure Time (${depTime}) from "${startPointName}". Do NOT schedule any events earlier than ${depTime} on Day 1.
      2. Final Day (Day ${trip.days}) MUST conclude at or before the user's Target Return Time (${retTime}). If Round Trip is Yes, schedule the return arrival back at "${startPointName}" at ${retTime}.
      3. Include ALL bucket list stops in logical route order, preserving their exact lat and lng coordinates.
      4. Schedule realistic Sri Lankan travel durations, meal/fuel breaks, and check-in at "${trip.accommodation.name || "Accommodation"}" if nights > 0.
      5. Keep descriptions concise, practical, and suited for a ${trip.tripType || "Couple"} trip.
    `;

    const response = await generateWithFallback({
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            schedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayNumber: { type: Type.NUMBER },
                  dayTitle: { type: Type.STRING },
                  events: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        time: { type: Type.STRING },
                        placeName: { type: Type.STRING },
                        tag: {
                          type: Type.STRING,
                          description: "One of: Departure, Bucket List Stop, Stay & Check-in, Meal / Fuel Break, Return Home"
                        },
                        description: { type: Type.STRING },
                        lat: { type: Type.NUMBER },
                        lng: { type: Type.NUMBER }
                      },
                      required: ["time", "placeName", "tag", "description", "lat", "lng"]
                    }
                  }
                },
                required: ["dayNumber", "dayTitle", "events"]
              }
            }
          },
          required: ["schedule"]
        }
      }
    });

    res.json(JSON.parse(response.text));
  } catch (error) {
    console.error("AI Timeline Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate trip timeline." });
  }
});

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`LankaVoyage AI Server running on http://localhost:${PORT}`);
  });
}

export default app;