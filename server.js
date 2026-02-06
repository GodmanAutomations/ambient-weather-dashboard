import express from 'express';
import axios from 'axios';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const API_URL = "https://rt.ambientweather.net/v1/devices";
const API_KEY = "82a89cd0d2d64a4193b4a3e7672ddae1600493debb1a48c8986570ac5778c262";
const APP_KEY = "2c60c971ff0e4a418de0b36d7f8cd3f8368b0c799e2d449fb13f46b6b9e448ba";
const DEVICE_MAC = "24:D7:EB:DA:EA:C6";

app.get('/api/weather', async (req, res) => {
    try {
        const response = await axios.get(API_URL, {
            params: {
                applicationKey: APP_KEY,
                apiKey: API_KEY
            }
        });

        // Find our specific device
        const device = response.data.find(d => d.macAddress.toLowerCase() === DEVICE_MAC.toLowerCase());

        if (!device) {
            return res.status(404).json({ error: 'Device not found' });
        }

        res.json(device);
    } catch (error) {
        console.error('Error fetching weather data:', error.message);
        res.status(500).json({ error: 'Failed to fetch weather data' });
    }
});

app.listen(PORT, () => {
    console.log(`Proxy server running on http://localhost:${PORT}`);
});
