import axios from 'axios';

const weatherInstance = axios.create();
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY; 

const weatherApi = {
    getCurrentWeather: async (city) => {
        try {
            const response = await weatherInstance.get(
                `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
            );
            return response.data;
        } catch (error) {
            console.error("Error sa Current Weather:", error);
            throw error;
        }
    },

    getForecast: async (city) => {
        try {
            const response = await weatherInstance.get(
                `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
            );
            return response.data;
        } catch (error) {
            console.error("Error sa Forecast:", error);
            throw error;
        }
    }
};

export default weatherApi;