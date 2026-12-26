const clock = document.querySelector("#clock");
const citySelect = document.querySelector("#city");
const loadButton = document.querySelector("#loadWeather");
const addCityButton = document.querySelector("#addCity");
const compareButton = document.querySelector("#compare");

const message = document.querySelector("#message");
const weather = document.querySelector("#weather");

const cityName = document.querySelector("#cityName");
const description = document.querySelector('#description');
const temperature = document.querySelector('#temperature');
const feelsLike = document.querySelector('#feelsLike');
const humidity = document.querySelector('#humidity');
const wind = document.querySelector('#wind');

const searchInput = document.querySelector("#search");
const citiesList = document.querySelector("#citiesList");
const forecast = document.querySelector("#forecast");

const compareCitiesBox = document.querySelector("#compareCities");
const compareResult = document.querySelector("#compareResult");

let cities = [];
let selectedCities = [];

async function findCity(name) {
    const params = new URLSearchParams({
        name: name,
        count: 5,
        language: "ru"
    });

    const response = await fetch("https://geocoding-api.open-meteo.com/v1/search?" + params);
    const data = await response.json();

    return data.results || [];
}

let timer;

searchInput.addEventListener("input", function () {
    clearTimeout(timer);

    const name = searchInput.value;

    if (name.length < 3) {
        cities = [];
        renderCities();
        return;
    }

    timer = setTimeout(async function () {
        const result = await findCity(name);

        if (searchInput.value !== name) {
            return;
        }

        cities = result;
        renderCities();

        if (cities.length === 0) {
            message.textContent = "Город не найден";
        }
    }, 500);
});

const weatherCodes = {
    0: "Ясное небо",
    1: "Преимущественно ясно",
    2: "Переменная облачность",
    3: "Пасмурно",
    45: "Туман",
    48: "Изморозь",
    51: "Слабая морось",
    53: "Умеренная морось",
    55: "Сильная морось",
    56: "Слабая ледяная морось",
    57: "Сильная ледяная морось",
    61: "Небольшой дождь",
    63: "Умеренный дождь",
    65: "Сильный дождь",
    66: "Слабый ледяной дождь",
    67: "Сильный ледяной дождь",
    71: "Небольшой снегопад",
    73: "Умеренный снегопад",
    75: "Сильный снегопад",
    77: "Снежные зерна",
    80: "Небольшой ливень",
    81: "Умеренный ливень",
    82: "Сильный ливень",
    85: "Небольшой ливневый снегопад",
    86: "Сильный ливневый снегопад",
    95: "Гроза",
    96: "Гроза с небольшим градом",
    99: "Гроза с сильным градом"
};

async function loadWeather() {
    const city = cities.find(city => city.name === searchInput.value);

    if (!city) {
        message.textContent = "Город не найден";
        return;
    }

    message.textContent = "";

    const data = await getWeatherAPI(city.latitude, city.longitude);
    renderWeather(city, data.current);
    renderForecast(data.daily);
}

loadButton.addEventListener("click", loadWeather);

function renderCities() {
    citiesList.innerHTML = "";
    cities.forEach((city) => {
        const option = document.createElement("option");
        option.value = city.name;
        citiesList.append(option);
    });
}

renderCities();

function updateClock() {
    const now = new Date();
    clock.textContent = now.toLocaleString("ru-RU");
}

updateClock();
setInterval(updateClock, 1000);

async function getWeatherAPI(latitude, longitude) {
    const params = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "wind_speed_10m",
            "weather_code"
        ].join(","),
        daily: [
            "temperature_2m_min",
            "temperature_2m_max",
            "weather_code",
            "precipitation_probability_max",
            "sunrise",
            "sunset",
            "snowfall_sum",
            "wind_gusts_10m_max"
        ].join(","),
        timezone: "auto",
        forecast_days: 7,
        wind_speed_unit: "ms"
    });

    const url = "https://api.open-meteo.com/v1/forecast?" + params;
    const response = await fetch(url);
    const data = await response.json();

    return data;
}

function renderWeather(city, data) {
    weather.hidden = false;

    cityName.textContent = city.name;
    temperature.textContent = "Температура: " + data.temperature_2m + "°C";
    feelsLike.textContent = "Ощущается как: " + data.apparent_temperature + "°C";
    humidity.textContent = "Влажность: " + data.relative_humidity_2m + "%";
    wind.textContent = "Скорость ветра: " + data.wind_speed_10m + " m/s";
    description.textContent = "Погода: " + weatherCodes[data.weather_code];
}

function renderForecast(daily) {
    forecast.innerHTML = "";

    daily.time.forEach((date, index) => {
        const card = document.createElement("div");
        const day = document.createElement("h3");
        day.textContent = formatDate(date);

        const max = document.createElement('p');
        max.textContent = "Максимум " + daily.temperature_2m_max[index];

        const min = document.createElement('p');
        min.textContent = "Минимум " + daily.temperature_2m_min[index];

        const info = document.createElement('p');
        info.textContent = weatherCodes[daily.weather_code[index]];

        const prec = document.createElement('p');
        prec.textContent = "Вероятность осадков " + daily.precipitation_probability_max[index] + "%";

        const snow = document.createElement('p');
        snow.textContent = "Снегопад " + daily.snowfall_sum[index] + " см";

        const gust = document.createElement('p');
        gust.textContent = "Порывы ветра " + daily.wind_gusts_10m_max[index] + " м/с";

        card.append(day, max, min, info, prec, snow, gust);
        forecast.append(card);
    });
}

function formatDate(date) {
    const day = new Date(date + "T00:00:00");
    return day.toLocaleDateString("ru-RU", {
        weekday: "long",
        day: "numeric",
        month: "long"
    });
}

addCityButton.addEventListener("click", function () {
    const city = cities.find(city => city.name === searchInput.value);

    if (!city) {
        message.textContent = "Город не найден";
        return;
    }

    if (selectedCities.length >= 3) {
        message.textContent = "Уже выбрано 3 города";
        return;
    }

    if (selectedCities.some(c => c.name === city.name)) {
        message.textContent = "Этот город уже добавлен";
        return;
    }

    selectedCities.push(city);
    message.textContent = "";
    renderSelectedCities();
});

function renderSelectedCities() {
    compareCitiesBox.innerHTML = "";

    selectedCities.forEach((city) => {
        const p = document.createElement("p");
        p.textContent = city.name + " (" + city.latitude + ", " + city.longitude + ")";
        compareCitiesBox.append(p);
    });
}

function scoreSnow(snowfallCm) {
    if (snowfallCm >= 8) return 10;
    if (snowfallCm >= 5) return 7;
    if (snowfallCm >= 3) return 5;
    if (snowfallCm >= 1) return 2;
    return 0;
}

function scoreWind(gustMs) {
    if (gustMs <= 8.3) return 10;
    if (gustMs <= 11.1) return 7;
    if (gustMs <= 13.9) return 4;
    return 0;
}

function scoreTemp(tMax, tMin) {
    if (tMax >= -10 && tMax <= 0 && tMin >= -15) return 10;
    if ((tMax >= -15 && tMax < -10) || (tMax > 0 && tMax <= 3)) return 6;
    return 2;
}

function calcTotalScore(snow, gust, tMax, tMin) {
    return 0.40 * scoreSnow(snow)
         + 0.35 * scoreWind(gust)
         + 0.25 * scoreTemp(tMax, tMin);
}

compareButton.addEventListener("click", async function () {
    if (selectedCities.length !== 3) {
        message.textContent = "Добавьте ровно 3 города для сравнения";
        return;
    }

    message.textContent = "Загрузка...";
    compareResult.innerHTML = "";

    const results = [];

    for (const city of selectedCities) {
        const data = await getWeatherAPI(city.latitude, city.longitude);
        const daily = data.daily;

        daily.time.forEach((date, i) => {
            const snow = daily.snowfall_sum[i];
            const gust = daily.wind_gusts_10m_max[i];
            const tMax = daily.temperature_2m_max[i];
            const tMin = daily.temperature_2m_min[i];

            results.push({
                city: city.name,
                date: date,
                snow: snow,
                gust: gust,
                tMax: tMax,
                tMin: tMin,
                snowScore: scoreSnow(snow),
                windScore: scoreWind(gust),
                tempScore: scoreTemp(tMax, tMin),
                score: calcTotalScore(snow, gust, tMax, tMin)
            });
        });
    }

    results.sort((a, b) => b.score - a.score);

    renderComparisonTable(results);
    renderRecommendation(results[0]);

    message.textContent = "";
});

function renderComparisonTable(results) {
    const table = document.createElement("table");

    const header = document.createElement("tr");
    ["Город", "Дата", "Снегопад (см)", "Порывы (м/с)", "Макс. T (°C)", "Мин. T (°C)", "Балл снега", "Балл ветра", "Балл температуры", "Итого"].forEach((title) => {
        const th = document.createElement("th");
        th.textContent = title;
        header.append(th);
    });
    table.append(header);

    results.forEach((r) => {
        const row = document.createElement("tr");

        const cells = [
            r.city,
            formatDate(r.date),
            r.snow,
            r.gust,
            r.tMax,
            r.tMin,
            r.snowScore,
            r.windScore,
            r.tempScore,
            r.score.toFixed(2)
        ];

        cells.forEach((value) => {
            const td = document.createElement("td");
            td.textContent = value;
            row.append(td);
        });

        table.append(row);
    });

    compareResult.append(table);
}

function renderRecommendation(best) {
    const p = document.createElement("p");
    p.textContent = "Рекомендация: " + best.city + ", " + formatDate(best.date)
        + ". Снегопад " + best.snow + " см, порывы ветра " + best.gust
        + " м/с, температура от " + best.tMin + " до " + best.tMax
        + "°C. Общий балл " + best.score.toFixed(2)
        + "/10 — наиболее подходящие условия для катания на лыжах.";

    compareResult.append(p);
}

loadWeather();