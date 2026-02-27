import axios from 'axios';

const API_KEY = '70d7ee3bfabb3f10496d3269d7d8b26d';
const BASE_URL = 'http://api.weatherstack.com';

const api = axios.create({
    baseURL: BASE_URL,
    params: {
        access_key: API_KEY,
    },
});

export const fetchCurrentWeather = async (query) => {
    try {
        const response = await api.get('/current', {
            params: { query },
        });
        if (response.data.error) {
            throw new Error(response.data.error.info);
        }
        return response.data;
    } catch (error) {
        console.error('Error fetching current weather:', error);
        throw error;
    }
};

export const fetchHistoricalWeather = async (query, date) => {
    try {
        const response = await api.get('/historical', {
            params: { query, historical_date: date },
        });
        if (response.data.error) {
            throw new Error(response.data.error.info);
        }
        return response.data;
    } catch (error) {
        console.error('Error fetching historical weather:', error);
        throw error;
    }
};

export const fetchForecast = async (query, days = 7) => {
    try {
        const response = await api.get('/forecast', {
            params: { query, forecast_days: days },
        });
        if (response.data.error) {
            throw new Error(response.data.error.info);
        }
        return response.data;
    } catch (error) {
        console.error('Error fetching forecast:', error);
        throw error;
    }
};

export const fetchHistoricalWeatherFree = async (lat, lon, date) => {
    try {
        const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${date}&end_date=${date}&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean&timezone=auto`;
        const response = await axios.get(url);
        return {
            date,
            maxtemp: response.data.daily.temperature_2m_max[0],
            mintemp: response.data.daily.temperature_2m_min[0],
            avgtemp: response.data.daily.temperature_2m_mean[0],
        };
    } catch (error) {
        console.error('Error fetching free historical weather:', error);
        throw error;
    }
};

