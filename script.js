const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");
const message = document.getElementById("message");
const loader = document.getElementById("loader");

const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

function getWeatherDescription(code){
    const weatherDescription = {
        0: ["Ciel degage", "bi-sun"],
        1: ["principalement degager", "bi-cloud-sun"],
        2: ["partielement nuageux", "bi-cloud-sun"],
        3: ["Couvert", "bi-cloud"],
        45: ["Brouillard", "bi-cloud-fog"],
        48: ["Brouillard givrant", "bi-cloud-fog"],
        51: ["Bruine legere", "bi-cloud-drizzle" ],
        53: ["Bruine moderee", "bi-cloud-drizzle"],
        55: ["Bruine dense", "bi-cloud-drizzle"],
        61: ["pluie legere", "bi-cloud-rain"],
        63: ["pluie moderee", "bi-cloud-rain"],
        65: ["pluie fortes", "bi-cloud-rain-heavy"],
        71: ["neige legere", "bi-snow"],
        73: ["neige moderes", "bi-snow"],
        75: ["Neige forte", "bi-snow"],
        80: ["Averses legeres", "bi-cloud-rain"],
        81: ["Averses moderes", "bi-cloud-rain"],
        82: ["Averses violentes", "bi-cloud-lightning-rain"],
        95: ["Orage", "bi-cloud-lightning-rain"],
        96: ["Orage avec grele legere", "bi-cloud-lightning-rain"],
        99: ["orage avec forte grele", "bi-cloud-lightning-rain"]
    };
    return weatherDescription[code] || [
        "Conditions inconnues",
        "bi-question-circle"
    ];
}
function showMessage(text, type = "danger"){
    message.textContent = text;
    message.className =`text-center mb-3 text-${type}`;
}

async function getCityCoordinates(city){
    const url = `${GEOCODING_API}?name=${encodeURIComponent(city)}&count=1&language=fr&format=json`;
    const response = await fetch(url);
    if(!response.ok){
        throw new Error("Impossible de contacter le service de localisation");
    }
    const data = await response.json();
    if(!data.results || data.results.length === 0){
        throw new Error("ville introuvable verifiez son orthographe");
    }
    return data.results[0];
}

async function getWeather(latitude, longitude)
{
    const url = `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}` + `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m` + `&timezone=auto`;
    const response = await fetch(url);
    if(!response.ok){
        throw new Error("Impossible de recuperer les donnees meteo");
    }
    return await response.json();
}

function displayWeather(city, weather){
    const current = weather.current;
    const [description, icon] = getWeatherDescription(current.weather_code);

    document.getElementById("cityName").textContent = `${city.Name}, ${city.country}`;
    document.getElementById("currentDate").textContent = new Date().toLocaleString("fr-FR", {
        timeZone: weather.timezone,
        dateStyle: "full",
        timeStyle:"short"
    });
    document.getElementById("temperature").textContent = `${current.temperature_2m} C`;
    document.getElementById("weatherDescription").textContent = description;
    
    const weatherIcon = document.getElementById('weatherIcon');
    weatherIcon.className = `bi ${icon}`;
    document.getElementById("feelsLike").textContent = `${current.apparent_temperature} C`;
    document.getElementById("humidity").textContent = `${current.relative_humidity_2m} %`;

    document.getElementById("windSpeed").textContent = `${current.wind_speed_10m}km/h`;
    document.getElementById("cloudCover").textContent = `${current.cloud_cover}%`;
    document.getElementById("coordinates").textContent = `Latitude : ${city.latitude} | Longitude : ${city.longitude}`;
    if(current.is_day === 0 && current.weather_code === 0){
        weatherIcon.className = "bi bi-moon-stars"
    }

    weatherResult.classList.remove("d-none");
}

weatherForm.addEventListener("submit", async function(event){
    event.preventDefault();
    const city = cityInput.value.trim();
    if(!city){
        showMessage("veuillez saisir une ville.");
        return;
    }
    message.textContent = "";
    weatherResult.classList.add("d-none");
    loader.classList.remove("d-none");
    try{
        const cityData = await getCityCoordinates(city);
        const latitude = cityData.latitude;
        const longitude = cityData.longitude;

        const weatherData = await getWeather(
            latitude,
            longitude
        );
        displayWeather(cityData, weatherData);
    } catch(error){
        showMessage(error.message);
    }finally{
        loader.classList.add("d-none");
    }
});
//document.getElementById("currentDate").textContent = new Date().toLocaleString("fr-FR")