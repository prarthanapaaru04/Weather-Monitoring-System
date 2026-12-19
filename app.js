const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_API = "https://api.open-meteo.com/v1/forecast";
const RECENT_STORAGE_KEY = "wms_recent_cities_v1";

const state = {
  unit: "C",
  location: null,
  weatherData: null,
  recentCities: loadRecentCities(),
  debounceTimer: null,
};

const els = {
  searchForm: document.getElementById("searchForm"),
  cityInput: document.getElementById("cityInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  suggestionsList: document.getElementById("suggestionsList"),
  locateBtn: document.getElementById("locateBtn"),
  refreshBtn: document.getElementById("refreshBtn"),
  unitC: document.getElementById("unitC"),
  unitF: document.getElementById("unitF"),
  quickCities: document.getElementById("quickCities"),
  recentCitiesBar: document.getElementById("recentCitiesBar"),
  recentCities: document.getElementById("recentCities"),
  errorBanner: document.getElementById("errorBanner"),
  errorTitle: document.getElementById("errorTitle"),
  errorMessage: document.getElementById("errorMessage"),
  dismissErrorBtn: document.getElementById("dismissErrorBtn"),
  loadingOverlay: document.getElementById("loadingOverlay"),
  loadingText: document.getElementById("loadingText"),
  dashboard: document.getElementById("dashboard"),
  heroCard: document.getElementById("heroCard"),
  locationCountry: document.getElementById("locationCountry"),
  cityName: document.getElementById("cityName"),
  localTime: document.getElementById("localTime"),
  lastUpdated: document.getElementById("lastUpdated"),
  currentTemp: document.getElementById("currentTemp"),
  weatherCondition: document.getElementById("weatherCondition"),
  highLowTemp: document.getElementById("highLowTemp"),
  heroIcon: document.getElementById("heroIcon"),
  feelsLike: document.getElementById("feelsLike"),
  feelsLikeNote: document.getElementById("feelsLikeNote"),
  humidity: document.getElementById("humidity"),
  humidityNote: document.getElementById("humidityNote"),
  windSpeed: document.getElementById("windSpeed"),
  windDirection: document.getElementById("windDirection"),
  pressure: document.getElementById("pressure"),
  uvIndex: document.getElementById("uvIndex"),
  hourlyList: document.getElementById("hourlyList"),
  forecastGrid: document.getElementById("forecastGrid"),
};

// WMO Weather Code Mapping
function getWeatherMeta(code, isDay = 1) {
  const day = Boolean(isDay);
  const map = {
    0: { label: "Clear Sky", icon: day ? "clear-day" : "clear-night", theme: day ? "theme-clear" : "theme-night" },
    1: { label: "Mainly Clear", icon: day ? "partly-cloudy-day" : "partly-cloudy-night", theme: day ? "theme-clear" : "theme-night" },
    2: { label: "Partly Cloudy", icon: day ? "partly-cloudy-day" : "partly-cloudy-night", theme: day ? "theme-cloudy" : "theme-night" },
    3: { label: "Overcast", icon: "cloudy", theme: "theme-cloudy" },
    45: { label: "Foggy", icon: "fog", theme: "theme-cloudy" },
    48: { label: "Rime Fog", icon: "fog", theme: "theme-cloudy" },
    51: { label: "Light Drizzle", icon: "rain", theme: "theme-rain" },
    53: { label: "Moderate Drizzle", icon: "rain", theme: "theme-rain" },
    55: { label: "Dense Drizzle", icon: "rain", theme: "theme-rain" },
    56: { label: "Freezing Drizzle", icon: "rain", theme: "theme-rain" },
    57: { label: "Heavy Freezing Drizzle", icon: "rain", theme: "theme-rain" },
    61: { label: "Light Rain", icon: "rain", theme: "theme-rain" },
    63: { label: "Moderate Rain", icon: "rain", theme: "theme-rain" },
    65: { label: "Heavy Rain", icon: "rain", theme: "theme-rain" },
    66: { label: "Freezing Rain", icon: "rain", theme: "theme-rain" },
    67: { label: "Heavy Freezing Rain", icon: "rain", theme: "theme-rain" },
    71: { label: "Light Snow", icon: "snow", theme: "theme-snow" },
    73: { label: "Moderate Snow", icon: "snow", theme: "theme-snow" },
    75: { label: "Heavy Snow", icon: "snow", theme: "theme-snow" },
    77: { label: "Snow Grains", icon: "snow", theme: "theme-snow" },
    80: { label: "Light Showers", icon: "rain", theme: "theme-rain" },
    81: { label: "Moderate Showers", icon: "rain", theme: "theme-rain" },
    82: { label: "Violent Showers", icon: "rain", theme: "theme-rain" },
    85: { label: "Light Snow Showers", icon: "snow", theme: "theme-snow" },
    86: { label: "Heavy Snow Showers", icon: "snow", theme: "theme-snow" },
    95: { label: "Thunderstorm", icon: "storm", theme: "theme-storm" },
    96: { label: "Thunderstorm & Hail", icon: "storm", theme: "theme-storm" },
    99: { label: "Severe Thunderstorm", icon: "storm", theme: "theme-storm" },
  };
  return map[code] || { label: "Unknown", icon: "cloudy", theme: "theme-cloudy" };
}

function getWeatherIconSvg(type) {
  const icons = {
    "clear-day": `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="14" fill="url(#sunGrad)" />
        <g stroke="#FBBF24" stroke-width="3.2" stroke-linecap="round">
          <line x1="32" y1="6" x2="32" y2="12" />
          <line x1="32" y1="52" x2="32" y2="58" />
          <line x1="6" y1="32" x2="12" y2="32" />
          <line x1="52" y1="32" x2="58" y2="32" />
          <line x1="13.6" y1="13.6" x2="17.9" y2="17.9" />
          <line x1="46.1" y1="46.1" x2="50.4" y2="50.4" />
          <line x1="50.4" y1="13.6" x2="46.1" y2="17.9" />
          <line x1="17.9" y1="46.1" x2="13.6" y2="50.4" />
        </g>
        <defs>
          <linearGradient id="sunGrad" x1="18" y1="18" x2="46" y2="46" gradientUnits="userSpaceOnUse">
            <stop stop-color="#FEF08A" />
            <stop offset="1" stop-color="#F59E0B" />
          </linearGradient>
        </defs>
      </svg>`,
    "clear-night": `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M44.5 39.8A16.5 16.5 0 0 1 24.2 19.5a16.5 16.5 0 1 0 20.3 20.3Z" fill="url(#moonGrad)" />
        <circle cx="46" cy="18" r="2" fill="#FEF08A" />
        <circle cx="51" cy="27" r="1.4" fill="#FEF08A" />
        <defs>
          <linearGradient id="moonGrad" x1="16" y1="18" x2="44" y2="48" gradientUnits="userSpaceOnUse">
            <stop stop-color="#FEF9C3" />
            <stop offset="1" stop-color="#FACC15" />
          </linearGradient>
        </defs>
      </svg>`,
    "partly-cloudy-day": `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="10" fill="#FBBF24" />
        <g stroke="#FBBF24" stroke-width="2.5" stroke-linecap="round">
          <line x1="24" y1="7" x2="24" y2="11" />
          <line x1="7" y1="24" x2="11" y2="24" />
          <line x1="12" y1="12" x2="15" y2="15" />
          <line x1="36" y1="12" x2="33" y2="15" />
        </g>
        <path d="M21 48h25a9 9 0 0 0 1.4-17.88A12.5 12.5 0 0 0 23.1 33.4 7.5 7.5 0 0 0 21 48Z" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />
      </svg>`,
    "partly-cloudy-night": `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M31 27a10 10 0 0 1-11.5-11.5A10 10 0 1 0 31 27Z" fill="#FDE047" />
        <path d="M21 48h25a9 9 0 0 0 1.4-17.88A12.5 12.5 0 0 0 23.1 33.4 7.5 7.5 0 0 0 21 48Z" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5" />
      </svg>`,
    cloudy: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 46h28a10 10 0 0 0 1.6-19.86A14 14 0 0 0 20.4 29.8 8.5 8.5 0 0 0 18 46Z" fill="#E2E8F0" />
        <path d="M15 48h26a8.5 8.5 0 0 0 1.3-16.9A12 12 0 0 0 19 34.2 7.2 7.2 0 0 0 15 48Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5" />
      </svg>`,
    fog: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 34h31a8 8 0 0 0 1.2-15.9A11.5 11.5 0 0 0 22.1 21 7 7 0 0 0 16 34Z" fill="#E2E8F0" />
        <g stroke="#94A3B8" stroke-width="3.2" stroke-linecap="round">
          <line x1="12" y1="41" x2="52" y2="41" />
          <line x1="16" y1="48" x2="48" y2="48" />
          <line x1="22" y1="55" x2="42" y2="55" />
        </g>
      </svg>`,
    rain: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 38h30a9 9 0 0 0 1.4-17.88A12.5 12.5 0 0 0 23.1 23.4 7.5 7.5 0 0 0 16 38Z" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1.5" />
        <g stroke="#3B82F6" stroke-width="3.2" stroke-linecap="round">
          <line x1="22" y1="44" x2="19" y2="53" />
          <line x1="32" y1="44" x2="29" y2="55" />
          <line x1="42" y1="44" x2="39" y2="53" />
        </g>
      </svg>`,
    snow: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 38h30a9 9 0 0 0 1.4-17.88A12.5 12.5 0 0 0 23.1 23.4 7.5 7.5 0 0 0 16 38Z" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5" />
        <g fill="#7DD3FC">
          <circle cx="21" cy="47" r="3" />
          <circle cx="32" cy="51" r="3" />
          <circle cx="43" cy="47" r="3" />
        </g>
      </svg>`,
    storm: `
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 36h30a9 9 0 0 0 1.4-17.88A12.5 12.5 0 0 0 23.1 21.4 7.5 7.5 0 0 0 16 36Z" fill="#CBD5E1" />
        <polygon points="34,38 25,49 32,49 28,59 41,45 33,45" fill="#FACC15" />
      </svg>`,
  };
  return icons[type] || icons.cloudy;
}

// Formatting Helpers
function formatTemp(celsius) {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return "--°";
  const val = state.unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(val)}°`;
}

function formatWind(kmh) {
  if (kmh === null || kmh === undefined || Number.isNaN(kmh)) return "--";
  if (state.unit === "F") {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

function getWindCompass(deg) {
  if (deg === null || deg === undefined) return "--";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return `${dirs[Math.round(deg / 45) % 8]} (${Math.round(deg)}°)`;
}

function getHumidityLabel(h) {
  if (h < 30) return "Dry air";
  if (h <= 60) return "Comfortable";
  if (h <= 80) return "Humid";
  return "Very humid";
}

function getUvLabel(uv) {
  if (uv === null || uv === undefined) return "Max UV Index: --";
  let level = "Low";
  if (uv >= 11) level = "Extreme";
  else if (uv >= 8) level = "Very High";
  else if (uv >= 6) level = "High";
  else if (uv >= 3) level = "Moderate";
  return `Max UV Index: ${uv.toFixed(1)} (${level})`;
}

// Recent Cities Persistence
function loadRecentCities() {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecentCity(loc) {
  const filtered = state.recentCities.filter(
    (c) => !(c.name.toLowerCase() === loc.name.toLowerCase() && c.country === loc.country)
  );
  state.recentCities = [
    { name: loc.name, admin1: loc.admin1 || "", country: loc.country || "", latitude: loc.latitude, longitude: loc.longitude },
    ...filtered,
  ].slice(0, 5);
  try {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(state.recentCities));
  } catch {
    // Ignore storage quota errors
  }
  renderRecentCities();
}

function renderRecentCities() {
  if (!state.recentCities.length) {
    els.recentCitiesBar.classList.add("hidden");
    return;
  }
  els.recentCitiesBar.classList.remove("hidden");
  els.recentCities.innerHTML = "";
  state.recentCities.forEach((city) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "city-chip";
    btn.textContent = city.country ? `${city.name}, ${city.country}` : city.name;
    btn.addEventListener("click", () => loadWeatherForLocation(city));
    els.recentCities.appendChild(btn);
  });
}

// UI State Helpers
function showError(title, message) {
  els.errorTitle.textContent = title;
  els.errorMessage.textContent = message;
  els.errorBanner.classList.remove("hidden");
}

function hideError() {
  els.errorBanner.classList.add("hidden");
}

function setLoading(isLoading, message = "Fetching real-time weather data...") {
  if (isLoading) {
    els.loadingText.textContent = message;
    els.loadingOverlay.classList.remove("hidden");
    els.dashboard.classList.add("is-loading");
    els.refreshBtn.querySelector(".icon-svg").classList.add("spinning");
  } else {
    els.loadingOverlay.classList.add("hidden");
    els.dashboard.classList.remove("is-loading");
    els.refreshBtn.querySelector(".icon-svg").classList.remove("spinning");
  }
}

function hideSuggestions() {
  els.suggestionsList.classList.add("hidden");
  els.suggestionsList.innerHTML = "";
}

// API Calls
async function geocodeCity(query, count = 5) {
  const url = `${GEOCODING_API}?name=${encodeURIComponent(query)}&count=${count}&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Geocoding request failed (${res.status})`);
  }
  const data = await res.json();
  return data.results || [];
}

async function fetchForecast(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m",
    hourly: "temperature_2m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max",
    timezone: "auto",
    forecast_days: "5",
  });
  const res = await fetch(`${FORECAST_API}?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Weather API request failed (${res.status})`);
  }
  return res.json();
}

async function loadWeatherByCityName(cityName) {
  const trimmed = cityName.trim();
  if (!trimmed) {
    showError("City name required", "Please enter a city name in the search bar.");
    return;
  }

  hideError();
  hideSuggestions();
  setLoading(true, `Searching for "${trimmed}"...`);

  try {
    const results = await geocodeCity(trimmed, 1);
    if (!results.length) {
      setLoading(false);
      showError(
        "City not found",
        `We couldn't find any location matching "${trimmed}". Please check the spelling and try another city.`
      );
      return;
    }

    const loc = results[0];
    await loadWeatherForLocation(loc, false);
  } catch (err) {
    setLoading(false);
    showError(
      "Network or API error",
      "Unable to fetch weather data right now. Please check your internet connection and try again."
    );
    console.error(err);
  }
}

async function loadWeatherForLocation(loc, manageLoader = true) {
  hideError();
  hideSuggestions();
  if (manageLoader) {
    setLoading(true, `Fetching live weather for ${loc.name}...`);
  } else {
    els.loadingText.textContent = `Fetching live weather for ${loc.name}...`;
  }

  try {
    const data = await fetchForecast(loc.latitude, loc.longitude);
    state.location = loc;
    state.weatherData = data;
    saveRecentCity(loc);
    updateQuickChipHighlight(loc.name);
    renderDashboard();
  } catch (err) {
    showError(
      "Unable to load forecast",
      "There was a problem retrieving the forecast from Open-Meteo. Please try again."
    );
    console.error(err);
  } finally {
    setLoading(false);
  }
}

function updateQuickChipHighlight(activeName) {
  const chips = els.quickCities.querySelectorAll(".city-chip");
  chips.forEach((chip) => {
    const matches = chip.dataset.city.toLowerCase() === activeName.toLowerCase();
    chip.classList.toggle("active", matches);
  });
}

// Rendering
function renderDashboard() {
  const { location, weatherData } = state;
  if (!location || !weatherData) return;

  const cur = weatherData.current;
  const daily = weatherData.daily;
  const meta = getWeatherMeta(cur.weather_code, cur.is_day);

  // Hero theme
  els.heroCard.className = `hero-card ${meta.theme}`;

  // Location & Date
  const regionParts = [location.admin1, location.country].filter(Boolean);
  els.locationCountry.textContent = regionParts.length ? regionParts.join(", ") : "Live Coordinates";
  els.cityName.textContent = location.name;

  try {
    const nowInZone = new Intl.DateTimeFormat("en-US", {
      timeZone: weatherData.timezone || "UTC",
      weekday: "long",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
    els.localTime.textContent = `${nowInZone} (${weatherData.timezone_abbreviation || "Local"})`;
  } catch {
    els.localTime.textContent = new Date().toLocaleString();
  }

  const updatedTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  els.lastUpdated.textContent = `Updated ${updatedTime}`;

  // Hero Temp & Condition
  els.currentTemp.textContent = formatTemp(cur.temperature_2m);
  els.weatherCondition.textContent = meta.label;
  els.highLowTemp.textContent = `H: ${formatTemp(daily.temperature_2m_max[0])} • L: ${formatTemp(daily.temperature_2m_min[0])}`;
  els.heroIcon.innerHTML = getWeatherIconSvg(meta.icon);

  // Metrics Cards
  els.feelsLike.textContent = formatTemp(cur.apparent_temperature);
  const diff = Math.round(cur.apparent_temperature - cur.temperature_2m);
  els.feelsLikeNote.textContent =
    diff === 0 ? "Matches actual temp" : diff > 0 ? "Feels warmer than actual" : "Feels cooler than actual";

  els.humidity.textContent = `${Math.round(cur.relative_humidity_2m)}%`;
  els.humidityNote.textContent = getHumidityLabel(cur.relative_humidity_2m);

  els.windSpeed.textContent = formatWind(cur.wind_speed_10m);
  els.windDirection.textContent = `Direction: ${getWindCompass(cur.wind_direction_10m)}`;

  els.pressure.textContent = `${Math.round(cur.surface_pressure)} hPa`;
  els.uvIndex.textContent = getUvLabel(daily.uv_index_max?.[0]);

  renderHourly(weatherData.hourly, cur.time);
  renderFiveDayForecast(daily);
}

function renderHourly(hourly, currentIso) {
  els.hourlyList.innerHTML = "";
  if (!hourly || !hourly.time) return;

  const currentHourPrefix = currentIso ? currentIso.slice(0, 13) : "";
  let startIdx = hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
  if (startIdx === -1) startIdx = 0;

  const sliceEnd = Math.min(startIdx + 12, hourly.time.length);
  for (let i = startIdx; i < sliceEnd; i++) {
    const timeStr = hourly.time[i];
    const hourLabel = i === startIdx ? "Now" : timeStr.slice(11, 16);
    const meta = getWeatherMeta(hourly.weather_code[i], hourly.is_day[i]);

    const card = document.createElement("div");
    card.className = "hour-item";
    card.innerHTML = `
      <span class="hour-time">${hourLabel}</span>
      <div class="hour-icon">${getWeatherIconSvg(meta.icon)}</div>
      <span class="hour-temp">${formatTemp(hourly.temperature_2m[i])}</span>
    `;
    els.hourlyList.appendChild(card);
  }
}

function renderFiveDayForecast(daily) {
  els.forecastGrid.innerHTML = "";
  if (!daily || !daily.time) return;

  const daysCount = Math.min(5, daily.time.length);
  for (let i = 0; i < daysCount; i++) {
    const dateObj = new Date(`${daily.time[i]}T12:00:00`);
    const dayName = i === 0 ? "Today" : dateObj.toLocaleDateString("en-US", { weekday: "short" });
    const dateLabel = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const meta = getWeatherMeta(daily.weather_code[i], 1);
    const rainProb = daily.precipitation_probability_max?.[i] ?? 0;

    const card = document.createElement("article");
    card.className = "forecast-card";
    card.innerHTML = `
      <div>
        <div class="forecast-day">${dayName}</div>
        <div class="forecast-date">${dateLabel}</div>
      </div>
      <div class="forecast-icon" aria-hidden="true">${getWeatherIconSvg(meta.icon)}</div>
      <div class="forecast-cond">${meta.label}</div>
      <div class="forecast-rain" title="Precipitation probability">💧 ${rainProb}%</div>
      <div class="forecast-temps">
        <span class="temp-low">${formatTemp(daily.temperature_2m_min[i])}</span>
        <div class="temp-bar" aria-hidden="true"></div>
        <span class="temp-high">${formatTemp(daily.temperature_2m_max[i])}</span>
      </div>
    `;
    els.forecastGrid.appendChild(card);
  }
}

// Event Listeners
els.searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  loadWeatherByCityName(els.cityInput.value);
});

els.cityInput.addEventListener("input", () => {
  const val = els.cityInput.value.trim();
  els.clearSearchBtn.classList.toggle("hidden", !val);

  clearTimeout(state.debounceTimer);
  if (val.length < 2) {
    hideSuggestions();
    return;
  }

  state.debounceTimer = setTimeout(async () => {
    try {
      const results = await geocodeCity(val, 5);
      if (!results.length || els.cityInput.value.trim() !== val) {
        hideSuggestions();
        return;
      }
      els.suggestionsList.innerHTML = "";
      results.forEach((loc) => {
        const li = document.createElement("li");
        li.className = "suggestion-item";
        li.setAttribute("role", "option");
        const metaText = [loc.admin1, loc.country].filter(Boolean).join(", ");
        li.innerHTML = `
          <span class="suggestion-main">${loc.name}</span>
          <span class="suggestion-meta">${metaText}</span>
        `;
        li.addEventListener("click", () => {
          els.cityInput.value = loc.name;
          els.clearSearchBtn.classList.remove("hidden");
          loadWeatherForLocation(loc);
        });
        els.suggestionsList.appendChild(li);
      });
      els.suggestionsList.classList.remove("hidden");
    } catch {
      hideSuggestions();
    }
  }, 280);
});

els.clearSearchBtn.addEventListener("click", () => {
  els.cityInput.value = "";
  els.clearSearchBtn.classList.add("hidden");
  hideSuggestions();
  els.cityInput.focus();
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-input-wrap")) {
    hideSuggestions();
  }
});

els.quickCities.addEventListener("click", (e) => {
  const btn = e.target.closest(".city-chip");
  if (!btn) return;
  const city = btn.dataset.city;
  els.cityInput.value = city;
  els.clearSearchBtn.classList.remove("hidden");
  loadWeatherByCityName(city);
});

els.unitC.addEventListener("click", () => {
  if (state.unit === "C") return;
  state.unit = "C";
  els.unitC.classList.add("active");
  els.unitC.setAttribute("aria-pressed", "true");
  els.unitF.classList.remove("active");
  els.unitF.setAttribute("aria-pressed", "false");
  renderDashboard();
});

els.unitF.addEventListener("click", () => {
  if (state.unit === "F") return;
  state.unit = "F";
  els.unitF.classList.add("active");
  els.unitF.setAttribute("aria-pressed", "true");
  els.unitC.classList.remove("active");
  els.unitC.setAttribute("aria-pressed", "false");
  renderDashboard();
});

els.refreshBtn.addEventListener("click", () => {
  if (state.location) {
    loadWeatherForLocation(state.location);
  } else {
    loadWeatherByCityName("London");
  }
});

els.dismissErrorBtn.addEventListener("click", hideError);

els.locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showError("Geolocation unsupported", "Your browser does not support location detection. Please search for a city manually.");
    return;
  }

  hideError();
  setLoading(true, "Detecting your current location...");

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      let loc = {
        name: "Your Location",
        admin1: "",
        country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
        latitude,
        longitude,
      };
      try {
        const revRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
        );
        if (revRes.ok) {
          const revData = await revRes.json();
          const addr = revData.address || {};
          loc.name = addr.city || addr.town || addr.village || addr.county || "Your Location";
          loc.admin1 = addr.state || "";
          loc.country = addr.country || "";
        }
      } catch {
        // Fallback to coordinate label if reverse geocoding is unavailable
      }
      loadWeatherForLocation(loc, false);
    },
    (err) => {
      setLoading(false);
      const msg =
        err.code === err.PERMISSION_DENIED
          ? "Location access was denied. Please allow location access or search for a city manually."
          : "Unable to determine your location. Please search for a city manually.";
      showError("Location unavailable", msg);
    },
    { timeout: 10000 }
  );
});

// Initialize Dashboard
renderRecentCities();
loadWeatherByCityName("London");
