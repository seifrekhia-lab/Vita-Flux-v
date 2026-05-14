import React, { useState, useEffect } from 'react';
import { Calendar, BrainCircuit, Timer, TrendingUp, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';
import * as XLSX from 'xlsx';
import api from '../services/api';
import './Reports.css';

const lineData = [
  { date: 'Sun', current: 3 },
  { date: 'Mon', current: 10 },
  { date: 'Tue', current: 4 },
  { date: 'Wed', current: 3 },
  { date: 'Thu', current: 7 },
  { date: 'Fri', current: 4 },
  { date: 'Sat', current: 6 },
];

const Reports = () => {
  const { t } = useTranslation();
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchForecast = async () => {
    try {
      const res = await api.get('/analytics/forecast');
      setForecast(res.data.data);
    } catch (error) {
      console.error('Error fetching forecast:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast();
  }, []);

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(forecast);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Blood Forecast");
    XLSX.writeFile(workbook, `VitaFlux_Report_${new Date().toLocaleDateString()}.xlsx`);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div className="loading-container">{t('common.loading')}</div>;

  return (
    <div className="reports-container">
      <div className="page-header no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">{t('reports.title')}</h1>
          <p className="page-subtitle">{t('reports.subtitle')}</p>
        </div>
        <div className="reports-header-actions">
          <button className="export-btn excel" onClick={exportToExcel} style={{ backgroundColor: '#10b981', color: 'white', border: 'none' }}>
            <Zap size={16} /> Export Excel
          </button>
          <button className="export-btn pdf" onClick={handlePrint}>
            <Calendar size={16} /> Save as PDF
          </button>
        </div>
      </div>

      <div className="reports-main-grid">
        <div className="section-title-area">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <BrainCircuit size={20} color="var(--primary)" /> {t('reports.predictions')} <span className="ai-badge">AI Powered</span>
          </h2>
        </div>
        
        <div className="prediction-section">
          {forecast.filter(f => f.days_left < 5).slice(0, 3).map((item, idx) => (
            <div className={`prediction-card ${item.days_left < 3 ? 'critical' : 'warning'}`} key={idx}>
              <div className="prediction-icon">
                {item.days_left < 3 ? <Timer size={20} /> : <TrendingUp size={20} />}
              </div>
              <h3 className="prediction-title">{t('reports.stock_exhaustion')}: {item.blood_type}</h3>
              <p className="prediction-desc">Based on real usage, your {item.blood_type} stock is decreasing. Current rate: {item.daily_usage} units/day.</p>
              <div className="prediction-value">
                ~{item.days_left} <span className="prediction-unit">{t('reports.days_left')}</span>
              </div>
            </div>
          ))}
          {forecast.length === 0 && <div className="empty-state">No predictive data available yet</div>}
        </div>

        <div className="analysis-grid">
          <div className="chart-card-large">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Consumption Trend Analysis</h3>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="current" 
                    stroke="var(--primary)" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: 'white', stroke: 'var(--primary)', strokeWidth: 2 }} 
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="timeline-card">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Supply Coverage (Days)</h3>
            <div className="timeline-list">
              {forecast.map((item, idx) => (
                <SupplyItem 
                  key={idx}
                  type={item.blood_type} 
                  days={parseFloat(item.days_left)} 
                  color={parseFloat(item.days_left) < 3 ? '#dc2626' : (parseFloat(item.days_left) < 7 ? '#f59e0b' : '#10b981')} 
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SupplyItem = ({ type, days, color }) => {
  const percent = isFinite(days) ? Math.min((days / 15) * 100, 100) : 100;
  return (
    <div className="timeline-item" style={{ display: 'flex', gap: '1rem', padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
      <div className="timeline-type" style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
        {type}
      </div>
      <div className="timeline-content" style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
          <span className="timeline-status" style={{ fontSize: '0.8rem', fontWeight: 600, color: days < 3 ? 'var(--primary)' : 'var(--text-main)' }}>
            {days < 3 ? 'Critical' : 'Stable'}
          </span>
          <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{isFinite(days) ? days : '∞'} Days</span>
        </div>
        <div className="timeline-bar-track" style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', marginTop: '0.5rem' }}>
          <div className="timeline-bar-fill" style={{ height: '100%', borderRadius: '3px', width: `${percent}%`, backgroundColor: color }}></div>
        </div>
      </div>
    </div>
  );
}

export default Reports;
