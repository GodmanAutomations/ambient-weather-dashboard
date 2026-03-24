import React, { useState, useEffect } from 'react';
import { ClipboardList, Plus, Check, Trash2 } from 'lucide-react';
import type { ServiceEntry, ServiceType } from '../services/poolService';
import {
  SERVICE_TYPE_LABELS,
  saveServiceEntry,
  getServiceEntries,
  updateServiceEntry,
  deleteServiceEntry,
} from '../services/poolService';

const ServiceLog: React.FC = () => {
  const [entries, setEntries] = useState<ServiceEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType>('weekly-maintenance');
  const [notes, setNotes] = useState('');
  const [filter, setFilter] = useState<'today' | 'week' | 'all'>('today');

  useEffect(() => {
    setEntries(getServiceEntries());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: ServiceEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      customerName,
      address,
      serviceType,
      notes,
      completed: false,
    };
    saveServiceEntry(entry);
    setEntries(getServiceEntries());
    setCustomerName('');
    setAddress('');
    setServiceType('weekly-maintenance');
    setNotes('');
    setShowForm(false);
  };

  const toggleComplete = (id: string, completed: boolean) => {
    updateServiceEntry(id, { completed: !completed });
    setEntries(getServiceEntries());
  };

  const handleDelete = (id: string) => {
    deleteServiceEntry(id);
    setEntries(getServiceEntries());
  };

  const now = Date.now();
  const dayMs = 86400000;
  const filteredEntries = entries.filter(e => {
    if (filter === 'today') return now - e.timestamp < dayMs;
    if (filter === 'week') return now - e.timestamp < dayMs * 7;
    return true;
  });

  const todayCount = entries.filter(e => now - e.timestamp < dayMs).length;
  const todayDone = entries.filter(e => now - e.timestamp < dayMs && e.completed).length;

  return (
    <div className="pool-section">
      <div className="section-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ClipboardList size={20} />
          <h3>Service Log</h3>
          {todayCount > 0 && (
            <span className="counter-badge">{todayDone}/{todayCount} done</span>
          )}
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} />
          Log Job
        </button>
      </div>

      {showForm && (
        <form className="glass-card chem-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>
              Customer
              <input
                type="text"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="Customer name"
                required
              />
            </label>
            <label>
              Address
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Service address"
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              Service Type
              <select value={serviceType} onChange={e => setServiceType(e.target.value as ServiceType)}>
                {Object.entries(SERVICE_TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Notes
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Job notes, chemicals added, issues found..."
              rows={2}
            />
          </label>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary">Save Job</button>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {/* Filter tabs */}
      <div className="filter-tabs">
        {(['today', 'week', 'all'] as const).map(f => (
          <button
            key={f}
            className={`filter-tab ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'today' ? 'Today' : f === 'week' ? 'This Week' : 'All'}
          </button>
        ))}
      </div>

      <div className="service-list">
        {filteredEntries.length === 0 && (
          <div className="glass-card" style={{ textAlign: 'center', color: '#94a3b8' }}>
            No jobs logged {filter === 'today' ? 'today' : filter === 'week' ? 'this week' : 'yet'}. Click "Log Job" to add one.
          </div>
        )}
        {filteredEntries.map(entry => (
          <div key={entry.id} className={`glass-card service-card ${entry.completed ? 'service-done' : ''}`}>
            <div className="service-card-header">
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <strong>{entry.customerName}</strong>
                  <span className="service-type-badge">{SERVICE_TYPE_LABELS[entry.serviceType]}</span>
                </div>
                {entry.address && <div className="service-address">{entry.address}</div>}
                {entry.notes && <div className="service-notes">{entry.notes}</div>}
                <div className="service-time">
                  {new Date(entry.timestamp).toLocaleDateString()} {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className={`btn ${entry.completed ? 'btn-done' : 'btn-complete'}`}
                  onClick={() => toggleComplete(entry.id, entry.completed)}
                  title={entry.completed ? 'Mark incomplete' : 'Mark complete'}
                >
                  <Check size={16} />
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(entry.id)}
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServiceLog;
