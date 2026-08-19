// ===== Elements =====
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const errorMsg = document.getElementById("errorMsg");
const loadingSpinner = document.getElementById("loadingSpinner");
const weatherCard = document.getElementById("weatherCard");

const cityName = document.getElementById("cityName");
const dateTime = document.getElementById("dateTime");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");
const weatherIcon = document.getElementById("weatherIcon");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const windUnit = document.getElementById("windUnit");
const feelsLike = document.getElementById("feelsLike");
const pressure = document.getElementById("pressure");
const conditionCode = document.getElementById("conditionCode");

const humidityBar = document.getElementById("humidityBar");
const windBar = document.getElementById("windBar");
const pressureBar = document.getElementById("pressureBar");

const forecastRow = document.getElementById("forecastRow");
const mapFrame = document.getElementById("mapFrame");
const mapCaption = document.getElementById("mapCaption");

const unitLabel = document.getElementById("unitLabel");
const unitOptions = document.querySelectorAll(".unit-option");

const navSearchInput = document.getElementById("navSearchInput");
const navMapsLink = document.getElementById("navMapsLink");
const cookieBanner = document.getElementById("cookieBanner");
const cookieAccept = document.getElementById("cookieAccept");
const cookieDecline = document.getElementById("cookieDecline");

// ===== State =====
let unit = "metric"; // "metric" (°C, km/h) or "imperial" (°F, mph)
let lastPlace = null; // remember last searched place so unit toggle re-fetches

// ===== Weather code -> description + icon =====
const weatherCodeMap = {
  0: { text: "Clear sky", icon: "bi-sun-fill" },
  1: { text: "Mainly clear", icon: "bi-brightness-high" },
  2: { text: "Partly cloudy", icon: "bi-cloud-sun-fill" },
  3: { text: "Overcast", icon: "bi-clouds-fill" },
  45: { text: "Fog", icon: "bi-cloud-fog2-fill" },
  48: { text: "Depositing rime fog", icon: "bi-cloud-fog2-fill" },
  51: { text: "Light drizzle", icon: "bi-cloud-drizzle-fill" },
  61: { text: "Slight rain", icon: "bi-cloud-rain-fill" },
  63: { text: "Moderate rain", icon: "bi-cloud-rain-heavy-fill" },
  65: { text: "Heavy rain", icon: "bi-cloud-rain-heavy-fill" },
  71: { text: "Slight snow", icon: "bi-cloud-snow-fill" },
  80: { text: "Rain showers", icon: "bi-cloud-rain-fill" },
  95: { text: "Thunderstorm", icon: "bi-cloud-lightning-rain-fill" },
};

function codeInfo(code) {
  return (
    weatherCodeMap[code] || { text: "Unknown", icon: "bi-question-circle" }
  );
}

// ===== API calls (Open-Meteo — no API key needed) =====
async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const response = await fetch(url);
  const data = await response.json();
  if (!data.results || !data.results.length) throw new Error("City not found");
  const place = data.results[0];
  return {
    latitude: place.latitude,
    longitude: place.longitude,
    name: place.name,
    country: place.country || "",
  };
}

async function getWeather(latitude, longitude) {
  const tempUnit = unit === "imperial" ? "fahrenheit" : "celsius";
  const windUnit = unit === "imperial" ? "mph" : "kmh";
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&temperature_unit=${tempUnit}&wind_speed_unit=${windUnit}&timezone=auto&forecast_days=4`;
  const response = await fetch(url);
  const data = await response.json();
  return data;
}

// ===== Display helpers =====
function displayCurrent(place, current) {
  const info = codeInfo(current.weather_code);
  const degSymbol = unit === "imperial" ? "°F" : "°C";

  cityName.textContent = place.country
    ? `${place.name}, ${place.country}`
    : place.name;
  dateTime.textContent = new Date().toLocaleString();

  temperature.textContent = Math.round(current.temperature_2m) + degSymbol;
  weatherIcon.className = "ws-weather-icon bi " + info.icon;
  weatherDescription.textContent = info.text;

  feelsLike.textContent = Math.round(current.apparent_temperature);
  humidity.textContent = Math.round(current.relative_humidity_2m);
  windSpeed.textContent = Math.round(current.wind_speed_10m);
  windUnit.textContent = unit === "imperial" ? "mph" : "km/h";
  pressure.textContent = Math.round(current.surface_pressure);
  conditionCode.textContent = current.weather_code;

  humidityBar.style.width = Math.min(100, current.relative_humidity_2m) + "%";
  windBar.style.width =
    Math.min(100, (current.wind_speed_10m / 60) * 100) + "%";
  pressureBar.style.width =
    Math.min(100, ((current.surface_pressure - 950) / (1050 - 950)) * 100) +
    "%";
}

function displayForecast(daily) {
  forecastRow.innerHTML = "";
  // index 0 is "today" — show the next 3 days
  for (let i = 1; i <= 3 && i < daily.time.length; i++) {
    const info = codeInfo(daily.weather_code[i]);
    const date = new Date(daily.time[i]);
    const label = date.toLocaleDateString(undefined, { weekday: "short" });

    const col = document.createElement("div");
    col.className = "ws-forecast-day";
    col.innerHTML = `
      <div class="day-label">${label}</div>
      <i class="bi ${info.icon}"></i>
      <div class="temps">
        <span class="max">${Math.round(daily.temperature_2m_max[i])}°</span>
        <span class="min">${Math.round(daily.temperature_2m_min[i])}°</span>
      </div>
    `;
    forecastRow.appendChild(col);
  }
}

function displayMap(place) {
  const { latitude, longitude } = place;
  const delta = 0.35;
  const bbox = `${longitude - delta}%2C${latitude - delta}%2C${longitude + delta}%2C${latitude + delta}`;
  mapFrame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude}%2C${longitude}`;
  mapCaption.textContent = `${place.name}${place.country ? ", " + place.country : ""} — ${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
}

// ===== Main search flow =====
async function searchWeather(city) {
  if (!city || !city.trim()) {
    errorMsg.textContent = "Please enter a city name.";
    errorMsg.classList.remove("d-none");
    return;
  }

  errorMsg.classList.add("d-none");
  weatherCard.classList.add("d-none");
  loadingSpinner.classList.remove("d-none");

  try {
    const place = await getCoordinates(city);
    const data = await getWeather(place.latitude, place.longitude);

    lastPlace = place;

    displayCurrent(place, data.current);
    displayForecast(data.daily);
    displayMap(place);

    weatherCard.classList.remove("d-none");
  } catch (error) {
    errorMsg.textContent = "City not found. Please try again.";
    errorMsg.classList.remove("d-none");
  } finally {
    loadingSpinner.classList.add("d-none");
  }
}

// ===== Events =====
searchBtn.addEventListener("click", () => {
  searchWeather(cityInput.value);
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchWeather(cityInput.value);
});

unitOptions.forEach((btn) => {
  btn.addEventListener("click", () => {
    unit = btn.dataset.unit;
    unitLabel.textContent = btn.dataset.label;
    if (lastPlace) {
      searchWeather(lastPlace.name);
    }
  });
});

// Nav pill search box — mirrors the hero search
navSearchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && navSearchInput.value.trim()) {
    cityInput.value = navSearchInput.value;
    searchWeather(navSearchInput.value);
    navSearchInput.value = "";
  }
});

// "Maps" nav link — scrolls to the map once results are shown
navMapsLink.addEventListener("click", (e) => {
  e.preventDefault();
  if (!weatherCard.classList.contains("d-none")) {
    weatherCard.scrollIntoView({ behavior: "smooth" });
  } else {
    document.querySelector(".ws-hero").scrollIntoView({ behavior: "smooth" });
    cityInput.focus();
  }
});
