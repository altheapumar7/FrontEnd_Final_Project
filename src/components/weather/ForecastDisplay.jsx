import React, { useState, useEffect } from 'react';
import weatherApi from '../services/weatherApi';

const ForecastDisplay = ({ city = 'Tagum' }) => {
    const [forecast, setForecast] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const getFiveDayData = async () => {
            setLoading(true);
            try {
                const data = await weatherApi.getForecast(city);

                
                const todayStr = new Date().toLocaleDateString('en-CA'); 

                // Group entries by date
                const groupedByDate = {};
                data.list.forEach(item => {
                    const itemDate = item.dt_txt.split(" ")[0]; // "YYYY-MM-DD"
                    if (!groupedByDate[itemDate]) {
                        groupedByDate[itemDate] = [];
                    }
                    groupedByDate[itemDate].push(item);
                });

                const dailyData = Object.entries(groupedByDate)
                    .slice(0, 5) 
                    .map(([date, entries]) => {
                        if (date === todayStr) {
                            const noon = entries.find(e => e.dt_txt.includes("12:00:00"));
                            return noon || entries[0];
                        }
                    
                        const noon = entries.find(e => e.dt_txt.includes("12:00:00"));
                        return noon || entries[Math.floor(entries.length / 2)];
                    });

                setForecast(dailyData);
            } catch (err) {
                console.error("Forecast error:", err);
            } finally {
                setLoading(false);
            }
        };
        getFiveDayData();
    }, [city]);

    if (loading) return <div className="forecast-loading">Loading Forecast...</div>;

    return (
        <div className="forecast-main-container">
            <h4 className="forecast-section-title">5-DAY FORECAST</h4>
            <div className="forecast-scroll-wrapper">
                {forecast.map((item, index) => {
                    const dateObj = new Date(item.dt_txt.replace(" ", "T") + "Z");
                    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
                    const dateNum = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

                    return (
                        <div key={index} className="forecast-item-card">
                            <p className="f-day-label">{index === 0 ? "Today" : dayName}</p>
                            <p className="f-date-sub">{dateNum}</p>

                            <div className="f-icon-box">
                                <img
                                    src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                                    alt="weather-status"
                                />
                            </div>

                            <p className="f-desc-text">{item.weather[0].description}</p>
                            <div className="f-temp-row">
                                <span className="f-temp-max">{Math.round(item.main.temp)}°</span>
                                <span className="f-temp-min">{Math.round(item.main.temp_min - 2)}°</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ForecastDisplay;