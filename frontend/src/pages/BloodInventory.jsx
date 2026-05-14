import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import './BloodInventory.css';

const BloodInventory = () => {
  const { t } = useTranslation();
  const [inventory, setInventory] = useState([]);
  const [rawBatches, setRawBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const res = await api.get('/batches');
        setRawBatches(res.data.data);
        const grouped = {};
        const types = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
        
        types.forEach(t => grouped[t] = { type: t, qty: 0, added: 0, removed: 0 });
        
        res.data.data.forEach(batch => {
          if (grouped[batch.blood_type]) {
            grouped[batch.blood_type].qty += batch.quantity;
          }
        });

        setInventory(Object.values(grouped));
      } catch (error) {
        console.error('Error fetching inventory:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchInventory();
  }, []);

  if (loading) return <div className="loading-container">{t('common.loading')}</div>;

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">{t('common.inventory')}</h1>
        <p className="page-subtitle">Real-time status of blood units available in storage</p>
      </div>

      <div className="inventory-summary-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
        {inventory.map((item, index) => (
          <div className="summary-card-small" key={index} style={{ background: 'white', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="blood-icon-sm" style={{ backgroundColor: item.qty > 0 ? '#dc2626' : '#cbd5e1', color: 'white', width: '35px', height: '35px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
              <span style={{ margin: 'auto' }}>{item.type}</span>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.type} Stock</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '700' }}>{item.qty} <small style={{ fontSize: '0.7rem', fontWeight: 'normal' }}>Units</small></div>
            </div>
          </div>
        ))}
      </div>

      <div className="detailed-inventory">
        <h3 style={{ marginBottom: '1rem', fontSize: '1rem', color: 'var(--text-main)' }}>Detailed Unit Records</h3>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead style={{ background: 'var(--bg-main)', borderBottom: '1px solid var(--border)' }}>
              <tr>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Unit Number</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Blood Type</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Component</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Expiry Date</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {rawBatches.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No units in stock</td></tr>
              ) : (
                rawBatches.map(batch => (
                  <tr key={batch.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '1rem', fontWeight: '600' }}>{batch.unit_number || 'N/A'}</td>
                    <td style={{ padding: '1rem' }}>
                      <span className="badge-type" style={{ background: '#fef2f2', color: '#dc2626', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                        {batch.blood_type}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>{batch.component}</td>
                    <td style={{ padding: '1rem' }}>{new Date(batch.expiry_date).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ color: '#22c55e', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <span style={{ width: '6px', height: '6px', background: '#22c55e', borderRadius: '50%' }}></span> Available
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BloodInventory;
