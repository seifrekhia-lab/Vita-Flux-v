import React from 'react';
import { AlertTriangle, Droplet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const inventoryData = [
  { name: 'A+', current: 6, min: 10, fill: '#dc2626' },
  { name: 'A-', current: 20, min: 5, fill: '#ef4444' },
  { name: 'B+', current: 19, min: 10, fill: '#f87171' },
  { name: 'B-', current: 3, min: 5, fill: '#fca5a5' },
  { name: 'O+', current: 15, min: 20, fill: '#991b1b' },
  { name: 'O-', current: 7, min: 5, fill: '#b91c1c' },
  { name: 'AB+', current: 9, min: 5, fill: '#fecaca' },
  { name: 'AB-', current: 9, min: 5, fill: '#fee2e2' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const isLow = payload[0].value < payload[1].value;
    return (
      <div className="card" style={{ padding: '0.75rem', border: isLow ? '1px solid #ef4444' : '1px solid var(--border)' }}>
        <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{label} Blood Type</p>
        <p style={{ fontSize: '0.875rem' }}>Current Stock: <span style={{ fontWeight: 700 }}>{payload[0].value} units</span></p>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Safe Threshold: {payload[1].value} units</p>
        {isLow && <p style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.25rem', fontWeight: 600 }}>Low Stock Alert!</p>}
      </div>
    );
  }
  return null;
};

const ReportsInventory = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card">
        <div className="chart-header">
          <h2 className="chart-title">Stock Levels vs Safe Thresholds</h2>
          <p className="page-subtitle" style={{ marginTop: '0.25rem' }}>Comparing current available units against minimum required quantities for emergencies.</p>
        </div>
        <div style={{ height: '350px', marginTop: '1.5rem', marginLeft: '-1rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={inventoryData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} dy={10} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ paddingBottom: '20px' }} />
              <Bar dataKey="current" name="Current Stock" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="min" name="Minimum Threshold" fill="#94a3b8" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h2 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444' }}>
            <AlertTriangle size={18} /> Action Required: Low Stock
          </h2>
          <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {inventoryData.filter(d => d.current < d.min).map(item => (
              <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: '#fef2f2', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: '#ef4444', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                    {item.name}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 600, color: '#991b1b' }}>{item.min - item.current} units needed</span>
                    <span style={{ fontSize: '0.75rem', color: '#b91c1c' }}>To reach safe threshold ({item.min})</span>
                  </div>
                </div>
                <button className="new-request-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>Request Blood</button>
              </div>
            ))}
            {inventoryData.filter(d => d.current < d.min).length === 0 && (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>All blood types are above safe thresholds.</div>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981' }}>
            <Droplet size={18} /> Healthy Stock Levels
          </h2>
          <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {inventoryData.filter(d => d.current >= d.min).map(item => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  {item.name}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{item.current} units</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Safe limit: {item.min}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsInventory;
