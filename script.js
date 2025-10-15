const API_KEY = 'b2e4dc71611143e5b22164202251410';
const BASE_URL = 'https://api.weatherapi.com/v1/current.json';

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const errorMessage = document.getElementById('error-message');
const loading = document.getElementById('loading');
const weatherInfo = document.getElementById('weather-info');

const cityName = document.getElementById('city-name');
const dateElement = document.getElementById('date');
const temperature = document.getElementById('temperature');
const weatherDescription = document.getElementById('weather-description');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');
const feelsLike = document.getElementById('feels-like');
const pressure = document.getElementById('pressure');
const weatherIcon = document.getElementById('weather-icon');
const timeInfo = document.getElementById('time-info');

function setCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateElement.textContent = now.toLocaleDateString('en-US', options);
}

function setBackgroundByTime() {
    const hour = new Date().getHours();
    const body = document.body;

    if (hour >= 5 && hour < 12) {
        body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
    else if (hour >= 12 && hour < 17) {
        body.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
    }
    else if (hour >= 17 && hour < 20) {
        body.style.background = 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
    }
    else {
        body.style.background = 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)';
    }
}

async function getWeatherData(city) {
    try {
        loading.style.display = 'block';
        weatherInfo.style.display = 'none';
        errorMessage.style.display = 'none';

        const response = await fetch(`${BASE_URL}?key=${API_KEY}&q=${city}&aqi=no`);

        if (!response.ok) {
            throw new Error('City not found or API error');
        }

        const data = await response.json();
        displayWeatherData(data);

    } catch (error) {
        showError(error.message);
    } finally {
        loading.style.display = 'none';
    }
}

function displayWeatherData(data) {
    const location = data.location;
    const current = data.current;

    cityName.textContent = `${location.name}, ${location.country}`;
    temperature.textContent = `${Math.round(current.temp_c)}°C`;
    weatherDescription.textContent = current.condition.text;
    humidity.textContent = `${current.humidity}%`;
    windSpeed.textContent = `${current.wind_kph} km/h`;
    feelsLike.textContent = `${Math.round(current.feelslike_c)}°C`;
    pressure.textContent = `${current.pressure_mb} hPa`;

    const localTime = new Date(location.localtime);
    timeInfo.textContent = `Local Time: ${localTime.toLocaleTimeString()}`;

    updateWeatherIcon(current.condition.text, current.is_day);

    updateBackgroundByDayNight(current.is_day);

    weatherInfo.style.display = 'block';
}

function updateWeatherIcon(condition, isDay) {
    const conditionLower = condition.toLowerCase();
    let iconSvg = '';

    const baseColor = isDay ? '#FFD700' : '#F39C12';
    const cloudColor = isDay ? '#BDC3C7' : '#7F8C8D';
    const rainColor = isDay ? '#3498DB' : '#2980B9';

    if (conditionLower.includes('sunny') || conditionLower.includes('clear')) {
        iconSvg = `
                    <svg width="140" height="140" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="20" fill="${baseColor}"/>
                        ${isDay ? `
                            <g fill="${baseColor}" opacity="0.3">
                                <circle cx="10" cy="15" r="3"/>
                                <circle cx="54" cy="15" r="3"/>
                                <circle cx="15" cy="54" r="3"/>
                                <circle cx="49" cy="54" r="3"/>
                                <circle cx="10" cy="32" r="2"/>
                                <circle cx="54" cy="32" r="2"/>
                            </g>
                        ` : ''}
                    </svg>
                `;
    } else if (conditionLower.includes('cloud') || conditionLower.includes('overcast')) {
        if (conditionLower.includes('partly')) {
            iconSvg = `
                        <svg width="140" height="140" viewBox="0 0 64 64">
                            <circle cx="25" cy="30" r="15" fill="${baseColor}"/>
                            <path d="M15 40 A15 10 0 1 0 50 40 A15 10 0 1 0 15 40 Z" fill="${cloudColor}"/>
                        </svg>
                    `;
        } else {
            iconSvg = `
                        <svg width="140" height="140" viewBox="0 0 64 64">
                            <path d="M15 40 A15 10 0 1 0 50 40 A15 10 0 1 0 15 40 Z" fill="${cloudColor}"/>
                            <path d="M10 35 A15 10 0 1 0 45 35 A15 10 0 1 0 10 35 Z" fill="${cloudColor}" opacity="0.8"/>
                        </svg>
                    `;
        }
    } else if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) {
        iconSvg = `
                    <svg width="140" height="140" viewBox="0 0 64 64">
                        <path d="M15 40 A15 10 0 1 0 50 40 A15 10 0 1 0 15 40 Z" fill="${cloudColor}"/>
                        <line x1="25" y1="50" x2="23" y2="58" stroke="${rainColor}" stroke-width="2"/>
                        <line x1="35" y1="50" x2="33" y2="58" stroke="${rainColor}" stroke-width="2"/>
                        <line x1="45" y1="50" x2="43" y2="58" stroke="${rainColor}" stroke-width="2"/>
                        <line x1="30" y1="52" x2="28" y2="60" stroke="${rainColor}" stroke-width="2"/>
                        <line x1="40" y1="52" x2="38" y2="60" stroke="${rainColor}" stroke-width="2"/>
                    </svg>
                `;
    } else if (conditionLower.includes('snow')) {
        iconSvg = `
                    <svg width="140" height="140" viewBox="0 0 64 64">
                        <path d="M15 40 A15 10 0 1 0 50 40 A15 10 0 1 0 15 40 Z" fill="${cloudColor}"/>
                        <path d="M25 50 L27 54 L23 54 Z" fill="#FFFFFF"/>
                        <path d="M35 52 L37 56 L33 56 Z" fill="#FFFFFF"/>
                        <path d="M45 50 L47 54 L43 54 Z" fill="#FFFFFF"/>
                        <circle cx="30" cy="57" r="2" fill="#FFFFFF"/>
                        <circle cx="40" cy="59" r="2" fill="#FFFFFF"/>
                    </svg>
                `;
    } else if (conditionLower.includes('thunder') || conditionLower.includes('storm')) {
        iconSvg = `
                    <svg width="140" height="140" viewBox="0 0 64 64">
                        <path d="M15 40 A15 10 0 1 0 50 40 A15 10 0 1 0 15 40 Z" fill="#34495E"/>
                        <path d="M10 35 A15 10 0 1 0 45 35 A15 10 0 1 0 10 35 Z" fill="#2C3E50"/>
                        <polygon points="32,45 28,55 36,52 32,60 40,45" fill="#F1C40F"/>
                    </svg>
                `;
    } else {
        iconSvg = `
                    <svg width="140" height="140" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="20" fill="${baseColor}"/>
                    </svg>
                `;
    }

    weatherIcon.innerHTML = iconSvg;
}

function updateBackgroundByDayNight(isDay) {
    const body = document.body;

    if (isDay === 1) {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) {
            body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        } else {
            body.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
        }
    } else {
        body.style.background = 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)';
    }
}

function showError(message) {
    errorMessage.textContent = `Error: ${message}. Please check the city name and try again.`;
    errorMessage.style.display = 'block';
    weatherInfo.style.display = 'none';
}

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    } else {
        showError('Please enter a city name');
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        } else {
            showError('Please enter a city name');
        }
    }
});

setCurrentDate();
setBackgroundByTime();

window.addEventListener('load', () => {
    getWeatherData('Delhi');
});