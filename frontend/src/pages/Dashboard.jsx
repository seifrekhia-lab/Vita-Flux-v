import React, { useState, useEffect } from 'react';
import { Droplet, Plus, Clock, AlertTriangle, ArrowRight, TrendingUp, Activity, BarChart2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { io } from 'socket.io-client';
import api from '../services/api';
import './Dashboard.css';

const COLORS = ['#dc2626', '#ef4444', '#f87171', '#fca5a5', '#991b1b', '#b91c1c', '#fecaca', '#fee2e2'];

const Dashboard = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState({ total_units: 0, added_today: 0, expiring_soon: 0, low_stock: 0, wastage_rate: 0 });
  const [pieData, setPieData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const statsRes = await api.get('/stats');
      setStats(statsRes.data.data);

      const batchesRes = await api.get('/batches');
      const distribution = {};
      batchesRes.data.data.forEach(batch => {
        distribution[batch.blood_type] = (distribution[batch.blood_type] || 0) + batch.quantity;
      });

      const total = Object.values(distribution).reduce((a, b) => a + b, 0);
      const formattedPieData = Object.keys(distribution).map((key, index) => ({
        name: key,
        value: distribution[key],
        percent: total > 0 ? ((distribution[key] / total) * 100).toFixed(0) + '%' : '0%',
        color: COLORS[index % COLORS.length]
      }));
      setPieData(formattedPieData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Socket.io Real-time connection
    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001');
    const admin = JSON.parse(localStorage.getItem('admin') || '{}');

    socket.on('inventory_updated', (data) => {
      if (data.hospital_id === admin.hospital_id) {
        console.log('⚡ Real-time update: Inventory changed');
        fetchData();
      }
    });

    return () => socket.disconnect();
  }, []);

  if (loading) return <div className="loading-container">{t('common.loading')}</div>;

  return (
    <div className="dashboard-grid">
      <div className="page-header-container">
        <div>
          <h1 className="page-title">{t('dashboard.title')}</h1>
          <p className="page-subtitle">{t('dashboard.subtitle')}</p>
        </div>
      </div>

      <div className="stats-grid-top">
        <div className="stat-card-new">
          <div className="stat-header-new">
            <span className="stat-title-new">{t('dashboard.current_stock')}</span>
            <div className="stat-icon-new blue">
              <Droplet size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="stat-value-new">{stats.total_units || 0}</div>
        </div>

        <div className="stat-card-new">
          <div className="stat-header-new">
            <span className="stat-title-new">{t('dashboard.added_today')}</span>
            <div className="stat-icon-new green">
              <Plus size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="stat-value-new">{stats.added_today || 0}</div>
        </div>

        <div className="stat-card-new">
          <div className="stat-header-new">
            <span className="stat-title-new">
              {t('dashboard.expiring_soon')} <span className="live-badge">Live</span>
            </span>
            <div className="stat-icon-new yellow">
              <Clock size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="stat-value-new">{stats.expiring_soon || 0}</div>
        </div>

        <div className="stat-card-new">
          <div className="stat-header-new">
            <span className="stat-title-new">{t('dashboard.low_stock')}</span>
            <div className="stat-icon-new red">
              <AlertTriangle size={18} strokeWidth={2.5} />
            </div>
          </div>
          <div className="stat-value-new">{stats.critical_alerts || 0}</div>
        </div>
      </div>

      <div className="main-content-grid">
        <div className="section-container">
          <div className="section-header-title">
            {t('dashboard.distribution')} <span className="section-header-subtitle">Inventory by blood type</span>
          </div>
          <div className="content-card">
            <div className="distribution-inner-card">
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="chart-center-text">
                  <div className="chart-center-value">{stats.total_units || 0}</div>
                  <div className="chart-center-label">{t('dashboard.total_bags')}</div>
                </div>
              </div>

              <div className="legend-container">
                {pieData.map((item, idx) => (
                  <div className="legend-item" key={idx}>
                    <div className="legend-blood-type">
                      <div className="legend-dot" style={{ backgroundColor: item.color }}></div>
                      {item.name}
                    </div>
                    <div className="legend-bags">{item.value} Bags</div>
                    <div className="legend-percent">{item.percent}</div>
                  </div>
                ))}
              </div>
            </div>
            <Link to="/inventory" className="view-link">
              View full inventory <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="section-container">
          <div className="section-header-title">
            {t('dashboard.critical_alerts')} <span className="section-header-subtitle">Immediate action required</span>
          </div>
          <div className="content-card">
            <div className="alerts-list-new">
              {stats.critical_stock?.map(alert => (
                <div className={`critical-alert-item ${alert.total === 0 ? 'out-of-stock' : ''}`} key={alert.blood_type}>
                  <div className="critical-alert-left">
                    <Droplet size={16} color={alert.total === 0 ? '#ef4444' : '#f59e0b'} /> {alert.blood_type}
                  </div>
                  <div className="critical-alert-right">
                    {alert.total === 0 ? <span className="stock-tag out">OUT OF STOCK</span> : `${alert.total} Bags Left`}
                  </div>
                </div>
              ))}
              {(!stats.critical_stock || stats.critical_stock.length === 0) && <div className="empty-state">No critical alerts</div>}
            </div>
            <Link to="/alerts" className="view-link">
              View all alerts <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      <div className="stats-grid-bottom">
        <div className="bottom-stat-card">
          <div className="stat-icon-new blue">
            <Droplet size={18} strokeWidth={2.5} />
          </div>
          <div className="bottom-stat-content">
            <div className="bottom-stat-title">Most Available</div>
            <div className="bottom-stat-value">{pieData.sort((a,b) => b.value - a.value)[0]?.name || 'N/A'}</div>
            <div className="bottom-stat-subtitle">Stable Stock</div>
          </div>
        </div>

        <div className="bottom-stat-card">
          <div className="stat-icon-new green">
            <TrendingUp size={18} strokeWidth={2.5} />
          </div>
          <div className="bottom-stat-content">
            <div className="bottom-stat-title">Wastage Rate</div>
            <div className="bottom-stat-value">{stats.wastage_rate}%</div>
            <div className="bottom-stat-subtitle">Efficiency Indicator</div>
          </div>
        </div>

        <div className="bottom-stat-card">
          <div className="stat-icon-new red">
            <Activity size={18} strokeWidth={2.5} />
          </div>
          <div className="bottom-stat-content">
            <div className="bottom-stat-title">Consumed This Month</div>
            <div className="bottom-stat-value">Real Data Only</div>
            <div className="bottom-stat-subtitle">Bags Dispatched</div>
          </div>
        </div>

        <div className="bottom-stat-card">
          <div className="stat-icon-new yellow">
            <BarChart2 size={18} strokeWidth={2.5} />
          </div>
          <div className="bottom-stat-content">
            <div className="bottom-stat-title">Avg Daily Usage</div>
            <div className="bottom-stat-value">Calc...</div>
            <div className="bottom-stat-subtitle">Bags / Day</div>
          </div>
        </div>
      </div>

      <div className="dashboard-footer">
        Data is updated in real-time. Last updated: {new Date().toLocaleTimeString()}
      </div>
    </div>
  );
};

export default Dashboard;
