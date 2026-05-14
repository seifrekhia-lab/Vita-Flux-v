import React from 'react';
import { AlertCircle, Trash2, CalendarX2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const wastageReasons = [
  { name: 'Expired (Past 35 Days)', value: 12, color: '#ef4444' },
  { name: 'Storage Temp Failure', value: 3, color: '#f59e0b' },
  { name: 'Bag Damage/Leak', value: 2, color: '#f97316' },
  { name: 'Failed Testing', value: 1, color: '#8b5cf6' },
];

const expiryTimeline = [
  { days: '0-3 Days (Critical)', units: 4, fill: '#dc2626' },
  { days: '4-7 Days (Warning)', units: 12, fill: '#f59e0b' },
  { days: '8-14 Days', units: 25, fill: '#3b82f6' },
  { days: '15+ Days', units: 47, fill: '#10b981' },
];

const ReportsWastage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      <div className="reports-stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="card report-stat-card" style={{ borderColor: '#fef2f2', backgroundColor: '#fffafa' }}>
          <div className="report-stat-header">
            <span className="report-stat-label">TOTAL WASTAGE (YTD)</span>
            <div className="stat-icon danger" style={{ width: 24, height: 24, borderRadius: 6 }}><Trash2 size={14} /></div>
          </div>
          <div className="report-stat-value" style={{ color: '#dc2626' }}>18 Units</div>
          <div className="report-stat-trend trend-down">
            <span style={{ color: 'var(--text-muted)' }}>Representing 2.1% of total inventory</span>
          </div>
        </div>

        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">CRITICAL EXPIRY (NEXT 7 DAYS)</span>
            <div className="stat-icon warning" style={{ width: 24, height: 24, borderRadius: 6 }}><AlertCircle size={14} /></div>
          </div>
          <div className="report-stat-value">16 Units</div>
          <div className="report-stat-trend trend-neutral">
            <span style={{ color: 'var(--text-muted)' }}>Require immediate consumption</span>
          </div>
        </div>

        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">FINANCIAL LOSS EST.</span>
            <div className="stat-icon info" style={{ width: 24, height: 24, borderRadius: 6 }}><CalendarX2 size={14} /></div>
          </div>
          <div className="report-stat-value">~$4,500</div>
          <div className="report-stat-trend trend-down">
            <span style={{ color: 'var(--text-muted)' }}>Based on avg collection cost</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h2 className="chart-title">Wastage Reasons Breakdown</h2>
          <div style={{ display: 'flex', alignItems: 'center', height: '300px', marginTop: '1rem' }}>
            <div style={{ flex: 1, position: 'relative', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={wastageReasons}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {wastageReasons.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>18</div>
                <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>WASTED UNITS</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem' }}>
              {wastageReasons.map(item => (
                <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '2px', backgroundColor: item.color }} />
                  <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{item.name}</span>
                  <span style={{ fontWeight: '700', marginLeft: 'auto' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="chart-title">Current Inventory Expiry Timeline</h2>
          <div style={{ height: '300px', marginTop: '1rem', marginLeft: '-1.5rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expiryTimeline} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                <XAxis type="number" axisLine={false} tickLine={false} />
                <YAxis dataKey="days" type="category" axisLine={false} tickLine={false} width={120} tick={{ fontSize: 12, fontWeight: 500 }} />
                <RechartsTooltip cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="units" radius={[0, 4, 4, 0]} maxBarSize={30}>
                  {expiryTimeline.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsWastage;
