import React, { useState } from 'react';
import { Calculator, FlaskConical } from 'lucide-react';
import { calculateDoses, CHEM_RANGES } from '../services/poolService';
import type { DoseResult } from '../services/poolService';

const ChemicalCalculator: React.FC = () => {
  const [poolVolume, setPoolVolume] = useState(15000);
  const [ph, setPh] = useState<string>('');
  const [fc, setFc] = useState<string>('');
  const [alk, setAlk] = useState<string>('');
  const [cya, setCya] = useState<string>('');
  const [ch, setCh] = useState<string>('');
  const [results, setResults] = useState<DoseResult[]>([]);
  const [calculated, setCalculated] = useState(false);

  const handleCalculate = () => {
    const doses = calculateDoses(poolVolume, {
      ph: ph !== '' ? Number(ph) : undefined,
      freeChlorine: fc !== '' ? Number(fc) : undefined,
      alkalinity: alk !== '' ? Number(alk) : undefined,
      cya: cya !== '' ? Number(cya) : undefined,
      calciumHardness: ch !== '' ? Number(ch) : undefined,
    } as any);
    setResults(doses);
    setCalculated(true);
  };

  const handleClear = () => {
    setPh('');
    setFc('');
    setAlk('');
    setCya('');
    setCh('');
    setResults([]);
    setCalculated(false);
  };

  return (
    <div className="pool-section">
      <div className="section-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calculator size={20} />
          <h3>Chemical Calculator</h3>
        </div>
      </div>

      <div className="glass-card">
        <p style={{ color: '#94a3b8', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Enter current readings and pool volume. Leave fields blank to skip. Calculator will tell you what chemicals to add and how much.
        </p>

        <div className="calc-form">
          <label className="calc-input">
            <span>Pool Volume</span>
            <div className="input-with-unit">
              <input
                type="number"
                value={poolVolume}
                onChange={e => setPoolVolume(Number(e.target.value))}
                min={1000}
                step={500}
              />
              <span className="unit">gal</span>
            </div>
          </label>

          <div className="calc-grid">
            <label className="calc-input">
              <span>pH <span className="range-hint">({CHEM_RANGES.ph.ideal[0]}-{CHEM_RANGES.ph.ideal[1]})</span></span>
              <input type="number" value={ph} onChange={e => setPh(e.target.value)} step="0.1" placeholder="—" />
            </label>

            <label className="calc-input">
              <span>Free Cl <span className="range-hint">({CHEM_RANGES.freeChlorine.ideal[0]}-{CHEM_RANGES.freeChlorine.ideal[1]} ppm)</span></span>
              <input type="number" value={fc} onChange={e => setFc(e.target.value)} step="0.1" placeholder="—" />
            </label>

            <label className="calc-input">
              <span>Alkalinity <span className="range-hint">({CHEM_RANGES.alkalinity.ideal[0]}-{CHEM_RANGES.alkalinity.ideal[1]} ppm)</span></span>
              <input type="number" value={alk} onChange={e => setAlk(e.target.value)} step="10" placeholder="—" />
            </label>

            <label className="calc-input">
              <span>CYA <span className="range-hint">({CHEM_RANGES.cya.ideal[0]}-{CHEM_RANGES.cya.ideal[1]} ppm)</span></span>
              <input type="number" value={cya} onChange={e => setCya(e.target.value)} step="5" placeholder="—" />
            </label>

            <label className="calc-input">
              <span>Calcium <span className="range-hint">({CHEM_RANGES.calciumHardness.ideal[0]}-{CHEM_RANGES.calciumHardness.ideal[1]} ppm)</span></span>
              <input type="number" value={ch} onChange={e => setCh(e.target.value)} step="10" placeholder="—" />
            </label>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={handleCalculate}>
              <FlaskConical size={16} /> Calculate Doses
            </button>
            <button className="btn btn-secondary" onClick={handleClear}>Clear</button>
          </div>
        </div>

        {calculated && (
          <div className="dose-results">
            <div className="divider" style={{ margin: '1.25rem 0' }}></div>
            {results.length === 0 ? (
              <div style={{ color: '#4ade80', textAlign: 'center', padding: '1rem' }}>
                All readings are in range — no chemicals needed!
              </div>
            ) : (
              <>
                <h4 style={{ marginBottom: '0.75rem' }}>Recommended Doses</h4>
                <div className="dose-list">
                  {results.map((dose, i) => (
                    <div key={i} className="dose-item">
                      <div className="dose-action">{dose.action}</div>
                      <div className="dose-chemical">{dose.chemical}</div>
                      <div className="dose-amount">{dose.amount}</div>
                    </div>
                  ))}
                </div>
                <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '0.75rem' }}>
                  * Doses are approximate. Always retest 4-6 hours after treatment. Add chemicals with pump running.
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChemicalCalculator;
