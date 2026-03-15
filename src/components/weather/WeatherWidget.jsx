import React, { useState, useEffect } from 'react';
import weatherApi from '../services/weatherApi';
import { Search, MapPin, Droplets, Wind, Gauge, Eye, AlertCircle } from 'lucide-react';

const WeatherWidget = ({ onCityChange }) => {
    const [weather, setWeather] = useState(null);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchWeather = async (cityName) => {
        if (!cityName) return;
        setLoading(true);
        setError(null);
        try {
            const data = await weatherApi.getCurrentWeather(cityName);
            setWeather(data);
            if (onCityChange) onCityChange(cityName);
        } catch (err) {
            setError(`City "${cityName}" not found. Please check the spelling and try again.`);
            setWeather(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchWeather('Tagum'); }, []);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (search.trim()) fetchWeather(search.trim());
    };

    return (
        <div className="weather-container-dark">
            <div className="weather-header-row">
                <div>
                    <h4 className="weather-title">Weather Forecast</h4>
                    <p className="weather-subtitle">Live conditions & 5-day outlook</p>
                </div>
                <div className="weather-icon-sun">☀️</div>
            </div>

            {/* SEARCH BAR */}
            <form onSubmit={handleSearchSubmit} className="weather-search-row">
                <div className="search-input-wrapper">
                    <input
                        type="text"
                        placeholder="Search city..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            if (error) setError(null); 
                        }}
                    />
                </div>
                <button type="submit" className="search-btn-blue" disabled={loading}>
                    <Search size={18} color="white" />
                </button>
                <button type="button" className="location-btn-grey">
                    <MapPin size={18} color="#ff6b6b" />
                </button>
            </form>

            {error && (
                <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    background: 'rgba(239, 68, 68, 0.12)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '12px',
                    padding: '12px 14px',
                    marginBottom: '4px',
                }}>
                    <AlertCircle size={16} color="#f87171" style={{ flexShrink: 0, marginTop: '1px' }} />
                    <p style={{ margin: 0, fontSize: '12px', color: '#fca5a5', lineHeight: 1.5 }}>
                        {error}
                    </p>
                </div>
            )}

            {/* LOADING */}
            {loading && (
                <div style={{ textAlign: 'center', padding: '20px 0', color: '#a5b4fc', fontSize: '13px' }}>
                    Loading...
                </div>
            )}

            {/* MAIN WEATHER DISPLAY */}
            {weather && !loading && (
                <div className="current-weather-glass">
                    <div className="weather-main-info">
                        <div className="text-group">
                            <p className="location-text">{weather.name}, {weather.sys.country}</p>
                            <h2 className="temp-display">{Math.round(weather.main.temp)}°C</h2>
                            <p className="weather-desc">{weather.weather[0].description}</p>
                            <p className="feels-like">Feels like {Math.round(weather.main.feels_like)}°C</p>
                        </div>
                        <div className="weather-image-box">
                            <img src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`} alt="weather" />
                        </div>
                    </div>

                    {/* STATS GRID */}
                    <div className="weather-stats-grid">
                        <div className="stat-item">
                            <Droplets size={18} color="#4fd1f9" />
                            <p>{weather.main.humidity}%</p>
                            <span>Humidity</span>
                        </div>
                        <div className="stat-item">
                            <Wind size={18} color="#ffffff" />
                            <p>{weather.wind.speed} km/h</p>
                            <span>Wind</span>
                        </div>
                        <div className="stat-item">
                            <Gauge size={18} color="#4fd1f9" />
                            <p>{weather.main.pressure} hPa</p>
                            <span>Pressure</span>
                        </div>
                        <div className="stat-item">
                            <Eye size={18} color="#ff6b6b" />
                            <p>{(weather.visibility / 1000).toFixed(1)} km</p>
                            <span>Visibility</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WeatherWidget;