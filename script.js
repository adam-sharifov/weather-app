// ===== 1. Кнопка и поле ввода =====
const button = document.getElementById("search-btn");
const input = document.getElementById("city");

// При нажатии на кнопку «Search»
button.addEventListener("click", function () {
    const city = input.value.trim(); // Берём текст из поля и убираем пробелы
    const weather = document.getElementById("weather");

    // Проверка: если поле пустое — показываем ошибку
    if (city === "") {
        weather.textContent = "Please enter a city name";
        weather.classList.add("error");
        return;
    }

    weather.classList.remove("error"); // Убираем красный цвет ошибки
    weather.textContent = "Loading...";  // Показываем загрузку
    getWeather(city);
});

// Поиск по нажатию клавиши Enter
input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        button.click(); // Имитируем нажатие на кнопку
    }
});

// ===== 2. Получение погоды =====
async function getWeather(city) {
    const weather = document.getElementById("weather");

    try {
        // Шаг 1: название города → координаты
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        // Если город не найден — показываем ошибку
        if (!geoData.results) {
            weather.textContent = "City not found";
            weather.classList.add("error");
            return;
        }

        const place = geoData.results[0]; // Берём первый найденный город

        // Шаг 2: координаты → погода
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m,apparent_temperature,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
        const response = await fetch(url);
        const data = await response.json();
        let forecastHTML = "";

        for (let i = 0; i < data.daily.time.length; i++) {
            const day = new Date(data.daily.time[i]).toLocaleDateString("en", { weekday: "short" });
            const condition = getCondition(data.daily.weather_code[i]);
            const max = Math.round(data.daily.temperature_2m_max[i]);
            const min = Math.round(data.daily.temperature_2m_min[i]);

            forecastHTML += `
        <div class="day">
            <span class="day-name">${i === 0 ? "Today" : day}</span>
            <span>${condition}</span>
            <span>${min}° / ${max}°</span>
        </div>
    `;
        }
        // Выводим погоду на страницу
        weather.innerHTML = `
            <h2>${place.name}</h2>
            <p class="country">${place.country}</p>
            <p class="temp">${Math.round(data.current.temperature_2m)}°</p>
            <p class="condition">${getCondition(data.current.weather_code)}</p>
            <div class="details">
                <div class="box">
                    <span>Wind</span>
                    <p>${data.current.wind_speed_10m} km/h</p>
                </div>
                <div class="box">
                    <span>Humidity</span>
                    <p>${data.current.relative_humidity_2m}%</p>
                </div>
                <div class="box">
                    <span>Feels like</span>
                    <p>${Math.round(data.current.apparent_temperature)}°</p>
                </div>
            </div>
            <div class="forecast">${forecastHTML}</div>
        `;
        localStorage.setItem("lastCity", place.name);
        

        // День или ночь: меняем фон
        if (data.current.is_day === 0) {
            document.body.classList.add("night");    // Ночь — тёмный фон
        } else {
            document.body.classList.remove("night"); // День — голубой фон
        }

    } catch (error) {
        // Если нет интернета или произошла ошибка
        weather.textContent = "No internet connection";
        weather.classList.add("error");
    }
}

// ===== 3. Код погоды → текст и эмодзи =====
function getCondition(code) {
    if (code === 0) {
        return "☀️ Clear";           // Ясно
    } else if (code <= 3) {
        return "⛅ Cloudy";          // Облачно
    } else if (code === 45 || code === 48) {
        return "🌫 Fog";             // Туман
    } else if (code >= 51 && code <= 67) {
        return "🌧 Rain";            // Дождь
    } else if (code >= 71 && code <= 77) {
        return "❄️ Snow";            // Снег
    } else if (code >= 80 && code <= 82) {
        return "🌦 Showers";         // Ливень
    } else if (code >= 95 && code <= 99) {
        return "⛈ Thunderstorm";    // Гроза
    } else {
        return "🌡 Unknown";         // Неизвестно
    }
}
const savedCity = localStorage.getItem("lastCity");

if (savedCity) {
    input.value = savedCity;
    button.click();
}