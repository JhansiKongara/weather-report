import React, { useState, useEffect } from 'react';
import { Search, MapPin, Wind, Droplets, Thermometer, Sun, Cloud, CloudRain, CloudSnow, CloudLightning, CloudDrizzle, AlignJustify } from 'lucide-react';
import './Weather.css';

const Weather = () => {
    const [city, setCity] = useState('');
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // WMO Weather interpretation codes
    const getWeatherIcon = (code) => {
        if (code === 0) return <Sun size={64} className="weather-icon clear" />;
        if (code >= 1 && code <= 3) return <Cloud size={64} className="weather-icon cloudy" />;
        if (code >= 45 && code <= 48) return <AlignJustify size={64} className="weather-icon fog" />;
        if (code >= 51 && code <= 55) return <CloudDrizzle size={64} className="weather-icon drizzle" />;
        if (code >= 61 && code <= 67) return <CloudRain size={64} className="weather-icon rain" />;
        if (code >= 71 && code <= 77) return <CloudSnow size={64} className="weather-icon snow" />;
        if (code >= 80 && code <= 82) return <CloudRain size={64} className="weather-icon showers" />;
        if (code >= 95 && code <= 99) return <CloudLightning size={64} className="weather-icon storm" />;
        return <Cloud size={64} className="weather-icon default" />;
    };

    const getWeatherDescription = (code) => {
        const codes = {
            0: 'Clear Sky',
            1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
            45: 'Fog', 48: 'Depositing Rime Fog',
            51: 'Light Drizzle', 53: 'Moderate Drizzle', 55: 'Dense Drizzle',
            61: 'Slight Rain', 63: 'Moderate Rain', 65: 'Heavy Rain',
            71: 'Slight Snow Fall', 73: 'Moderate Snow Fall', 75: 'Heavy Snow Fall',
            95: 'Thunderstorm', 96: 'Thunderstorm & Hail', 99: 'Thunderstorm & Heavy Hail'
        };
        return codes[code] || 'Unknown';
    };

    const fetchWeather = async (e) => {
        if(e) e.preventDefault();
        if (!city.trim()) return;

        setLoading(true);
        setError(null);
        setWeatherData(null);

        try {
            // 1. Geocoding
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
            const geoData = await geoRes.json();

            if (!geoData.results || geoData.results.length === 0) {
                throw new Error('City not found. Please try again.');
            }

            const { latitude, longitude, name, country } = geoData.results[0];

            // 2. Weather Data
            const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`);
            const data = await weatherRes.json();

            setWeatherData({
                name,
                country,
                temp: data.current.temperature_2m,
                feels_like: data.current.apparent_temperature,
                humidity: data.current.relative_humidity_2m,
                wind_speed: data.current.wind_speed_10m,
                code: data.current.weather_code,
            });

        } catch (err) {
            setError(err.message || "Failed to fetch weather data.");
        } finally {
            setLoading(false);
        }
    };

    // Construct a nice date string
    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="weather-container">
            <h1 className="app-title">Weather Report</h1>
            
            <form onSubmit={fetchWeather} className="search-bar">
                <input 
                    type="text" 
                    placeholder="Enter City Name (e.g., Hyderabad, London)" 
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                />
                <button type="submit" disabled={loading}>
                    <Search size={20} />
                </button>
            </form>

            {loading && <div className="loader">Searching worldwide...</div>}
            
            {error && <div className="error-msg">{error}</div>}

            {weatherData && (
                <div className="weather-card">
                    <div className="card-header">
                        <div className="location">
                            <MapPin size={24} />
                            <h2>{weatherData.name}, {weatherData.country}</h2>
                        </div>
                        <div className="date">{today}</div>
                    </div>

                    <div className="main-weather">
                        <div className="icon-container">
                            {getWeatherIcon(weatherData.code)}
                            <p className="weather-desc">{getWeatherDescription(weatherData.code)}</p>
                        </div>
                        <div className="temperature">
                            {Math.round(weatherData.temp)}<span className="unit">°C</span>
                        </div>
                    </div>

                    <div className="weather-details">
                        <div className="detail-item">
                            <Thermometer size={20} />
                            <span>Feels Like</span>
                            <strong>{Math.round(weatherData.feels_like)}°C</strong>
                        </div>
                        <div className="detail-item">
                            <Droplets size={20} />
                            <span>Humidity</span>
                            <strong>{weatherData.humidity}%</strong>
                        </div>
                        <div className="detail-item">
                            <Wind size={20} />
                            <span>Wind Speed</span>
                            <strong>{weatherData.wind_speed} km/h</strong>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Weather;
