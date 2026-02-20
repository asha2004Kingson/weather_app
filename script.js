document.addEventListener("DOMContentLoaded", () => {
    const API_KEY = "8c6ee2666e579cbe3f95bbda55caae96";
    let unit = "metric";
    let mode = "clear", particles = [];

    /* 1. Canvas Setup for Particles */
    const canvas = document.getElementById("fxCanvas");
    const ctx = canvas.getContext("2d");
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener("resize", resize);

    /* 2. UI Element Selection */
    const cityEl = document.getElementById("city");
    const tempEl = document.getElementById("temp");
    const condEl = document.getElementById("condition");
    const humEl = document.getElementById("humidity");
    const windEl = document.getElementById("wind");
    const forecastEl = document.getElementById("forecast");
    const cityInput = document.getElementById("cityInput");
    const searchBtn = document.getElementById("searchBtn");
    const lottieWeather = document.getElementById("lottieWeather");
    const unitToggle = document.getElementById("unitToggle");

    /* 3. Initial Load (Geolocation) */
    navigator.geolocation?.getCurrentPosition(
        p => fetchByCoords(p.coords.latitude, p.coords.longitude),
        () => fetchWeather("Chennai")
    );

    /* 4. Fetching Functions */
    async function fetchWeather(city) {
        try {
            const r = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${unit}&appid=${API_KEY}`);
            if (!r.ok) return;
            const w = await r.json();
            updateUI(w);
            fetchForecast(city);
        } catch (err) { console.error("Error:", err); }
    }

    function fetchByCoords(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`)
        .then(r => r.json())
        .then(w => {
            updateUI(w); // Current weather update pannum
            fetchForecast(w.name); // Inga dhaan city name vachi forecast-ah call panrom!
        })
        .catch(err => console.error("Location forecast error:", err));
}
    // This allows the user to just hit Enter instead of clicking Search
cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        if (cityInput.value) fetchWeather(cityInput.value);
    }
});
function performSearch() {
    const cityName = cityInput.value.trim();
    if (cityName) {
        fetchWeather(cityName);
        cityInput.value = ""; 
        cityInput.placeholder = "Search another city..."; // Placeholder-ah update pannum
        cityInput.blur();
    }
}
   searchBtn.onclick = performSearch; 

// Enter key press-kkum ithaiyae call pannunga
cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        performSearch();
    }
});
   function updateUI(w) {
    cityEl.innerText = w.name;
    const currentTemp = Math.round(w.main.temp);
    tempEl.innerText = currentTemp + (unit === "metric" ? "°C" : "°F");
    condEl.innerText = w.weather[0].main;
    humEl.innerText = "Humidity " + w.main.humidity + "%";
    windEl.innerText = "Wind " + w.wind.speed + " km/h";
    
    // --- MUKKIYAMAANA CHANGE ---
    // 1. Intha rendu lines-ah comment pannunga, ithu dhaan blue color-ah force pannuthu
    // setTimeBG(); 
    // applyTempColor(currentTemp);

    // 2. Ippo weather condition-ah namma pudhu theme-ku anupalaam
    const condition = w.weather[0].main;
    updateTheme(condition); 

    const t = condition.toLowerCase();
    if (t.includes("thunder")) mode = "storm";
    else if (t.includes("rain")) mode = "rain";
    else if (t.includes("snow")) mode = "snow";
    else if (t.includes("cloud")) mode = "cloud";
    else mode = "clear";

    setMode(mode);
    setLottie(mode);
}
    /* 6. Live Clock Function */
    function updateClock() {
        const now = new Date();
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        document.getElementById('liveDate').innerText = now.toLocaleDateString('en-US', options);
        document.getElementById('liveTime').innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    setInterval(updateClock, 1000);

    /* 7. Forecast Logic (Fixed Filtering) */
    async function fetchForecast(city) {
        const r = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=${unit}&appid=${API_KEY}`);
        const f = await r.json();
        forecastEl.innerHTML = "";
        const days = {};
        f.list.forEach(d => {
            const day = d.dt_txt.split(" ")[0];
            if (!days[day] && d.dt_txt.includes("12:00")) days[day] = d;
        });
        Object.values(days).slice(0, 5).forEach(d => {
            forecastEl.innerHTML += `
            <div class="forecast-item">
                <b>${new Date(d.dt_txt).toLocaleDateString("en", { weekday: "short" })}</b><br>
                ${Math.round(d.main.temp)}°
            </div>`;
        });
    }

    /* 8. Unit Toggle & Interaction */
    unitToggle.onclick = () => {
        unit = unit === "metric" ? "imperial" : "metric";
        unitToggle.innerText = unit === "metric" ? "°F" : "°C";
        fetchWeather(cityEl.innerText);
    };

    /* 9. Canvas Particle Animation Logic */
    function setMode(m) {
    mode = m; 
    particles = [];
    const count = { rain: 150, storm: 250, cloud: 40, clear: 30 }[m] || 50;
    
    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            // Vivo style: Rain drops should be faster and thinner
            s: m === "rain" ? Math.random() * 10 + 10 : (m === "storm" ? 15 : 1), 
            r: m === "cloud" ? Math.random() * 60 + 20 : (m === "rain" ? 1.2 : 2),
            opacity: Math.random() * 0.5 + 0.2
        });
    }
}
function updateTheme(condition) {
    const body = document.body;
    body.className = ''; // Reset classes
    
    if (condition.includes('Rain')) body.classList.add('weather-rain');
    else if (condition.includes('Cloud')) body.classList.add('weather-clouds');
    else if (condition.includes('Clear')) body.classList.add('weather-clear');
    else if (condition.includes('Storm')) body.classList.add('weather-storm');
    else body.classList.add('weather-default');
}
    function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity || 0.4})`;
        ctx.beginPath();
        
        if (mode === "rain" || mode === "storm") {
            // Thinner rain lines like Vivo
            ctx.rect(p.x, p.y, 1, 20); 
        } else {
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        
        ctx.fill();
        p.y += p.s; // Vertical movement
        
        // If it's clouds, add horizontal movement
        if (mode === "cloud") p.x += 0.5; 

        if (p.y > canvas.height) p.y = -20;
        if (p.x > canvas.width) p.x = -p.r;
    });
    requestAnimationFrame(animate);
}
    animate();

    /* 10. Background & 3D Interaction */
    function setTimeBG() {
        const h = new Date().getHours();
        document.body.className = h < 16 ? "morning" : h < 19 ? "evening" : "night";
    }

    function applyTempColor(temp) {
        document.body.classList.remove("cold", "cool", "warm", "hot");
        if (temp <= 15) document.body.classList.add("cold");
        else if (temp <= 25) document.body.classList.add("cool");
        else if (temp <= 33) document.body.classList.add("warm");
        else document.body.classList.add("hot");
    }

    const card = document.querySelector(".weather-card");
    document.addEventListener("mousemove", e => {
        const x = (window.innerWidth / 2 - e.clientX) / 30;
        const y = (window.innerHeight / 2 - e.clientY) / 30;
        card.style.transform = `rotateY(${x}deg) rotateX(${-y}deg) translateZ(20px)`;
    });

    document.addEventListener("mouseleave", () => {
        card.style.transform = "rotateX(0deg) rotateY(0deg) translateZ(0)";
    });

    /* 11. Lottie Animation Loader */
    function setLottie(type) {
        lottieWeather.innerHTML = "";
        const map = {
            rain: "https://assets10.lottiefiles.com/packages/lf20_rain.json",
            storm: "https://assets10.lottiefiles.com/packages/lf20_thunder.json",
            cloud: "https://assets10.lottiefiles.com/packages/lf20_cloud.json",
            clear: "https://assets10.lottiefiles.com/packages/lf20_sun.json",
            snow: "https://assets10.lottiefiles.com/packages/lf20_snow.json"
        };
        if (!map[type]) return;
        lottie.loadAnimation({
            container: lottieWeather, renderer: "svg",
            loop: true, autoplay: true, path: map[type]
        });
    }
});