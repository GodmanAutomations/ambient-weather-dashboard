// --- Pool Chemistry Types & Ranges ---

export interface ChemistryReading {
  id: string;
  timestamp: number;
  customerName: string;
  poolVolume: number; // gallons
  ph: number;
  freeChlorine: number; // ppm
  totalChlorine: number; // ppm
  alkalinity: number; // ppm
  cya: number; // ppm (cyanuric acid / stabilizer)
  calciumHardness: number; // ppm
  salt?: number; // ppm (for salt pools)
  notes: string;
}

export interface ServiceEntry {
  id: string;
  timestamp: number;
  customerName: string;
  address: string;
  serviceType: ServiceType;
  chemistryId?: string; // link to a chemistry reading
  notes: string;
  completed: boolean;
}

export type ServiceType =
  | 'weekly-maintenance'
  | 'opening'
  | 'closing'
  | 'green-cleanup'
  | 'filter-clean'
  | 'equipment-repair'
  | 'liner-install'
  | 'leak-detection'
  | 'other';

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  'weekly-maintenance': 'Weekly Maintenance',
  'opening': 'Pool Opening',
  'closing': 'Pool Closing',
  'green-cleanup': 'Green Cleanup',
  'filter-clean': 'Filter Clean',
  'equipment-repair': 'Equipment Repair',
  'liner-install': 'Liner Install',
  'leak-detection': 'Leak Detection',
  'other': 'Other',
};

// Ideal ranges for pool chemistry
export interface ChemRange {
  label: string;
  unit: string;
  low: number;
  ideal: [number, number];
  high: number;
}

export const CHEM_RANGES: Record<string, ChemRange> = {
  ph: { label: 'pH', unit: '', low: 7.0, ideal: [7.2, 7.6], high: 8.0 },
  freeChlorine: { label: 'Free Chlorine', unit: 'ppm', low: 0.5, ideal: [1.0, 3.0], high: 5.0 },
  totalChlorine: { label: 'Total Chlorine', unit: 'ppm', low: 0.5, ideal: [1.0, 3.0], high: 5.0 },
  alkalinity: { label: 'Total Alkalinity', unit: 'ppm', low: 60, ideal: [80, 120], high: 180 },
  cya: { label: 'CYA (Stabilizer)', unit: 'ppm', low: 20, ideal: [30, 50], high: 100 },
  calciumHardness: { label: 'Calcium Hardness', unit: 'ppm', low: 150, ideal: [200, 400], high: 500 },
  salt: { label: 'Salt', unit: 'ppm', low: 2700, ideal: [3000, 3500], high: 4000 },
};

export type ChemStatus = 'low' | 'ideal' | 'high';

export function getChemStatus(key: string, value: number): ChemStatus {
  const range = CHEM_RANGES[key];
  if (!range) return 'ideal';
  if (value < range.ideal[0]) return 'low';
  if (value > range.ideal[1]) return 'high';
  return 'ideal';
}

export function getChemColor(status: ChemStatus): string {
  switch (status) {
    case 'low': return '#fbbf24'; // amber
    case 'ideal': return '#4ade80'; // green
    case 'high': return '#f87171'; // red
  }
}

// --- Chemical Dosing Calculations ---
// Standard dosing per 10,000 gallons

export interface DoseResult {
  chemical: string;
  amount: string;
  action: string;
}

export function calculateDoses(
  poolGallons: number,
  current: Partial<ChemistryReading>
): DoseResult[] {
  const doses: DoseResult[] = [];
  const factor = poolGallons / 10000;

  // pH adjustment
  if (current.ph !== undefined) {
    if (current.ph < 7.2) {
      const oz = Math.ceil((7.4 - current.ph) * 6 * factor); // ~6 oz soda ash per 0.1 pH per 10k
      doses.push({ chemical: 'Soda Ash (pH Up)', amount: `${oz} oz`, action: 'Raise pH' });
    } else if (current.ph > 7.6) {
      const oz = Math.ceil((current.ph - 7.4) * 12 * factor); // ~12 oz muriatic acid per 0.1 pH per 10k
      doses.push({ chemical: 'Muriatic Acid (pH Down)', amount: `${oz} fl oz`, action: 'Lower pH' });
    }
  }

  // Free Chlorine
  if (current.freeChlorine !== undefined) {
    if (current.freeChlorine < 1.0) {
      const target = 3.0;
      const diff = target - current.freeChlorine;
      const oz = Math.ceil(diff * 2 * factor); // ~2 oz liquid chlorine per 1 ppm per 10k
      doses.push({ chemical: 'Liquid Chlorine (12.5%)', amount: `${oz} fl oz`, action: 'Raise FC' });
    }
  }

  // Alkalinity
  if (current.alkalinity !== undefined) {
    if (current.alkalinity < 80) {
      const diff = 100 - current.alkalinity;
      const lbs = (diff * 1.4 * factor / 16).toFixed(1); // ~1.4 oz baking soda per 10 ppm per 10k
      doses.push({ chemical: 'Baking Soda (Alkalinity Up)', amount: `${lbs} lbs`, action: 'Raise TA' });
    } else if (current.alkalinity > 120) {
      const oz = Math.ceil((current.alkalinity - 100) * 0.8 * factor); // muriatic acid
      doses.push({ chemical: 'Muriatic Acid', amount: `${oz} fl oz`, action: 'Lower TA' });
    }
  }

  // CYA / Stabilizer
  if (current.cya !== undefined && current.cya < 30) {
    const diff = 40 - current.cya;
    const oz = Math.ceil(diff * 1.3 * factor); // ~13 oz CYA per 10 ppm per 10k
    doses.push({ chemical: 'Cyanuric Acid (Stabilizer)', amount: `${oz} oz`, action: 'Raise CYA' });
  }

  // Calcium Hardness
  if (current.calciumHardness !== undefined && current.calciumHardness < 200) {
    const diff = 250 - current.calciumHardness;
    const oz = Math.ceil(diff * 1.2 * factor); // ~12 oz calcium chloride per 10 ppm per 10k
    doses.push({ chemical: 'Calcium Chloride', amount: `${oz} oz`, action: 'Raise CH' });
  }

  return doses;
}

// --- Weather-based Pool Advisories ---

export interface PoolAdvisory {
  severity: 'info' | 'warning' | 'alert';
  title: string;
  detail: string;
}

export function getWeatherAdvisories(weatherData: {
  tempf: number;
  uv: number;
  humidity: number;
  dailyrainin: number;
  windgustmph: number;
  solarradiation: number;
}): PoolAdvisory[] {
  const advisories: PoolAdvisory[] = [];

  // UV / Chlorine burn-off
  if (weatherData.uv >= 8) {
    advisories.push({
      severity: 'warning',
      title: 'High UV - Chlorine Burn-Off',
      detail: `UV index is ${weatherData.uv}. Free chlorine will degrade faster today. Consider adding extra chlorine or checking CYA levels are 30-50 ppm.`,
    });
  } else if (weatherData.uv >= 5) {
    advisories.push({
      severity: 'info',
      title: 'Moderate UV',
      detail: `UV index is ${weatherData.uv}. Normal chlorine consumption expected. Ensure stabilizer is in range.`,
    });
  }

  // Rain impact
  if (weatherData.dailyrainin >= 0.5) {
    advisories.push({
      severity: 'alert',
      title: 'Heavy Rain - Chemistry Dilution',
      detail: `${weatherData.dailyrainin.toFixed(2)}" of rain today. Expect diluted chemicals, lowered alkalinity, and possible algae risk. Retest water after rain stops.`,
    });
  } else if (weatherData.dailyrainin >= 0.1) {
    advisories.push({
      severity: 'warning',
      title: 'Rain - Monitor Chemistry',
      detail: `${weatherData.dailyrainin.toFixed(2)}" of rain today. Check pH and alkalinity after rain - they tend to shift.`,
    });
  }

  // Temperature extremes
  if (weatherData.tempf >= 95) {
    advisories.push({
      severity: 'warning',
      title: 'Extreme Heat - Algae Risk',
      detail: `${weatherData.tempf.toFixed(0)}°F today. Warm water promotes algae growth. Ensure chlorine is at the higher end of range (3+ ppm).`,
    });
  } else if (weatherData.tempf <= 50) {
    advisories.push({
      severity: 'info',
      title: 'Cool Temps - Reduced Chemical Demand',
      detail: `${weatherData.tempf.toFixed(0)}°F today. Cooler water means slower chlorine consumption and lower algae risk.`,
    });
  }

  // High wind - debris
  if (weatherData.windgustmph >= 20) {
    advisories.push({
      severity: 'warning',
      title: 'High Winds - Debris Alert',
      detail: `Wind gusts at ${weatherData.windgustmph.toFixed(0)} mph. Expect debris in pools. Check skimmer baskets and consider running pumps longer.`,
    });
  }

  // High humidity + high temp = algae paradise
  if (weatherData.humidity >= 80 && weatherData.tempf >= 85) {
    advisories.push({
      severity: 'warning',
      title: 'Humid & Hot - Prime Algae Conditions',
      detail: `${weatherData.humidity}% humidity with ${weatherData.tempf.toFixed(0)}°F. These are prime conditions for algae blooms. Stay on top of chlorine levels.`,
    });
  }

  if (advisories.length === 0) {
    advisories.push({
      severity: 'info',
      title: 'Good Conditions',
      detail: 'Weather looks great for pool service today. No special adjustments needed.',
    });
  }

  return advisories;
}

// --- LocalStorage Persistence ---

const CHEMISTRY_KEY = 'pool_chemistry_readings';
const SERVICE_KEY = 'pool_service_log';

export function saveChemistryReading(reading: ChemistryReading): void {
  const readings = getChemistryReadings();
  readings.unshift(reading);
  // Keep last 200 readings
  localStorage.setItem(CHEMISTRY_KEY, JSON.stringify(readings.slice(0, 200)));
}

export function getChemistryReadings(): ChemistryReading[] {
  const raw = localStorage.getItem(CHEMISTRY_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function deleteChemistryReading(id: string): void {
  const readings = getChemistryReadings().filter(r => r.id !== id);
  localStorage.setItem(CHEMISTRY_KEY, JSON.stringify(readings));
}

export function saveServiceEntry(entry: ServiceEntry): void {
  const entries = getServiceEntries();
  entries.unshift(entry);
  localStorage.setItem(SERVICE_KEY, JSON.stringify(entries.slice(0, 500)));
}

export function getServiceEntries(): ServiceEntry[] {
  const raw = localStorage.getItem(SERVICE_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function updateServiceEntry(id: string, updates: Partial<ServiceEntry>): void {
  const entries = getServiceEntries().map(e => e.id === id ? { ...e, ...updates } : e);
  localStorage.setItem(SERVICE_KEY, JSON.stringify(entries));
}

export function deleteServiceEntry(id: string): void {
  const entries = getServiceEntries().filter(e => e.id !== id);
  localStorage.setItem(SERVICE_KEY, JSON.stringify(entries));
}
