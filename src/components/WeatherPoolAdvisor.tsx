import React from 'react';
import { ShieldAlert, Info, AlertTriangle, AlertOctagon } from 'lucide-react';
import type { PoolAdvisory } from '../services/poolService';
import { getWeatherAdvisories } from '../services/poolService';
import type { WeatherData } from '../services/weatherService';

interface Props {
  weather: WeatherData;
}

const severityConfig = {
  info: { icon: Info, color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.1)', border: 'rgba(56, 189, 248, 0.2)' },
  warning: { icon: AlertTriangle, color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.1)', border: 'rgba(251, 191, 36, 0.2)' },
  alert: { icon: AlertOctagon, color: '#f87171', bg: 'rgba(248, 113, 113, 0.1)', border: 'rgba(248, 113, 113, 0.2)' },
};

const WeatherPoolAdvisor: React.FC<Props> = ({ weather }) => {
  const advisories: PoolAdvisory[] = getWeatherAdvisories(weather.lastData);

  return (
    <div className="pool-section">
      <div className="section-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldAlert size={20} />
          <h3>Weather Advisories for Pools</h3>
        </div>
        <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
          Based on live weather data
        </span>
      </div>

      <div className="advisory-list">
        {advisories.map((adv, i) => {
          const cfg = severityConfig[adv.severity];
          const Icon = cfg.icon;
          return (
            <div
              key={i}
              className="glass-card advisory-card"
              style={{ borderLeft: `3px solid ${cfg.color}`, background: cfg.bg }}
            >
              <div className="advisory-header">
                <Icon size={20} color={cfg.color} />
                <strong style={{ color: cfg.color }}>{adv.title}</strong>
              </div>
              <p className="advisory-detail">{adv.detail}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeatherPoolAdvisor;
