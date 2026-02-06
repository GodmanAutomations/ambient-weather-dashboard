import axios from 'axios';

export interface WeatherData {
    macAddress: string;
    lastData: {
        tempf: number;
        feelsLike: number;
        humidity: number;
        windspeedmph: number;
        windgustmph: number;
        winddir: number;
        hourlyrainin: number;
        dailyrainin: number;
        baromrelin: number;
        uv: number;
        solarradiation: number;
        tempinf: number;
        humidityin: number;
        dateutc: number;
        dewPoint: number;
        [key: string]: unknown;
    };
    info: {
        name: string;
        location: string;
        [key: string]: unknown;
    };
}

export interface PoolVerdict {
    isGo: boolean;
    checks: {
        temp: { ok: boolean; value: number; limit: number };
        wind: { ok: boolean; value: number; limit: number };
        rain: { ok: boolean; value: number; limit: number };
    };
}

const MIN_TEMP_F = 50.0;
const MAX_GUST_MPH = 15.0;
const MAX_RAIN_TOLERANCE_IN = 0.005;

export const fetchWeather = async (): Promise<WeatherData> => {
    const response = await axios.get('http://localhost:3001/api/weather');
    return response.data;
};

export const evaluatePoolConditions = (data: WeatherData['lastData']): PoolVerdict => {
    const tempOk = data.tempf >= MIN_TEMP_F;
    const windOk = data.windgustmph < MAX_GUST_MPH;
    const rainOk = data.dailyrainin < MAX_RAIN_TOLERANCE_IN;

    return {
        isGo: tempOk && windOk && rainOk,
        checks: {
            temp: { ok: tempOk, value: data.tempf, limit: MIN_TEMP_F },
            wind: { ok: windOk, value: data.windgustmph, limit: MAX_GUST_MPH },
            rain: { ok: rainOk, value: data.dailyrainin, limit: MAX_RAIN_TOLERANCE_IN },
        }
    };
};

export const compassDirection = (deg: number): string => {
    const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return dirs[Math.round((deg % 360) / 22.5) % 16];
};
