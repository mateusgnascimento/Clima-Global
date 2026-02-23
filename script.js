// ==========================================
// 1. COLOQUE SUAS CHAVES AQUI
// ==========================================
const weatherApiKey = '4f5b649325a8161b07b21502515474fb';
const unsplashAccessKey = 'WZYaZA5b4RDO_VWcueHFD6iVi4haBN448PjQBXslk8U';

// ==========================================
// Seleção de Elementos
// ==========================================
const form = document.getElementById('weatherForm');
const input = document.getElementById('countryInput');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');
const loading = document.getElementById('loading');
const bgContainer = document.getElementById('bgImageContainer');

const uiLocation = document.getElementById('locationName');
const uiTemperature = document.getElementById('temperature');
const uiCondition = document.getElementById('weatherCondition');
const uiHumidity = document.getElementById('humidity');
const uiWindSpeed = document.getElementById('windSpeed');

// ==========================================
// Funções
// ==========================================
async function fetchBackgroundImage(query) {
    const url = `https://api.unsplash.com/search/photos?query=${query}&client_id=${unsplashAccessKey}&orientation=landscape&per_page=1`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            console.log("✅ Imagem encontrada no Unsplash!"); // Aviso no console
            return data.results[0].urls.regular;
        } else {
            console.log("⚠️ Nenhuma imagem encontrada para:", query);
            return null;
        }
    } catch (error) {
        console.error("❌ Erro na API do Unsplash. Verifique sua chave!", error);
        return null; 
    }
}

async function fetchWeather(query) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${weatherApiKey}&units=metric&lang=pt_br`;
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('Local não encontrado');
        const data = await response.json();
        
        return {
            cleanLocationName: `${data.name}, ${data.sys.country}`, 
            location: `${data.name}, ${data.sys.country}`,
            temperature: Math.round(data.main.temp),
            condition: data.weather[0].description,
            humidity: `${data.main.humidity}%`,
            windSpeed: `${Math.round(data.wind.speed * 3.6)} km/h` 
        };
    } catch (error) {
        throw error;
    }
}

async function updateUI(weatherData) {
    uiLocation.textContent = weatherData.location;
    uiTemperature.textContent = weatherData.temperature;
    uiCondition.textContent = weatherData.condition;
    uiHumidity.textContent = weatherData.humidity;
    uiWindSpeed.textContent = weatherData.windSpeed;

    const imageUrl = await fetchBackgroundImage(weatherData.cleanLocationName);
    if (imageUrl) {
        bgContainer.style.backgroundImage = `url('${imageUrl}')`;
    } else {
        bgContainer.style.backgroundImage = 'none';
    }

    loading.hidden = true;
    errorMessage.hidden = true;
    weatherCard.hidden = false;
}

function showError() {
    loading.hidden = true;
    weatherCard.hidden = true;
    errorMessage.hidden = false;
    bgContainer.style.backgroundImage = 'none';
}

// ==========================================
// Eventos
// ==========================================
form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;

    weatherCard.hidden = true;
    errorMessage.hidden = true;
    loading.hidden = false;

    try {
        const weatherData = await fetchWeather(query);
        await updateUI(weatherData);
    } catch (error) {
        showError();
    }
});