// ===== WMO-КОДЫ =====

const weatherMap = {
  0:  { desc: 'Ясно', icon: 'clear-day' },
  1:  { desc: 'Преимущественно ясно', icon: 'clear-day' },
  2:  { desc: 'Переменная облачность', icon: 'partly-cloudy-day' },
  3:  { desc: 'Пасмурно', icon: 'overcast' },
  45: { desc: 'Туман', icon: 'fog' },
  48: { desc: 'Иней и туман', icon: 'fog' },
  51: { desc: 'Лёгкая морось', icon: 'drizzle' },
  53: { desc: 'Морось', icon: 'drizzle' },
  55: { desc: 'Сильная морось', icon: 'drizzle' },
  61: { desc: 'Небольшой дождь', icon: 'rain' },
  63: { desc: 'Дождь', icon: 'rain' },
  65: { desc: 'Сильный дождь', icon: 'rain' },
  71: { desc: 'Небольшой снег', icon: 'snow' },
  73: { desc: 'Снег', icon: 'snow' },
  75: { desc: 'Сильный снег', icon: 'snow' },
  80: { desc: 'Небольшой ливень', icon: 'rain' },
  81: { desc: 'Ливень', icon: 'rain' },
  82: { desc: 'Сильный ливень', icon: 'rain' },
  95: { desc: 'Гроза', icon: 'thunderstorms' },
  96: { desc: 'Гроза с градом', icon: 'thunderstorms' },
  99: { desc: 'Сильная гроза с градом', icon: 'thunderstorms' },
};

const iconBase = 'https://cdn.jsdelivr.net/npm/@meteocons/svg@0.1.0/fill/';

// ===== DOM =====

const form = document.querySelector('.header__search');
const input = document.querySelector('.header__search-input');
const suggestionsEl = document.querySelector('.header__suggestions');
const geoBtn = document.querySelector('#geo-btn');
const geoBadge = document.querySelector('#geo-badge');
const unitToggle = document.querySelector('#unit-toggle');

const cityEl = document.querySelector('.current__city');
const tempEl = document.querySelector('.current__temp');
const iconEl = document.querySelector('.current__icon');
const descEl = document.querySelector('.current__desc');
const feelsEl = document.querySelector('.current__feels');
const forecastList = document.querySelector('.forecast__list');
const loader = document.querySelector('.loader');

const humidityEl = document.querySelector('.current__humidity');
const windEl = document.querySelector('.current__wind');
const pressureEl = document.querySelector('.current__pressure');
const uvEl = document.querySelector('.current__uv');

const sunriseTimeEl = document.querySelector('#sunrise-time');
const sunsetTimeEl = document.querySelector('#sunset-time');
const sunArcEl = document.querySelector('.sun-arc');
const sunArcSun = document.querySelector('.sun-arc__sun');

const menuScreen = document.querySelector('#menu-screen');
const weatherScreen = document.querySelector('#weather-screen');
const backBtn = document.querySelector('.header__back');
const cityListEl = document.querySelector('#city-list');

const aboutModal = document.querySelector('#about-modal');

const mapEl = document.querySelector('#map');
const mapExpandBtn = document.querySelector('#map-expand');
const mapLocateBtn = document.querySelector('#map-locate');
const mapModal = document.querySelector('#map-modal');
const mapLargeEl = document.querySelector('#map-large');
const mapLayersEl = document.querySelector('#map-layers');

let map = null;
let marker = null;
let mapLarge = null;
let markerLarge = null;
let userMarker = null;
let userMarkerLarge = null;
let lastCoords = [55.75, 37.62];
let lastName = '';

// Активный слой по умолчанию — «Осадки» (кнопки «Карта» больше нет)
let activeLayerCode = 'precipitation';
let overlayGroup = null;
let overlayGroupLarge = null;
let weatherTileLayer = null;
let weatherTileLayerLarge = null;
let rainViewerCache = null;
let layerRequestId = 0;

// ===== КОНСТАНТЫ =====

const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const windDirs = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];

const monthNames = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

const POPULAR_CITIES = [
  'Москва', 'Санкт-Петербург', 'Новосибирск', 'Екатеринбург', 'Казань',
  'Нижний Новгород', 'Челябинск', 'Самара', 'Омск', 'Ростов-на-Дону',
  'Уфа', 'Красноярск', 'Воронеж', 'Пермь', 'Волгоград',
  'Лондон', 'Париж', 'Берлин', 'Мадрид', 'Рим',
  'Нью-Йорк', 'Токио', 'Пекин', 'Сеул', 'Стамбул',
  'Дубай', 'Барселона', 'Вена', 'Прага', 'Варшава',
  'Киев', 'Минск', 'Алматы', 'Ташкент', 'Тбилиси',
  'Сидней', 'Торонто', 'Лос-Анджелес', 'Мехико', 'Каир'
];

const RECENT_KEY = 'recentCities';
const LAST_CITY_KEY = 'lastCity';
const UNIT_KEY = 'tempUnit';

let weatherLoaded = false;
let currentWeatherData = null;
let currentCityName = '';
let tempUnit = localStorage.getItem(UNIT_KEY) || 'C';

// ===== ТЕМПЕРАТУРА =====

function formatTemp(celsius) {
  if (celsius == null) return '—';
  const value = tempUnit === 'F' ? celsius * 9 / 5 + 32 : celsius;
  return `${Math.round(value)}°`;
}

function updateUnitToggleUI() {
  const cEl = unitToggle.querySelector('.unit-toggle__c');
  const fEl = unitToggle.querySelector('.unit-toggle__f');
  cEl.classList.toggle('is-active', tempUnit === 'C');
  fEl.classList.toggle('is-active', tempUnit === 'F');
}

function rerenderWeather() {
  if (!currentWeatherData) return;
  renderWeather(currentWeatherData, currentCityName);
}

unitToggle.addEventListener('click', () => {
  tempUnit = tempUnit === 'C' ? 'F' : 'C';
  localStorage.setItem(UNIT_KEY, tempUnit);
  updateUnitToggleUI();
  rerenderWeather();
  if (activeLayerCode === 'temp') {
    setMapLayer('temp');
  }
});

// ===== НЕДАВНИЕ =====

function getRecentCities() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveRecentCity(name) {
  const list = getRecentCities().filter((c) => c !== name);
  list.unshift(name);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)));
}

// ===== ОЧИСТКА =====

function clearWeather() {
  cityEl.textContent = '';
  tempEl.textContent = '';
  descEl.textContent = '';
  feelsEl.textContent = '';
  iconEl.src = '';
  iconEl.alt = '';

  humidityEl.textContent = '—';
  windEl.textContent = '—';
  pressureEl.textContent = '—';
  uvEl.textContent = '—';

  forecastList.innerHTML = '';
}

function windDirection(deg) {
  if (deg == null) return '';
  return windDirs[Math.round(deg / 45) % 8];
}

function setWeatherBackground(code) {
  document.body.classList.remove(
    'weather-clear',
    'weather-rain',
    'weather-snow',
    'weather-clouds'
  );

  if ([0, 1].includes(code)) {
    document.body.classList.add('weather-clear');
  } else if ([2, 3, 45, 48].includes(code)) {
    document.body.classList.add('weather-clouds');
  } else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    document.body.classList.add('weather-rain');
  } else if ([71, 73, 75, 85, 86].includes(code)) {
    document.body.classList.add('weather-snow');
  } else {
    document.body.classList.add('weather-clouds');
  }
}

// ===== ЭКРАНЫ =====

function showWeatherScreen() {
  menuScreen.style.display = 'none';
  weatherScreen.classList.remove('is-hidden');
  backBtn.classList.add('is-visible');

  setTimeout(() => {
    initMap();
    if (map) map.invalidateSize();
  }, 50);
}

function showMenuScreen() {
  weatherScreen.classList.add('is-hidden');
  weatherScreen.classList.remove('is-loading');
  menuScreen.style.display = 'flex';
  backBtn.classList.remove('is-visible');
}

// ===== ДУГА СОЛНЦА =====

function updateSunArc(sunriseStr, sunsetStr) {
  if (!sunriseStr || !sunsetStr) {
    if (sunArcEl) sunArcEl.style.display = 'none';
    return;
  }
  if (sunArcEl) sunArcEl.style.display = '';

  const sunrise = new Date(sunriseStr);
  const sunset = new Date(sunsetStr);
  const now = new Date();

  const fmt = (d) =>
    d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  if (sunriseTimeEl) sunriseTimeEl.textContent = fmt(sunrise);
  if (sunsetTimeEl) sunsetTimeEl.textContent = fmt(sunset);

  let t = (now - sunrise) / (sunset - sunrise);
  t = Math.max(0, Math.min(1, t));

  const x = 20 + t * 260;
  const y = 80 - Math.sin(t * Math.PI) * 66;

  if (sunArcSun) {
    sunArcSun.setAttribute('cx', x.toFixed(1));
    sunArcSun.setAttribute('cy', y.toFixed(1));
  }

  const isNight = now < sunrise || now > sunset;
  if (sunArcSun) {
    sunArcSun.style.opacity = isNight ? '0.35' : '1';
  }
}

// ===== КАРТА =====

function createBaseMap(el, coords, name) {
  const m = L.map(el, {
    center: coords,
    zoom: el === mapEl ? 7 : 8,
    scrollWheelZoom: el !== mapEl,
  });

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    crossOrigin: true,
    referrerPolicy: 'origin',
  }).addTo(m);

  m.attributionControl.setPrefix(false);

  const mk = L.marker(coords).addTo(m);
  if (name) mk.bindPopup(name).openPopup();

  m.on('click', async (e) => {
    const { lat, lng } = e.latlng;
    const ok = await loadWeatherByCoords(lat, lng);
    if (ok) weatherLoaded = true;
  });

  return { m, mk };
}

// ===== КНОПКА «МОЁ МЕСТОПОЛОЖЕНИЕ» НА КАРТЕ =====

function addUserDot(m, lat, lon) {
  const dotIcon = L.divIcon({
    className: '',
    html: '<div style="width:14px;height:14px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 4px rgba(37,99,235,0.3)"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  if (m === map) {
    if (!userMarker) {
      userMarker = L.marker([lat, lon], { icon: dotIcon }).addTo(m);
    } else {
      userMarker.setLatLng([lat, lon]);
    }
  } else {
    if (!userMarkerLarge) {
      userMarkerLarge = L.marker([lat, lon], { icon: dotIcon }).addTo(m);
    } else {
      userMarkerLarge.setLatLng([lat, lon]);
    }
  }
}

function locateOnMap() {
  if (!('geolocation' in navigator)) {
    alert('Геолокация не поддерживается браузером');
    return;
  }

  const originalText = mapLocateBtn.textContent;
  mapLocateBtn.disabled = true;
  mapLocateBtn.textContent = 'Определяем...';

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      mapLocateBtn.disabled = false;
      mapLocateBtn.textContent = originalText;

      initMap();
      if (map) {
        addUserDot(map, latitude, longitude);
        map.setView([latitude, longitude], 10, { animate: true });
      }

      if (mapLarge) {
        addUserDot(mapLarge, latitude, longitude);
        mapLarge.setView([latitude, longitude], 10, { animate: true });
      }

      const ok = await loadWeatherByCoords(latitude, longitude);
      if (ok) {
        weatherLoaded = true;
      }
    },
    (err) => {
      console.warn('Геолокация отклонена:', err);
      mapLocateBtn.disabled = false;
      mapLocateBtn.textContent = originalText;
      alert(
        'Не удалось определить местоположение. Разрешите доступ к геолокации.'
      );
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
  );
}

mapLocateBtn.addEventListener('click', locateOnMap);

// ===== СЛОИ КАРТЫ =====

async function getRainViewer() {
  if (rainViewerCache) return rainViewerCache;
  try {
    const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
    rainViewerCache = await res.json();
    return rainViewerCache;
  } catch (err) {
    console.warn('RainViewer API ошибка:', err);
    return null;
  }
}

function clearOverlay() {
  if (overlayGroup && map) map.removeLayer(overlayGroup);
  if (overlayGroupLarge && mapLarge) mapLarge.removeLayer(overlayGroupLarge);
  overlayGroup = null;
  overlayGroupLarge = null;

  if (weatherTileLayer && map) map.removeLayer(weatherTileLayer);
  if (weatherTileLayerLarge && mapLarge) mapLarge.removeLayer(weatherTileLayerLarge);
  weatherTileLayer = null;
  weatherTileLayerLarge = null;
}

async function setMapLayer(layerCode) {
  const reqId = ++layerRequestId;
  activeLayerCode = layerCode || 'precipitation';
  clearOverlay();

  // Осадки / Облачность через RainViewer
  if (activeLayerCode === 'precipitation' || activeLayerCode === 'clouds') {
    const rv = await getRainViewer();
    if (reqId !== layerRequestId) return;
    if (!rv || !rv.radar || !rv.radar.past || !rv.radar.past.length) {
      console.warn('RainViewer: нет данных радара');
      return;
    }

    const latest = rv.radar.past[rv.radar.past.length - 1];
    const host = rv.host;
    const path = latest.path;

    // 2 — осадки, 3 — облачность (если пусто, можно заменить на 6)
    const color = activeLayerCode === 'precipitation' ? 2 : 3;
    const url = `${host}${path}/256/{z}/{x}/{y}/${color}/1_1.png`;

    const layerOpts = {
      maxZoom: 19,
      maxNativeZoom: 7, // RainViewer не отдаёт выше 7 — Leaflet масштабирует
      opacity: 0.75,
      zIndex: 300,
      attribution: '© RainViewer',
    };

    if (map) {
      weatherTileLayer = L.tileLayer(url, layerOpts).addTo(map);
    }

    if (mapLarge) {
      weatherTileLayerLarge = L.tileLayer(url, layerOpts).addTo(mapLarge);
    }

    return;
  }

  // Температура / Ветер через Open-Meteo (плашки)
  if (activeLayerCode === 'temp' || activeLayerCode === 'wind') {
    const [centerLat, centerLon] = lastCoords;
    const step = 1.5;

    const lats = [];
    const lons = [];
    const points = [];

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const lat = centerLat + dy * step;
        const lon = centerLon + dx * step;
        if (lat < -85 || lat > 85) continue;
        lats.push(lat);
        lons.push(lon);
        points.push({ lat, lon });
      }
    }

    const latitudeParam = lats.join(',');
    const longitudeParam = lons.join(',');

    let data;
    try {
      const url =
        activeLayerCode === 'temp'
          ? `https://api.open-meteo.com/v1/forecast?latitude=${latitudeParam}&longitude=${longitudeParam}&current=temperature_2m&timezone=auto`
          : `https://api.open-meteo.com/v1/forecast?latitude=${latitudeParam}&longitude=${longitudeParam}&current=wind_speed_10m,wind_direction_10m&timezone=auto`;
      const res = await fetch(url);
      data = await res.json();
    } catch (err) {
      console.warn('Не удалось загрузить слой:', err);
      return;
    }

    if (reqId !== layerRequestId) return;

    const list = Array.isArray(data) ? data : [data];

    const group = L.layerGroup();
    const groupLarge = L.layerGroup();

    list.forEach((item, idx) => {
      const p = points[idx];
      if (!p || !item.current) return;

      let label;
      if (activeLayerCode === 'temp') {
        label = formatTemp(item.current.temperature_2m);
      } else {
        const speed = Math.round(item.current.wind_speed_10m ?? 0);
        const dir = windDirection(item.current.wind_direction_10m);
        label = dir ? `${speed} м/с ${dir}` : `${speed} м/с`;
      }

      const html = `<div class="map-badge map-badge--${activeLayerCode}">${label}</div>`;
      const icon = L.divIcon({
        className: '',
        html,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      L.marker([p.lat, p.lon], { icon }).addTo(group);
      L.marker([p.lat, p.lon], { icon }).addTo(groupLarge);
    });

    overlayGroup = group;
    overlayGroupLarge = groupLarge;

    if (map) group.addTo(map);
    if (mapLarge) groupLarge.addTo(mapLarge);
  }
}

function initMap() {
  if (map || !mapEl || typeof L === 'undefined') return;
  const { m, mk } = createBaseMap(mapEl, lastCoords, lastName);
  map = m;
  marker = mk;
  setMapLayer(activeLayerCode);
}

function updateMap(lat, lon, name) {
  if (typeof L === 'undefined') return;
  initMap();
  if (!map) return;

  lastCoords = [lat, lon];
  lastName = name || '';

  if (!marker) {
    marker = L.marker([lat, lon]).addTo(map);
  } else {
    marker.setLatLng([lat, lon]);
  }

  if (name) marker.bindPopup(name).openPopup();
  map.setView([lat, lon], 7, { animate: true });

  if (mapLarge) {
    if (!markerLarge) {
      markerLarge = L.marker([lat, lon]).addTo(mapLarge);
    } else {
      markerLarge.setLatLng([lat, lon]);
    }
    if (name) markerLarge.bindPopup(name).openPopup();
    mapLarge.setView([lat, lon], 8, { animate: true });
  }

  if (activeLayerCode === 'temp' || activeLayerCode === 'wind') {
    setMapLayer(activeLayerCode);
  }
}

function openLargeMap() {
  if (typeof L === 'undefined') return;
  mapModal.hidden = false;

  if (!mapLarge) {
    const { m, mk } = createBaseMap(mapLargeEl, lastCoords, lastName);
    mapLarge = m;
    markerLarge = mk;
    setMapLayer(activeLayerCode);
  } else {
    mapLarge.invalidateSize();
    mapLarge.setView(lastCoords, 8, { animate: false });
  }

  setTimeout(() => {
    if (mapLarge) mapLarge.invalidateSize();
  }, 50);
}

function closeLargeMap() {
  mapModal.hidden = true;
}

mapExpandBtn.addEventListener('click', openLargeMap);

mapModal.addEventListener('click', (e) => {
  if (e.target.closest('[data-close-map]')) {
    closeLargeMap();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !mapModal.hidden) {
    closeLargeMap();
  }
});

mapLayersEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.map-layer');
  if (!btn || btn.classList.contains('is-active')) return;

  mapLayersEl
    .querySelectorAll('.map-layer')
    .forEach((b) => b.classList.remove('is-active'));
  btn.classList.add('is-active');

  setMapLayer(btn.dataset.layer);
});

// ===== ОТРИСОВКА ПОГОДЫ =====

function renderWeather(weatherData, name) {
  const current = weatherData.current;
  const code = current.weather_code;
  const info = weatherMap[code] || { desc: 'Погода', icon: 'overcast' };

  setWeatherBackground(code);

  cityEl.textContent = name;
  tempEl.textContent = formatTemp(current.temperature_2m);
  descEl.textContent = info.desc;
  feelsEl.textContent = `Ощущается как ${formatTemp(current.apparent_temperature)}`;
  iconEl.src = `${iconBase}${info.icon}.svg`;
  iconEl.alt = info.desc;

  humidityEl.textContent = `${current.relative_humidity_2m}%`;

  const windSpeed = Math.round(current.wind_speed_10m);
  const windDir = windDirection(current.wind_direction_10m);
  windEl.textContent = windDir
    ? `${windSpeed} м/с, ${windDir}`
    : `${windSpeed} м/с`;

  pressureEl.textContent = `${Math.round(current.pressure_msl)} гПа`;
  uvEl.textContent = current.uv_index != null ? current.uv_index : '—';

  forecastList.innerHTML = '';

  weatherData.daily.time.forEach((time, i) => {
    const dayCode = weatherData.daily.weather_code[i];
    const dayInfo = weatherMap[dayCode] || { desc: 'Погода', icon: 'overcast' };
    const date = new Date(time);
    const dayName = days[date.getDay()];

    const dateLabel = `${date.getDate()} ${monthNames[date.getMonth()]}`;
    const yearLabel = `${date.getFullYear()}`;

    const tMax = formatTemp(weatherData.daily.temperature_2m_max[i]);
    const tMin = formatTemp(weatherData.daily.temperature_2m_min[i]);
    const rainProb = Math.round(
      weatherData.daily.precipitation_probability_max[i] ?? 0
    );

    const li = document.createElement('li');
    li.className = 'forecast__item';

    const card = document.createElement('article');
    card.className = 'forecast-card';

    const dayP = document.createElement('p');
    dayP.className = 'forecast-card__day';
    dayP.textContent = dayName;

    const dateP = document.createElement('p');
    dateP.className = 'forecast-card__date';
    dateP.textContent = dateLabel;

    const yearP = document.createElement('p');
    yearP.className = 'forecast-card__year';
    yearP.textContent = yearLabel;

    const img = document.createElement('img');
    img.className = 'forecast-card__icon';
    img.src = `${iconBase}${dayInfo.icon}.svg`;
    img.alt = dayInfo.desc;
    img.width = 48;
    img.height = 48;

    const tempP = document.createElement('p');
    tempP.className = 'forecast-card__temp';
    tempP.textContent = `${tMax} / ${tMin}`;

    const descP = document.createElement('p');
    descP.className = 'forecast-card__desc';
    descP.textContent = dayInfo.desc;

    const rainP = document.createElement('p');
    rainP.className = 'forecast-card__rain';
    rainP.textContent = `💧 ${rainProb}%`;

    card.append(dayP, dateP, yearP, img, tempP, descP, rainP);
    li.appendChild(card);
    forecastList.appendChild(li);
  });

  const sunriseToday = weatherData.daily.sunrise?.[0];
  const sunsetToday = weatherData.daily.sunset?.[0];
  updateSunArc(sunriseToday, sunsetToday);
}

// ===== ЗАГРУЗКА ПО ГОРОДУ =====

async function loadWeather(city) {
  try {
    weatherScreen.classList.add('is-loading');
    loader.classList.add('is-visible');

    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ru`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      alert('Город не найден');
      return false;
    }

    const { latitude, longitude, name } = geoData.results[0];

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
        `&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,` +
        `wind_speed_10m,wind_direction_10m,pressure_msl,uv_index` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,` +
        `precipitation_probability_max,uv_index_max,sunrise,sunset&forecast_days=5&timezone=auto`
    );
    const weatherData = await weatherRes.json();

    currentWeatherData = weatherData;
    currentCityName = name;
    geoBadge.hidden = true;

    renderWeather(weatherData, name);
    updateMap(latitude, longitude, name);

    localStorage.setItem(LAST_CITY_KEY, name);
    saveRecentCity(name);
    renderCityList(input.value);

    return true;
  } catch (error) {
    console.error('Ошибка загрузки погоды:', error);
    alert('Не удалось загрузить погоду');
    return false;
  } finally {
    loader.classList.remove('is-visible');
    weatherScreen.classList.remove('is-loading');
  }
}

// ===== ЗАГРУЗКА ПО КООРДИНАТАМ =====

function cleanLocalityName(raw) {
  if (!raw) return '';
  return raw
    .replace(/^городской округ\s+/i, '')
    .replace(/^муниципальный округ\s+/i, '')
    .replace(/^городское поселение\s+/i, '')
    .trim();
}

async function loadWeatherByCoords(lat, lon) {
  try {
    weatherScreen.classList.add('is-loading');
    loader.classList.add('is-visible');

    let name = 'Мой город';
    try {
      const revRes = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=ru`
      );
      const revData = await revRes.json();
      const candidates = [
        revData.locality,
        revData.city,
        revData.principalSubdivision,
      ].filter(Boolean);

      for (const c of candidates) {
        const cleaned = cleanLocalityName(c);
        if (cleaned && cleaned.length <= 28) {
          name = cleaned;
          break;
        }
      }
      if (name === 'Мой город' && candidates.length > 0) {
        name = cleanLocalityName(candidates[0]) || 'Мой город';
      }
    } catch {
      // оставляем «Мой город»
    }

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,` +
        `wind_speed_10m,wind_direction_10m,pressure_msl,uv_index` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,` +
        `precipitation_probability_max,uv_index_max,sunrise,sunset&forecast_days=5&timezone=auto`
    );
    const weatherData = await weatherRes.json();

    currentWeatherData = weatherData;
    currentCityName = name;
    geoBadge.hidden = false;

    renderWeather(weatherData, name);
    updateMap(lat, lon, name);

    localStorage.setItem(LAST_CITY_KEY, name);
    saveRecentCity(name);
    renderCityList(input.value);

    return true;
  } catch (error) {
    console.error('Ошибка загрузки по координатам:', error);
    alert('Не удалось загрузить погоду по координатам');
    return false;
  } finally {
    loader.classList.remove('is-visible');
    weatherScreen.classList.remove('is-loading');
  }
}

// ===== КНОПКА «МОЙ ГОРОД» В МЕНЮ =====

geoBtn.addEventListener('click', () => {
  if (!('geolocation' in navigator)) {
    alert('Геолокация не поддерживается вашим браузером');
    return;
  }

  geoBtn.disabled = true;
  const originalText = geoBtn.textContent;
  geoBtn.textContent = 'Определяем...';

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      const ok = await loadWeatherByCoords(latitude, longitude);
      geoBtn.disabled = false;
      geoBtn.textContent = originalText;
      if (ok) {
        showWeatherScreen();
        weatherLoaded = true;
      }
    },
    (err) => {
      console.warn('Геолокация отклонена:', err);
      geoBtn.disabled = false;
      geoBtn.textContent = originalText;
      alert(
        'Не удалось определить местоположение. Разрешите доступ к геолокации или введите город вручную.'
      );
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
  );
});

// ===== СПИСОК ГОРОДОВ =====

function renderCityList(filter = '') {
  const query = filter.trim().toLowerCase();
  const recent = getRecentCities();
  const filteredRecent = recent.filter((city) =>
    city.toLowerCase().includes(query)
  );
  const filteredPopular = POPULAR_CITIES.filter(
    (city) => city.toLowerCase().includes(query) && !recent.includes(city)
  );

  cityListEl.innerHTML = '';

  if (filteredRecent.length === 0 && filteredPopular.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'city-list__empty';
    empty.textContent = 'Ничего не найдено';
    cityListEl.appendChild(empty);
    return;
  }

  const addCityItem = (city) => {
    const li = document.createElement('li');
    li.className = 'city-list__item';
    li.textContent = city;
    li.addEventListener('click', async () => {
      input.value = city;
      const ok = await loadWeather(city);
      if (ok) {
        showWeatherScreen();
        weatherLoaded = true;
      }
    });
    cityListEl.appendChild(li);
  };

  if (filteredRecent.length > 0) {
    const title = document.createElement('li');
    title.className = 'city-list__recent-title';
    title.textContent = 'Недавние';
    cityListEl.appendChild(title);

    filteredRecent.forEach(addCityItem);

    if (filteredPopular.length > 0) {
      const divider = document.createElement('li');
      divider.className = 'city-list__divider';
      cityListEl.appendChild(divider);
    }
  }

  filteredPopular.forEach(addCityItem);
}

// ===== АВТОДОПОЛНЕНИЕ =====

let debounceTimer;

input.addEventListener('input', () => {
  const query = input.value.trim();
  renderCityList(query);

  clearTimeout(debounceTimer);

  if (query.length < 2) {
    suggestionsEl.innerHTML = '';
    suggestionsEl.classList.remove('is-open');
    return;
  }

  debounceTimer = setTimeout(async () => {
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=ru`
      );
      const data = await res.json();

      suggestionsEl.innerHTML = '';

      if (!data.results || data.results.length === 0) {
        suggestionsEl.classList.remove('is-open');
        return;
      }

      data.results.forEach((city) => {
        const li = document.createElement('li');
        li.className = 'header__suggestion';
        li.textContent = `${city.name}, ${city.country}`;
        li.addEventListener('click', async () => {
          input.value = city.name;
          suggestionsEl.innerHTML = '';
          suggestionsEl.classList.remove('is-open');
          renderCityList(city.name);

          const ok = await loadWeather(city.name);
          if (ok) {
            showWeatherScreen();
            weatherLoaded = true;
          }
        });
        suggestionsEl.appendChild(li);
      });

      suggestionsEl.classList.add('is-open');
    } catch (error) {
      console.error('Ошибка автодополнения:', error);
    }
  }, 300);
});

// ===== КНОПКИ МЕНЮ =====

menuScreen.addEventListener('click', async (e) => {
  const btn = e.target.closest('.menu-btn');
  if (!btn) return;

  const action = btn.dataset.action;

  if (action === 'open-about') {
    aboutModal.hidden = false;
    return;
  }

  if (action === 'open-weather' || action === 'open-forecast') {
    if (!weatherLoaded) {
      const savedCity = localStorage.getItem(LAST_CITY_KEY);
      const ok = await loadWeather(savedCity || 'Москва');
      if (!ok) return;
      weatherLoaded = true;
    }

    showWeatherScreen();

    setTimeout(() => {
      if (action === 'open-forecast') {
        document.querySelector('#forecast-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      } else {
        document.querySelector('#current-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    }, 100);
  }
});

backBtn.addEventListener('click', showMenuScreen);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = input.value.trim();
  if (!city) return;

  suggestionsEl.innerHTML = '';
  suggestionsEl.classList.remove('is-open');

  const ok = await loadWeather(city);
  if (ok) {
    showWeatherScreen();
    weatherLoaded = true;
  }
});

document.addEventListener('click', (e) => {
  if (!form.contains(e.target)) {
    suggestionsEl.innerHTML = '';
    suggestionsEl.classList.remove('is-open');
  }
});

// ===== МОДАЛКА «О ПРИЛОЖЕНИИ» =====

aboutModal.addEventListener('click', (e) => {
  if (e.target.closest('[data-close-modal]')) {
    aboutModal.hidden = true;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !aboutModal.hidden) {
    aboutModal.hidden = true;
  }
});

// ===== СТАРТ =====

updateUnitToggleUI();
clearWeather();
renderCityList();
showMenuScreen();