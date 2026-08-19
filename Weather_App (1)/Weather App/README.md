# 🌤️ WeatherSphere — Weather Dashboard

**WeatherSphere** is a modern, responsive web application designed to deliver real-time global weather intelligence, interactive location maps, and multi-day forecasts. Built with raw front-end web technologies, it leverages the Open-Meteo API to fetch accurate meteorological data without requiring API keys.



## ✨ Features

* **Global Search:** Fetch live weather data for any city, state, or country worldwide.
* **Real-Time Weather Metrics:** View current temperature, "feels-like" temperature, humidity, wind speed, and atmospheric pressure[cite: 1, 3].
* **Unit Switching:** Toggle seamlessly between Metric (°C, km/h) and Imperial (°F, mph) systems with auto-refreshing data[cite: 1, 3].
* **3-Day Forecast:** Dynamic outlook displaying daily maximum and minimum temperatures alongside weather conditions[cite: 1, 3].
* **Interactive Map Integration:** Automatically embeds an OpenStreetMap centered on the searched location.
* **Visual Progress Indicators:** Dynamic progress bars representing humidity, wind speed intensity, and pressure levels[cite: 1, 3].
* **Fully Responsive Design:** Optimized layout for desktop, tablet, and mobile views built on Bootstrap 5[cite: 1, 4].



## 🛠️ Tech Stack

* **Front-End Framework:** Bootstrap 5.3.3
* **Icons:** Bootstrap Icons 1.11.3[cite: 1]
* **Typography:** Google Fonts (Poppins & Inter)[cite: 1]
* **Languages:** HTML5, CSS3, JavaScript (ES6+)[cite: 1, 3]
* **APIs Used:**
  * [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) — City & coordinate resolution[cite: 1, 3]
  * [Open-Meteo Forecast API](https://open-meteo.com/) — Meteorological and forecast data[cite: 1, 3]
  * [OpenStreetMap](https://www.openstreetmap.org/) — Embedded map views

---

## 📁 Project Structure


WeatherSphere/
│
├── index.html        # Main HTML layout and structural components
├── style.css         # Custom styling, variables, and responsive design
├── script.js        # Dynamic DOM manipulation and API logic
└── README.md         # Project documentation