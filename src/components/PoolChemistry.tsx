import React, { useState, useEffect } from 'react';
import { Beaker, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import type { ChemistryReading } from '../services/poolService';
import {
  CHEM_RANGES,
  getChemStatus,
  getChemColor,
  saveChemistryReading,
  getChemistryReadings,
  deleteChemistryReading,
} from '../services/poolService';

const EMPTY_READING: Omit<ChemistryReading, 'id' | 'timestamp'> = {
  customerName: '',
  poolVolume: 15000,
  ph: 7.4,
  freeChlorine: 2.0,
  totalChlorine: 2.0,
  alkalinity: 100,
  cya: 40,
  calciumHardness: 250,
  salt: undefined,
  notes: '',
};

const PoolChemistry: React.FC = () => {
  const [readings, setReadings] = useState<ChemistryReading[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_READING);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setReadings(getChemistryReadings());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const reading: ChemistryReading = {
      ...form,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    saveChemistryReading(reading);
    setReadings(getChemistryReadings());
    setForm(EMPTY_READING);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    deleteChemistryReading(id);
    setReadings(getChemistryReadings());
  };

  const updateField = (field: string, value: string | number) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const chemFields: { key: 'ph' | 'freeChlorine' | 'totalChlorine' | 'alkalinity' | 'cya' | 'calciumHardness'; step: string }[] = [
    { key: 'ph', step: '0.1' },
    { key: 'freeChlorine', step: '0.1' },
    { key: 'totalChlorine', step: '0.1' },
    { key: 'alkalinity', step: '10' },
    { key: 'cya', step: '5' },
    { key: 'calciumHardness', step: '10' },
  ];

  return (
    <div className="pool-section">
      <div className="section-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Beaker size={20} />
          <h3>Water Chemistry</h3>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} />
          New Reading
        </button>
      </div>

      {showForm && (
        <form className="glass-card chem-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>
              Customer
              <input
                type="text"
                value={form.customerName}
                onChange={e => updateField('customerName', e.target.value)}
                placeholder="Customer name"
                required
              />
            </label>
            <label>
              Pool Volume (gal)
              <input
                type="number"
                value={form.poolVolume}
                onChange={e => updateField('poolVolume', Number(e.target.value))}
                min={1000}
                step={500}
              />
            </label>
          </div>

          <div className="chem-grid">
            {chemFields.map(({ key, step }) => {
              const range = CHEM_RANGES[key];
              const val = form[key] as number;
              const status = getChemStatus(key, val);
              return (
                <label key={key} className="chem-input-group">
                  <span className="chem-input-label">{range.label}</span>
                  <input
                    type="number"
                    value={val}
                    onChange={e => updateField(key, Number(e.target.value))}
                    step={step}
                    style={{ borderColor: getChemColor(status) }}
                  />
                  <span className="chem-range-hint" style={{ color: getChemColor(status) }}>
                    {status === 'ideal' ? 'Good' : status === 'low' ? 'Low' : 'High'}
                    {' '}({range.ideal[0]}-{range.ideal[1]} {range.unit})
                  </span>
                </label>
              );
            })}
          </div>

          <label>
            Notes
            <textarea
              value={form.notes}
              onChange={e => updateField('notes', e.target.value)}
              placeholder="Service notes, observations..."
              rows={2}
            />
          </label>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary">Save Reading</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {/* Readings list */}
      <div className="readings-list">
        {readings.length === 0 && !showForm && (
          <div className="glass-card" style={{ textAlign: 'center', color: '#94a3b8' }}>
            No chemistry readings yet. Click "New Reading" to log your first one.
          </div>
        )}
        {readings.slice(0, 20).map(reading => {
          const isExpanded = expanded === reading.id;
          return (
            <div key={reading.id} className="glass-card reading-card">
              <div className="reading-header" onClick={() => setExpanded(isExpanded ? null : reading.id)}>
                <div>
                  <strong>{reading.customerName}</strong>
                  <span className="reading-date">
                    {new Date(reading.timestamp).toLocaleDateString()} {new Date(reading.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {/* Quick status dots */}
                  <div className="status-dots">
                    {chemFields.map(({ key }) => {
                      const val = reading[key] as number;
                      if (val === undefined) return null;
                      const status = getChemStatus(key, val);
                      return (
                        <span
                          key={key}
                          className="status-dot"
                          style={{ background: getChemColor(status) }}
                          title={`${CHEM_RANGES[key].label}: ${val}`}
                        />
                      );
                    })}
                  </div>
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
              </div>

              {isExpanded && (
                <div className="reading-detail">
                  <div className="chem-readout-grid">
                    {chemFields.map(({ key }) => {
                      const val = reading[key] as number;
                      if (val === undefined) return null;
                      const range = CHEM_RANGES[key];
                      const status = getChemStatus(key, val);
                      return (
                        <div key={key} className="chem-readout">
                          <span className="chem-readout-label">{range.label}</span>
                          <span className="chem-readout-value" style={{ color: getChemColor(status) }}>
                            {val} {range.unit}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                    Pool: {reading.poolVolume.toLocaleString()} gal
                    {reading.notes && <> &bull; {reading.notes}</>}
                  </div>
                  <button
                    className="btn btn-danger"
                    style={{ marginTop: '0.75rem' }}
                    onClick={(e) => { e.stopPropagation(); handleDelete(reading.id); }}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PoolChemistry;
