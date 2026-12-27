import { useState } from "react";

function App() {

    const [city, setCity] = useState("");
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function getWeather() {

        if (city.trim() === "") {
            setError("Please enter city name");
            return;
        }

        setLoading(true);
        setError("");
        setWeather(null);

        try {

            // Step 1: Find city coordinates

            const cityResponse = await fetch(
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
            );

            if (!cityResponse.ok) {
                throw new Error("City search failed");
            }

            const cityData = await cityResponse.json();

            if (!cityData.results || cityData.results.length === 0) {
                throw new Error("City not found");
            }

            const location = cityData.results[0];

            // Step 2: Get weather

            const weatherResponse = await fetch(
                `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`
            );

            if (!weatherResponse.ok) {
                throw new Error("Weather request failed");
            }

            const weatherData = await weatherResponse.json();

            setWeather({
                city: location.name,
                country: location.country,
                temperature: weatherData.current.temperature_2m,
                humidity: weatherData.current.relative_humidity_2m,
                wind: weatherData.current.wind_speed_10m
            });

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);

        }

    }

    return (

        <div style={{
            textAlign: "center",
            marginTop: "50px"
        }}>

            <h1>Weather Application</h1>

            <input
                type="text"
                placeholder="Enter city name"
                value={city}
                onChange={(e) => setCity(e.target.value)}
            />

            <button onClick={getWeather}>
                Search
            </button>

            {loading && <h3>Loading...</h3>}

            {error && <p>{error}</p>}

            {weather && (

                <div>

                    <h2>
                        {weather.city}, {weather.country}
                    </h2>

                    <h1>{weather.temperature} °C</h1>

                    <p>
                        Humidity: {weather.humidity} %
                    </p>

                    <p>
                        Wind Speed: {weather.wind} km/h
                    </p>

                </div>

            )}

        </div>

    );

}

export default App;
