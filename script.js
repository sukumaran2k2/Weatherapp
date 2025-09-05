 const API_KEY = "b0df35b0c5dc8928f68639478a7000f8"; // ← replace me

      const cityInput = document.getElementById("cityInput");
      const searchBtn = document.getElementById("searchBtn");
      const geoBtn = document.getElementById("geoBtn");

      const loader = document.getElementById("loader");
      const errorBox = document.getElementById("errorBox");

      const weatherCard = document.getElementById("weatherCard");
      const wIcon = document.getElementById("wIcon");
      const wTemp = document.getElementById("wTemp");
      const wDesc = document.getElementById("wDesc");
      const wCity = document.getElementById("wCity");
      const wWind = document.getElementById("wWind");
      const wHumidity = document.getElementById("wHumidity");
      const wFeels = document.getElementById("wFeels");

      const adviceList = document.getElementById("adviceList");
      const adviceBadges = document.getElementById("adviceBadges");

      function showLoader(show) {
        loader.style.display = show ? "flex" : "none";
      }
      function showError(msg) {
        errorBox.textContent = msg || "Something went wrong.";
        errorBox.style.display = "block";
      }
      function hideError() {
        errorBox.style.display = "none";
      }

      function kToC(k) {
        return k - 273.15;
      }
      function msToKmh(ms) {
        return ms * 3.6;
      }

      function openWeatherIcon(iconId) {
        return `https://openweathermap.org/img/wn/${iconId}@2x.png`;
      }

      async function fetchByCity(city) {
        showLoader(true);
        hideError();
        try {
          const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
              city
            )}&appid=${API_KEY}`
          );
          const data = await res.json();
          if (!res.ok || String(data.cod) !== "200") {
            throw new Error(data.message || "API error");
          }
          updateUI(data);
        } catch (err) {
          showError("Sorry, location not found or API error.");
          console.error(err);
        } finally {
          showLoader(false);
        }
      }

      async function fetchByCoords(lat, lon) {
        showLoader(true);
        hideError();
        try {
          const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}`
          );
          const data = await res.json();
          if (!res.ok || String(data.cod) !== "200") {
            throw new Error(data.message || "API error");
          }
          updateUI(data);
        } catch (err) {
          showError("Could not get your location weather.");
          console.error(err);
        } finally {
          showLoader(false);
        }
      }

      function updateUI(data) {
        const tempC = Math.round(kToC(data.main.temp));
        const feelsC = Math.round(kToC(data.main.feels_like));
        const desc = data.weather?.[0]?.description || "";
        const main = data.weather?.[0]?.main || "";
        const icon = data.weather?.[0]?.icon || "01d";
        const city = data.name;
        const windKmh = msToKmh(data.wind?.speed || 0);
        const humidity = data.main?.humidity ?? 0;
        const isRaining =
          ["Rain", "Drizzle", "Thunderstorm"].includes(main) ||
          Boolean(data.rain);
        const isSnow = main === "Snow";

        wIcon.src = openWeatherIcon(icon);
        wIcon.alt = desc;
        wTemp.textContent = `${tempC}°C`;
        wDesc.textContent = desc;
        wCity.textContent = `City: ${city}`;
        wWind.textContent = `Wind: ${windKmh.toFixed(0)} km/h`;
        wHumidity.textContent = `Humidity: ${humidity}%`;
        wFeels.textContent = `Feels like: ${feelsC}°C`;

        weatherCard.style.visibility = "visible";

        // Outfit logic
        const advice = getOutfitAdvice({
          tempC,
          feelsC,
          main,
          windKmh,
          humidity,
          isRaining,
          isSnow,
        });
        renderAdvice(advice);
      }

      function renderAdvice(advice) {
        // badges
        adviceBadges.innerHTML = "";
        adviceBadges.style.display = "block";
        advice.badges.forEach((b) => {
          const span = document.createElement("span");
          span.className = "badge " + b.type;
          span.textContent = b.text;
          adviceBadges.appendChild(span);
        });

        // list
        adviceList.innerHTML = "";
        advice.items.forEach((line) => {
          const li = document.createElement("li");
          li.textContent = line;
          adviceList.appendChild(li);
        });
      }

      function getOutfitAdvice({
        tempC,
        feelsC,
        main,
        windKmh,
        humidity,
        isRaining,
        isSnow,
      }) {
        const items = [];
        const badges = [];

        // Base on feels-like temperature
        if (feelsC >= 32) {
          badges.push({ text: "Very Hot", type: "bad" });
          items.push(
            "Lightweight T‑shirt or tank; breathable fabrics (cotton/linen)."
          );
          items.push(
            "Shorts or airy trousers; sandals or breathable sneakers."
          );
          items.push(
            "Cap/hat 🧢 and sunglasses 🕶️; carry water and use sunscreen (SPF 30+)."
          );
        } else if (feelsC >= 24) {
          badges.push({ text: "Warm", type: "good" });
          items.push("T‑shirt or polo; chinos/jeans/shorts.");
          items.push("Optional light overshirt in A/C or evenings.");
          items.push("Cap/hat and sunscreen if sunny.");
        } else if (feelsC >= 16) {
          badges.push({ text: "Mild", type: "good" });
          items.push("Long‑sleeve tee or light sweater; jeans or trousers.");
          items.push("Bring a light jacket for the evening.");
        } else if (feelsC >= 8) {
          badges.push({ text: "Cool", type: "warn" });
          items.push("Sweater or hoodie + light/medium jacket.");
          items.push("Closed shoes; consider scarf if you feel cold easily.");
        } else if (feelsC >= 0) {
          badges.push({ text: "Cold", type: "warn" });
          items.push(
            "Warm coat + sweater; insulated pants or thermal base layer."
          );
          items.push("Gloves 🧤 and beanie 🧣 recommended.");
        } else {
          badges.push({ text: "Freezing", type: "bad" });
          items.push("Heavy winter coat (down or insulated) + thermal layers.");
          items.push("Insulated boots, gloves, scarf, and beanie.");
        }

        // Conditions
        if (isRaining) {
          badges.push({ text: "Rain", type: "warn" });
          items.push("Waterproof jacket or umbrella ☔; waterproof shoes.");
        }
        if (isSnow) {
          badges.push({ text: "Snow", type: "bad" });
          items.push(
            "Insulated waterproof boots; warm gloves and layered socks."
          );
        }
        if (["Clear"].includes(main) && feelsC >= 25) {
          items.push(
            "Extra tip: high UV is likely — sunscreen and sunglasses."
          );
        }
        if (windKmh >= 30) {
          badges.push({ text: "Windy", type: "warn" });
          items.push("Windbreaker or snug jacket; secure loose hats.");
        }
        if (humidity >= 80 && feelsC >= 24) {
          badges.push({ text: "Humid", type: "warn" });
          items.push(
            "Choose sweat‑wicking fabrics; carry water and consider anti‑chafe balm."
          );
        }

        // Keep unique-ish suggestions
        const dedup = Array.from(new Set(items));

        return { badges, items: dedup };
      }

      // Events
      searchBtn.addEventListener("click", () => {
        const v = cityInput.value.trim();
        if (v) fetchByCity(v);
      });
      cityInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const v = cityInput.value.trim();
          if (v) fetchByCity(v);
        }
      });
      geoBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
          showError("Geolocation not supported on this device.");
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => fetchByCoords(pos.coords.latitude, pos.coords.longitude),
          (err) => showError("Permission denied for location.")
        );
      });

      // Optional: try geolocation on load once
      window.addEventListener("load", () => {
        // Comment this block if you don't want auto-try on load
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => fetchByCoords(pos.coords.latitude, pos.coords.longitude),
            () => {} // silent fail
          );
        }
      });