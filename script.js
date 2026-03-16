const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const weatherResult = document.getElementById("weatherResult");
const locationButton = document.getElementById("locationButton");

async function fetchWeatherByCoords(latitude, longitude, cityName = "Your Location", country = "") {
    weatherResult.innerHTML = '<div class="loader"></div>';

    try {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        const temperature = weatherData.current.temperature_2m;
        const windSpeed = weatherData.current.wind_speed_10m;
        const humidity = weatherData.current.relative_humidity_2m;
        const weatherCode = weatherData.current.weather_code;

        let condition = "Unknown";
        let weatherIcon = "🌤️";
        let backgroundClass = "cloudy-bg";

        if (weatherCode === 0) {
            condition = "Clear sky";
            weatherIcon = "☀️";
            backgroundClass = "sunny-bg";
        } else if ([1, 2, 3].includes(weatherCode)) {
            condition = "Partly cloudy";
            weatherIcon = "⛅";
            backgroundClass = "cloudy-bg";
        } else if ([45, 48].includes(weatherCode)) {
            condition = "Fog";
            weatherIcon = "🌫️";
            backgroundClass = "foggy-bg";
        } else if ([51, 53, 55, 56, 57].includes(weatherCode)) {
            condition = "Drizzle";
            weatherIcon = "🌦️";
            backgroundClass = "rainy-bg";
        } else if ([61, 63, 65, 66, 67].includes(weatherCode)) {
            condition = "Rain";
            weatherIcon = "🌧️";
            backgroundClass = "rainy-bg";
        } else if ([71, 73, 75, 77].includes(weatherCode)) {
            condition = "Snow";
            weatherIcon = "❄️";
            backgroundClass = "snowy-bg";
        } else if ([80, 81, 82].includes(weatherCode)) {
            condition = "Rain showers";
            weatherIcon = "🌦️";
            backgroundClass = "rainy-bg";
        } else if ([85, 86].includes(weatherCode)) {
            condition = "Snow showers";
            weatherIcon = "🌨️";
            backgroundClass = "snowy-bg";
        } else if ([95, 96, 99].includes(weatherCode)) {
            condition = "Thunderstorm";
            weatherIcon = "⛈️";
            backgroundClass = "stormy-bg";
        }

        const daily = weatherData.daily;
        let forecastHTML = "";

        for (let i = 0; i < 5; i++) {
            const date = new Date(daily.time[i]);
            const dayName = date.toLocaleDateString("en-US", { weekday: "short" });

            const maxTemp = daily.temperature_2m_max[i];
            const minTemp = daily.temperature_2m_min[i];
            const dailyCode = daily.weather_code[i];

            let dailyIcon = "🌤️";

            if (dailyCode === 0) {
                dailyIcon = "☀️";
            } else if ([1, 2, 3].includes(dailyCode)) {
                dailyIcon = "⛅";
            } else if ([45, 48].includes(dailyCode)) {
                dailyIcon = "🌫️";
            } else if ([51, 53, 55, 56, 57].includes(dailyCode)) {
                dailyIcon = "🌦️";
            } else if ([61, 63, 65, 66, 67].includes(dailyCode)) {
                dailyIcon = "🌧️";
            } else if ([71, 73, 75, 77].includes(dailyCode)) {
                dailyIcon = "❄️";
            } else if ([80, 81, 82].includes(dailyCode)) {
                dailyIcon = "🌦️";
            } else if ([85, 86].includes(dailyCode)) {
                dailyIcon = "🌨️";
            } else if ([95, 96, 99].includes(dailyCode)) {
                dailyIcon = "⛈️";
            }

            forecastHTML += `
                <div class="forecast-card">
                    <div class="forecast-day">${dayName}</div>
                    <div class="forecast-icon">${dailyIcon}</div>
                    <div class="forecast-temp">${maxTemp}° / ${minTemp}°</div>
                </div>
            `;
        }

        document.body.className = backgroundClass;
        document.title = `${temperature}°F - ${cityName}`;

        weatherResult.innerHTML = `
            <div class="weather-icon">${weatherIcon}</div>
            <h2>${cityName}${country ? `, ${country}` : ""}</h2>
            <p class="temperature">${temperature}°F</p>
            <p><span class="label">Wind Speed:</span> ${windSpeed} mph</p>
            <p><span class="label">Humidity:</span> ${humidity}%</p>
            <p><span class="label">Condition:</span> ${condition}</p>
            <p><span class="label">Last Updated:</span> ${new Date().toLocaleTimeString()}</p>

            <div class="forecast">
                <h3>5-Day Forecast</h3>
                <div class="forecast-grid">
                    ${forecastHTML}
                </div>
            </div>
        `;

        addWeatherAnimation(backgroundClass);
    } catch (error) {
        weatherResult.innerHTML = "<p>Something went wrong. Try again.</p>";
        console.error("Weather error:", error);
    }
}

async function getWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        weatherResult.innerHTML = "<p>Please enter a city name.</p>";
        return;
    }

    weatherResult.innerHTML = '<div class="loader"></div>';

    try {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            weatherResult.innerHTML = "<p>City not found. Please try again.</p>";
            return;
        }

        const location = geoData.results[0];

        await fetchWeatherByCoords(
            location.latitude,
            location.longitude,
            location.name,
            location.country
        );
    } catch (error) {
        weatherResult.innerHTML = "<p>Something went wrong. Try again.</p>";
        console.error("Weather error:", error);
    }
}

function addWeatherAnimation(backgroundClass) {
    const oldEffects = document.querySelector(".background-effects");
    if (oldEffects) {
        oldEffects.remove();
    }

    const oldSun = document.querySelector(".sun-glow");
    if (oldSun) {
        oldSun.remove();
    }

    const effects = document.createElement("div");
    effects.className = "background-effects";

    if (backgroundClass === "rainy-bg" || backgroundClass === "stormy-bg") {
        for (let i = 0; i < 80; i++) {
            const drop = document.createElement("div");
            drop.className = "raindrop";
            drop.style.left = `${Math.random() * 100}%`;
            drop.style.animationDuration = `${0.7 + Math.random() * 0.8}s`;
            drop.style.animationDelay = `${Math.random() * 2}s`;
            effects.appendChild(drop);
        }
        document.body.appendChild(effects);
    } else if (backgroundClass === "snowy-bg") {
        for (let i = 0; i < 40; i++) {
            const flake = document.createElement("div");
            flake.className = "snowflake";
            flake.textContent = "❄";
            flake.style.left = `${Math.random() * 100}%`;
            flake.style.animationDuration = `${3 + Math.random() * 4}s`;
            flake.style.animationDelay = `${Math.random() * 2}s`;
            effects.appendChild(flake);
        }
        document.body.appendChild(effects);
    } else if (backgroundClass === "sunny-bg") {
        const sun = document.createElement("div");
        sun.className = "sun-glow";
        document.body.appendChild(sun);
    }
}

searchButton.addEventListener("click", getWeather);

cityInput.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

locationButton.addEventListener("click", function () {
    if (!navigator.geolocation) {
        weatherResult.innerHTML = "<p>Geolocation is not supported by your browser.</p>";
        return;
    }

    weatherResult.innerHTML = '<div class="loader"></div>';

    navigator.geolocation.getCurrentPosition(
        async function (position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            await fetchWeatherByCoords(latitude, longitude);
        },
        function () {
            weatherResult.innerHTML = "<p>Unable to retrieve your location. Please allow location access and try again.</p>";
        }
    );
});