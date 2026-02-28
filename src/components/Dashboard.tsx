import React, { useEffect, useState } from 'react';
import {
    CloudRain,
    Wind,
    Thermometer,
    Sun,
    Droplets,
    Gauge,
    CheckCircle2,
    AlertCircle,
    MapPin,
    Clock,
    Waves,
    CloudSun
} from 'lucide-react';
import { fetchWeather, evaluatePoolConditions, compassDirection } from '../services/weatherService';
import type { WeatherData, PoolVerdict } from '../services/weatherService';
import PoolChemistry from './PoolChemistry';
import ChemicalCalculator from './ChemicalCalculator';
import ServiceLog from './ServiceLog';
import WeatherPoolAdvisor from './WeatherPoolAdvisor';

type Tab = 'weather' | 'pool';

const Dashboard: React.FC = () => {
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [verdict, setVerdict] = useState<PoolVerdict | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('weather');

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await fetchWeather();
            setWeather(data);
            setVerdict(evaluatePoolConditions(data.lastData));
            setError(null);
        } catch (err) {
            setError('Failed to fetch weather data. Make sure the proxy server is running.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 60000);
        return () => clearInterval(interval);
    }, []);

    if (loading && !weather) {
        return (
            <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <div className="glass-card">
                    <p>Loading weather data...</p>
                </div>
            </div>
        );
    }

    if (error && !weather) {
        return (
            <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <div className="glass-card" style={{ textAlign: 'center' }}>
                    <AlertCircle size={48} color="#f87171" style={{ marginBottom: '1rem' }} />
                    <h3>Connection Error</h3>
                    <p>{error}</p>
                    <button
                        onClick={loadData}
                        style={{ marginTop: '1rem', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', background: '#3b82f6', color: 'white', cursor: 'pointer' }}
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (!weather || !verdict) return null;

    const { lastData, info } = weather;

    return (
        <div className="dashboard-container">
            {/* Hero Header */}
            <div className="glass-card hero-card">
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <MapPin size={18} color="#94a3b8" />
                        <h3 style={{ color: '#94a3b8', fontSize: '1rem' }}>{info.name} • 4845 Shira Dr</h3>
                    </div>
                    <h1 className="temp-large">{lastData.tempf.toFixed(1)}°F</h1>
                    <p style={{ color: '#94a3b8', marginTop: '-0.5rem' }}>
                        Feels like {lastData.feelsLike.toFixed(1)}°F
                    </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div className="status-badge" style={{ marginBottom: '1rem' }}>
                        <div className="glowing-dot"></div>
                        Live Update
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#94a3b8' }}>
                        <Clock size={16} />
                        <span>{new Date(lastData.dateutc).toLocaleTimeString()}</span>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="tab-bar">
                <button
                    className={`tab-btn ${activeTab === 'weather' ? 'tab-active' : ''}`}
                    onClick={() => setActiveTab('weather')}
                >
                    <CloudSun size={18} />
                    Weather
                </button>
                <button
                    className={`tab-btn ${activeTab === 'pool' ? 'tab-active' : ''}`}
                    onClick={() => setActiveTab('pool')}
                >
                    <Waves size={18} />
                    Pool Management
                </button>
            </div>

            {/* Weather Tab */}
            {activeTab === 'weather' && (
                <div className="grid-layout">
                    {/* Pool Liner Status Card */}
                    <div className="glass-card pool-banner">
                        <div style={{ marginBottom: '1.5rem' }}>
                            {verdict.isGo ? (
                                <CheckCircle2 size={64} color="#4ade80" style={{ margin: '0 auto' }} />
                            ) : (
                                <AlertCircle size={64} color="#f87171" style={{ margin: '0 auto' }} />
                            )}
                        </div>
                        <h2 style={{ marginBottom: '0.5rem' }}>Pool Liner Install</h2>
                        <div className={`status-badge ${verdict.isGo ? 'status-go' : 'status-hold'}`} style={{ fontSize: '1.25rem', padding: '0.75rem 2rem' }}>
                            {verdict.isGo ? 'ALL CLEAR' : 'HOLD'}
                        </div>

                        <div className="divider" style={{ margin: '1.5rem 0' }}></div>

                        <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Temperature (≥50°F)</span>
                                <span style={{ color: verdict.checks.temp.ok ? '#4ade80' : '#f87171' }}>{verdict.checks.temp.value.toFixed(1)}°F</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Wind Gusts (&lt;15 mph)</span>
                                <span style={{ color: verdict.checks.wind.ok ? '#4ade80' : '#f87171' }}>{verdict.checks.wind.value.toFixed(1)} mph</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Rainfall (Dry)</span>
                                <span style={{ color: verdict.checks.rain.ok ? '#4ade80' : '#f87171' }}>{verdict.checks.rain.value.toFixed(2)} in</span>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Metrics Card */}
                    <div className="glass-card">
                        <h3>Detailed Metrics</h3>
                        <div className="divider"></div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div className="metric-item">
                                <div className="metric-label"><Wind size={14} style={{ marginRight: '4px' }} /> Wind</div>
                                <div className="metric-value">{lastData.windspeedmph.toFixed(1)} <span style={{ fontSize: '1rem' }}>mph</span></div>
                                <div className="metric-label">From {compassDirection(lastData.winddir)} ({lastData.winddir}°)</div>
                            </div>

                            <div className="metric-item">
                                <div className="metric-label"><Droplets size={14} style={{ marginRight: '4px' }} /> Humidity</div>
                                <div className="metric-value">{lastData.humidity}%</div>
                                <div className="metric-label">Dew Point {lastData.dewPoint?.toFixed(1) || 'N/A'}°F</div>
                            </div>

                            <div className="metric-item">
                                <div className="metric-label"><CloudRain size={14} style={{ marginRight: '4px' }} /> Rainfall</div>
                                <div className="metric-value">{lastData.dailyrainin.toFixed(2)} <span style={{ fontSize: '1rem' }}>in</span></div>
                                <div className="metric-label">Today Total</div>
                            </div>

                            <div className="metric-item">
                                <div className="metric-label"><Gauge size={14} style={{ marginRight: '4px' }} /> Pressure</div>
                                <div className="metric-value">{lastData.baromrelin.toFixed(2)} <span style={{ fontSize: '1rem' }}>inHg</span></div>
                            </div>
                        </div>
                    </div>

                    {/* Indoor & Solar Card */}
                    <div className="glass-card">
                        <h3>Environment</h3>
                        <div className="divider"></div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div className="metric-item">
                                <div className="metric-label"><Thermometer size={14} style={{ marginRight: '4px' }} /> Indoor</div>
                                <div className="metric-value">{lastData.tempinf.toFixed(1)}°F</div>
                                <div className="metric-label">{lastData.humidityin}% humidity</div>
                            </div>

                            <div className="metric-item">
                                <div className="metric-label"><Sun size={14} style={{ marginRight: '4px' }} /> Solar</div>
                                <div className="metric-value">{lastData.solarradiation.toFixed(0)} <span style={{ fontSize: '1rem' }}>W/m²</span></div>
                                <div className="metric-label">UV Index: {lastData.uv}</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Pool Management Tab */}
            {activeTab === 'pool' && (
                <div className="pool-tab-content">
                    <WeatherPoolAdvisor weather={weather} />
                    <ServiceLog />
                    <PoolChemistry />
                    <ChemicalCalculator />
                </div>
            )}
        </div>
    );
};

export default Dashboard;
