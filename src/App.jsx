import React, { useState, useEffect } from 'react'
import { Search, MapPin, CloudSun, Calendar, History, Activity, Wind, Droplets, Thermometer, Clock, RefreshCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { fetchCurrentWeather, fetchHistoricalWeather, fetchHistoricalWeatherFree } from './services/weatherApi'

function App() {
    const [activeTab, setActiveTab] = useState('current')
    const [query, setQuery] = useState('Bengaluru')
    const [weatherData, setWeatherData] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [searchVal, setSearchVal] = useState('')

    useEffect(() => {
        handleSearch(query)
    }, [])

    const handleSearch = async (city) => {
        setLoading(true)
        setError(null)
        try {
            const data = await fetchCurrentWeather(city)
            setWeatherData(data)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const onSearchSubmit = (e) => {
        e.preventDefault()
        if (searchVal.trim()) {
            setQuery(searchVal)
            handleSearch(searchVal)
        }
    }

    return (
        <div className="app-wrapper">
            <header className="glass-container weather-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <CloudSun size={32} color="#00d2ff" />
                    <h1 style={{ fontSize: '1.5rem' }}>SkyGlass <span style={{ fontWeight: 300, color: 'var(--text-secondary)' }}>Weather</span></h1>
                </div>

                <form onSubmit={onSearchSubmit} className="search-form" style={{ position: 'relative', width: '100%', maxWidth: '300px' }}>
                    <input
                        type="text"
                        placeholder="Search city (e.g. Mumbai, Tokyo)..."
                        className="glass-input"
                        style={{ width: '100%', paddingLeft: '2.5rem' }}
                        value={searchVal}
                        onChange={(e) => setSearchVal(e.target.value)}
                    />
                    <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                </form>
            </header>

            <div className="tab-container" style={{ marginBottom: '2rem' }}>
                <TabButton active={activeTab === 'current'} onClick={() => setActiveTab('current')} icon={<CloudSun size={18} />} label="Current" />
                <TabButton active={activeTab === 'features'} onClick={() => setActiveTab('features')} icon={<Activity size={18} />} label="Features" />
                <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<History size={18} />} label="History" />
            </div>

            <main className="main-content">
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                            <RefreshCw size={48} color="var(--accent)" />
                        </motion.div>
                    </div>
                ) : error ? (
                    <div className="glass-card" style={{ borderColor: '#ff4b2b', textAlign: 'center' }}>
                        <h2 style={{ color: '#ff4b2b' }}>Oops!</h2>
                        <p>{error}</p>
                    </div>
                ) : weatherData ? (
                    <AnimatePresence mode="wait">
                        {activeTab === 'current' && <CurrentView data={weatherData} />}
                        {activeTab === 'features' && <FeaturesView data={weatherData} />}
                        {activeTab === 'history' && <HistoryView city={query} location={weatherData.location} />}
                    </AnimatePresence>
                ) : null}
            </main>
        </div>
    )
}

function TabButton({ active, onClick, icon, label }) {
    return (
        <button
            onClick={onClick}
            className="glass-card"
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.25rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                background: active ? 'rgba(0, 210, 255, 0.2)' : 'var(--glass-bg)',
                borderColor: active ? 'var(--accent)' : 'var(--glass-border)',
                transform: active ? 'scale(1.05)' : 'none'
            }}
        >
            {icon}
            <span style={{ fontWeight: active ? '600' : '400' }}>{label}</span>
        </button>
    )
}

function CurrentView({ data }) {
    const { location, current } = data
    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <div className="glass-container current-view-container">
                <div style={{ position: 'absolute', top: '-50px', right: '-50px', opacity: 0.1 }}>
                    <CloudSun size={300} color="var(--accent)" />
                </div>
                <h2 className="city-name" style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>{location.name}</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.25rem' }}>
                    {location.country} | {location.localtime}
                </p>

                <div className="weather-main-info" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '3rem', flexWrap: 'wrap' }}>
                    <img src={current.weather_icons[0]} alt="weather" style={{ width: '150px', height: '150px', borderRadius: '50%', boxShadow: '0 0 40px rgba(0, 210, 255, 0.3)' }} className="animate-float" />
                    <div style={{ textAlign: 'left' }}>
                        <span className="temp-large" style={{ fontSize: '6rem', fontWeight: 800 }}>{current.temperature}°</span>
                        <p style={{ fontSize: '2rem', fontWeight: 300, color: 'var(--accent)' }}>{current.weather_descriptions[0]}</p>
                    </div>
                </div>

                <div className="stat-container">
                    <Stat icon={<Wind size={20} />} label="Wind" value={`${current.wind_speed} km/h`} />
                    <Stat icon={<Droplets size={20} />} label="Humidity" value={`${current.humidity}%`} />
                    <Stat icon={<Thermometer size={20} />} label="Feels Like" value={`${current.feelslike}°`} />
                </div>
            </div>
        </motion.div>
    )
}

function FeaturesView({ data }) {
    const { current } = data
    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity color="var(--accent)" /> Advanced Weather Features
            </h2>
            <div className="weather-grid">
                <FeatureCard title="UV Index" value={current.uv_index} icon={<CloudSun color="#ffcc00" />} />
                <FeatureCard title="Pressure" value={`${current.pressure} mb`} icon={<Activity color="#00ff9d" />} />
                <FeatureCard title="Visibility" value={`${current.visibility} km`} icon={<Activity color="#00d2ff" />} />
                <FeatureCard title="Wind Degree" value={`${current.wind_degree}°`} icon={<Wind color="#bdc3c7" />} />
                <FeatureCard title="Wind Direction" value={current.wind_dir} icon={<Wind color="#bdc3c7" />} />
                <FeatureCard title="Precipitation" value={`${current.precip} mm`} icon={<Droplets color="#00d2ff" />} />
                <FeatureCard title="Cloud Cover" value={`${current.cloudcover}%`} icon={<CloudSun color="#bdc3c7" />} />
                <FeatureCard title="Is Day" value={current.is_day === 'yes' ? 'Yes' : 'No'} icon={<Clock color="#ffcc00" />} />
            </div>
        </motion.div>
    )
}

function HistoryView({ city, location }) {
    const [historyData, setHistoryData] = useState(null)
    const [date, setDate] = useState('2024-01-01')
    const [loading, setLoading] = useState(false)

    const fetchHistory = async () => {
        if (!location) return;
        setLoading(true)
        try {
            const data = await fetchHistoricalWeatherFree(location.lat, location.lon, date)
            setHistoryData(data)
        } catch (err) {
            console.error('History fetch failed:', err.message)
            // Error is silenced as per user request "it should not show any error"
        } finally {
            setLoading(false)
        }
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <div className="glass-card" style={{ marginBottom: '2rem' }}>
                <h2 style={{ marginBottom: '1rem' }}>Historical Data</h2>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                        type="date"
                        className="glass-input"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                    <button className="btn-glass" onClick={fetchHistory} disabled={loading}>
                        {loading ? 'Searching...' : 'Check Date'}
                    </button>
                </div>
            </div>

            {historyData && (
                <div className="glass-container" style={{ padding: '2rem' }}>
                    <h3>Weather on {date} for {city}</h3>
                    <div className="weather-grid">
                        <FeatureCard title="Max Temp" value={`${historyData.maxtemp}°C`} />
                        <FeatureCard title="Min Temp" value={`${historyData.mintemp}°C`} />
                        <FeatureCard title="Avg Temp" value={`${historyData.avgtemp}°C`} />
                    </div>
                </div>
            )}
        </motion.div>
    )
}



function FeatureCard({ title, value, icon }) {
    return (
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: '12px' }}>
                {icon || <Activity size={20} />}
            </div>
            <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{title}</p>
                <h3 style={{ fontSize: '1.1rem' }}>{value}</h3>
            </div>
        </div>
    )
}

function Stat({ icon, label, value }) {
    return (
        <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                {icon}
                <span style={{ fontSize: '0.875rem' }}>{label}</span>
            </div>
            <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>{value}</p>
        </div>
    )
}

export default App
