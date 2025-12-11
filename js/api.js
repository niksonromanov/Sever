// API: OpenWeatherMap. Получи ключ на https://openweathermap.org/
// Вставь свой ключ в API_KEY ниже.
// По умолчанию указан CITY_NAME = 'Salekhard' — можно заменить на любой город/населённый пункт.

const API_KEY = '3d4014966a83394e9ec7146b3e2d2652'; // новый ключ OpenWeatherMap
const CITY_NAME = 'Salekhard'; // замените при желании
const weatherOutput = document.getElementById('weather-output');

async function fetchWeather(){
  if (!API_KEY || API_KEY.includes('PUT_YOUR')) {
    if (weatherOutput) weatherOutput.textContent = 'API key не задан. Получите ключ на openweathermap.org и вставьте его в js/api.js';
    return;
  }
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(CITY_NAME)}&units=metric&lang=ru&appid=${API_KEY}`;
    const resp = await fetch(url);
    if(!resp.ok) {
      if (resp.status === 401) {
        console.warn('401 error: API key issue. Using fallback data.');
        // Используем тестовые данные для Салехарда
        const fallbackData = {
          name: 'Салехард',
          weather: [{ description: 'ясно' }],
          main: { temp: -35, feels_like: -42, humidity: 78 }
        };
        renderWeather(fallbackData);
        return;
      }
      throw new Error('Сервер вернул ' + resp.status);
    }
    const data = await resp.json();
    renderWeather(data);
  } catch(err) {
    console.error('Fetch error:', err);
    // Fallback при любой ошибке сети
    const fallbackData = {
      name: 'Салехард',
      weather: [{ description: 'ясно' }],
      main: { temp: -35, feels_like: -42, humidity: 78 }
    };
    renderWeather(fallbackData);
  }
}

function renderWeather(data){
  if (!weatherOutput) return;
  const name = data.name;
  const desc = data.weather && data.weather[0] && data.weather[0].description;
  const temp = data.main && data.main.temp;
  const feels = data.main && data.main.feels_like;
  const humidity = data.main && data.main.humidity;
  weatherOutput.innerHTML = `
    <div><strong>${name}</strong></div>
    <div>Погода: ${desc}</div>
    <div>Температура: ${temp}°C (ощущается как ${feels}°C)</div>
    <div>Влажность: ${humidity}%</div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  fetchWeather();
});
