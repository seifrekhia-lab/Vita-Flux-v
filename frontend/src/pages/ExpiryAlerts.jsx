import React, { useState, useEffect } from 'react';
import { AlertCircle, Clock, Trash2, Zap, ArrowUpCircle, PackagePlus, ShieldAlert, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import './ExpiryAlerts.css';

const ExpiryAlerts = () => {
  const { t } = useTranslation();
  const [batches, setBatches] = useState([]);
  const [stockAlerts, setStockAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [batchesRes, statsRes] = await Promise.all([
        api.get('/batches'),
        api.get('/stats')
      ]);
      setBatches(batchesRes.data.data);
      setStockAlerts(statsRes.data.data.critical_stock || []);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDispose = async (id) => {
    if (!window.confirm('Are you sure you want to dispose of this expired unit?')) return;
    try {
      await api.patch(`/batches/${id}`, { status: 'DISPOSED', reason: 'EXPIRED' });
      fetchData();
    } catch (err) {
      alert('Failed to dispose of unit');
    }
  };

  const getAlerts = () => {
    const now = new Date();
    const critical = batches.filter(b => new Date(b.expiry_date) < now);
    const warning = batches.filter(b => {
      const expiry = new Date(b.expiry_date);
      const diff = (expiry - now) / (1000 * 60 * 60);
      return diff > 0 && diff <= 48; // Next 48 hours
    });
    return { critical, warning };
  };

  if (loading) return <div className="loading-container">{t('common.loading')}</div>;

  const { critical, warning } = getAlerts();
  const outOfStock = stockAlerts.filter(s => s.total === 0);
  const lowStock = stockAlerts.filter(s => s.total > 0 && s.total < 5);

  return (
    <div className="expiry-alerts-page">
      <div className="page-header" style={{ marginBottom: '2.5rem' }}>
        <h1 className="page-title">Safety & Stock Control</h1>
        <p className="page-subtitle">Immediate actions required for batch stability and stock integrity</p>
      </div>

      {/* 1. Summary Grid */}
      <div className="alerts-summary-grid">
        <div className="summary-stat-card">
          <div className="stat-icon-box red"><AlertCircle size={24} /></div>
          <div className="stat-info">
            <h4>Expired Units</h4>
            <p>{critical.length}</p>
          </div>
        </div>
        <div className="summary-stat-card">
          <div className="stat-icon-box yellow"><Clock size={24} /></div>
          <div className="stat-info">
            <h4>Expiring Soon</h4>
            <p>{warning.length}</p>
          </div>
        </div>
        <div className="summary-stat-card">
          <div className="stat-icon-box blue"><PackagePlus size={24} /></div>
          <div className="stat-info">
            <h4>Critical Stock</h4>
            <p>{outOfStock.length + lowStock.length}</p>
          </div>
        </div>
      </div>

      <div className="alerts-container">
        {/* SECTION: EXPIRED (CRITICAL) */}
        {critical.length > 0 && (
          <div className="urgency-section">
            <div className="section-label">
              <ShieldAlert size={20} color="#ef4444" />
              <span>EXPIRED BATCHES (DISPOSE IMMEDIATELY)</span>
              <span className="count-badge">{critical.length}</span>
            </div>
            {critical.map(batch => (
              <AlertCardPremium 
                key={batch.id}
                batch={batch}
                level="critical"
                actionText="Dispose"
                actionIcon={<Trash2 size={16} />}
                actionClass="dispose"
                onAction={() => handleDispose(batch.id)}
                isExpired={true}
              />
            ))}
          </div>
        )}

        {/* SECTION: EXPIRING SOON */}
        {warning.length > 0 && (
          <div className="urgency-section">
            <div className="section-label">
              <Clock size={20} color="#f59e0b" />
              <span>EXPIRING WITHIN 48 HOURS</span>
              <span className="count-badge">{warning.length}</span>
            </div>
            {warning.map(batch => (
              <AlertCardPremium 
                key={batch.id}
                batch={batch}
                level="warning"
                actionText="Prioritize"
                actionIcon={<ArrowUpCircle size={16} />}
                actionClass="prioritize"
                isExpired={false}
              />
            ))}
          </div>
        )}

        {/* SECTION: OUT OF STOCK */}
        {outOfStock.length > 0 && (
          <div className="urgency-section">
            <div className="section-label">
              <Zap size={20} color="#ef4444" />
              <span>OUT OF STOCK ALERTS</span>
              <span className="count-badge">{outOfStock.length}</span>
            </div>
            {outOfStock.map(s => (
              <div className="alert-card-premium level-critical" key={s.blood_type}>
                <div className="card-left-side">
                  <div className="blood-type-circle" style={{ background: '#ef4444' }}>{s.blood_type}</div>
                  <div className="batch-details">
                    <h3>Inventory Depleted</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No units available for this blood type.</p>
                  </div>
                </div>
                <div className="card-right-side">
                   <button className="action-btn-premium dispose">Broadcast Need</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {critical.length === 0 && warning.length === 0 && outOfStock.length === 0 && (
          <div className="empty-state" style={{ padding: '4rem', textAlign: 'center', background: 'white', borderRadius: '16px', border: '1px dashed var(--border)' }}>
            <CheckCircle size={48} color="#22c55e" style={{ marginBottom: '1rem' }} />
            <h3 style={{ color: 'var(--text-main)' }}>All Systems Clear</h3>
            <p style={{ color: 'var(--text-muted)' }}>No critical alerts or expired units found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AlertCardPremium = ({ batch, level, actionText, actionIcon, actionClass, onAction, isExpired }) => {
  return (
    <div className={`alert-card-premium level-${level} ${isExpired ? 'pulse-critical' : ''}`}>
      <div className="card-left-side">
        <div className="blood-type-circle" style={{ background: level === 'critical' ? '#ef4444' : '#f59e0b' }}>
          {batch.blood_type}
        </div>
        <div className="batch-details">
          <h3>{isExpired ? 'Batch Expired' : 'Expiring Soon'}</h3>
          <div className="batch-meta">
            <div className="meta-item"><Zap size={14} /> {batch.unit_number || 'N/A'}</div>
            <div className="meta-item">|</div>
            <div className="meta-item">{batch.component}</div>
            <div className="meta-item">|</div>
            <div className="meta-item">{batch.quantity} Units</div>
          </div>
        </div>
      </div>
      
      <div className="card-right-side">
        <div className="expiry-countdown">
          <span className="time-left">{isExpired ? 'Expired' : 'Risk High'}</span>
          <span className="date-label">{new Date(batch.expiry_date).toLocaleDateString()}</span>
        </div>
        <button className={`action-btn-premium ${actionClass}`} onClick={onAction}>
          {actionIcon}
          {actionText}
        </button>
      </div>
    </div>
  );
}

export default ExpiryAlerts;
