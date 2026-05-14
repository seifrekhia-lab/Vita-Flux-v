import React from 'react';
import { Plus, Minus, Trash2, Percent, Activity, ArrowUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const lineData = [
  { date: 'Apr 23', current: 3, prev: 2 },
  { date: 'Apr 24', current: 10, prev: 5 },
  { date: 'Apr 25', current: 4, prev: 2 },
  { date: 'Apr 26', current: 3, prev: 1 },
  { date: 'Apr 27', current: 7, prev: 4 },
  { date: 'Apr 28', current: 4, prev: 3 },
  { date: 'Apr 29', current: 1, prev: 3 },
];

const pieData = [
  { name: 'A+', value: 10, percent: '37.0%', color: '#991b1b' },
  { name: 'O-', value: 10, percent: '37.0%', color: '#b91c1c' },
  { name: 'A-', value: 6, percent: '22.2%', color: '#ef4444' },
  { name: 'B+', value: 1, percent: '3.7%', color: '#fca5a5' },
];

const ReportsOverview = () => {
  return (
    <>
      <div className="reports-stats-grid">
        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">TOTAL UNITS ADDED</span>
            <div className="stat-icon success" style={{ width: 24, height: 24, borderRadius: 6 }}><Plus size={14} /></div>
          </div>
          <div className="report-stat-value">79</div>
          <div className="report-stat-trend trend-up">
            <ArrowUp size={12} /> 12.5% <span style={{ color: 'var(--text-muted)' }}>vs prev 7 days</span>
          </div>
        </div>

        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">TOTAL UNITS REMOVED</span>
            <div className="stat-icon danger" style={{ width: 24, height: 24, borderRadius: 6 }}><Minus size={14} /></div>
          </div>
          <div className="report-stat-value">27</div>
          <div className="report-stat-trend trend-down">
            <ArrowUp size={12} /> 8.0% <span style={{ color: 'var(--text-muted)' }}>vs prev 7 days</span>
          </div>
        </div>

        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">TOTAL DISPOSED</span>
            <div className="stat-icon warning" style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: '#fef3c7', color: '#d97706' }}><Trash2 size={14} /></div>
          </div>
          <div className="report-stat-value">0</div>
          <div className="report-stat-trend trend-neutral">
            <Minus size={12} /> 0% <span style={{ color: 'var(--text-muted)' }}>vs prev 7 days</span>
          </div>
        </div>

        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">WASTAGE RATE</span>
            <div className="stat-icon" style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: '#f3e8ff', color: '#9333ea' }}><Percent size={14} /></div>
          </div>
          <div className="report-stat-value">0%</div>
          <div className="report-stat-trend trend-neutral">
            <Minus size={12} /> 0% <span style={{ color: 'var(--text-muted)' }}>vs prev 7 days</span>
          </div>
        </div>

        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">AVG UNITS PER DAY</span>
            <div className="stat-icon info" style={{ width: 24, height: 24, borderRadius: 6 }}><Activity size={14} /></div>
          </div>
          <div className="report-stat-value">3.9</div>
          <div className="report-stat-trend trend-up">
            <ArrowUp size={12} /> 15.2% <span style={{ color: 'var(--text-muted)' }}>vs prev 7 days</span>
          </div>
        </div>
      </div>

      <div className="reports-charts-grid">
        <div className="card chart-card">
          <div className="chart-header">
            <h2 className="chart-title">Consumption Trend</h2>
            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>
              <span style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <div style={{ width: 12, height: 2, backgroundColor: 'var(--primary)' }}></div> This Period
              </span>
              <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <div style={{ width: 12, height: 2, borderBottom: '2px dashed var(--text-muted)' }}></div> Previous Period
              </span>
            </div>
          </div>
          <div style={{ flex: 1, marginLeft: '-1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="current" stroke="#dc2626" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="prev" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card chart-card">
          <div className="chart-header">
            <h2 className="chart-title">Consumption by Blood Type</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
            <div style={{ flex: 1, position: 'relative', height: '200px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>27</div>
                <div style={{ fontSize: '0.5rem', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>TOTAL UNITS</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.75rem' }}>
              {pieData.map(item => (
                <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', width: '40px' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span style={{ fontWeight: '600', color: 'var(--text-main)', width: '20px' }}>{item.value}</span>
                  <span style={{ color: 'var(--text-muted)' }}>({item.percent})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="reports-bottom-grid">
        <div className="card">
          <h2 className="chart-title">Urgent Action Items</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#dc2626', marginTop: '6px' }} />
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#991b1b', margin: 0 }}>O- Stock Depleted</h4>
                <p style={{ fontSize: '0.8rem', color: '#b91c1c', marginTop: '0.25rem', marginBottom: 0 }}>Current stock is 0. 3 surgeries scheduled today requiring O-.</p>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#d97706', marginTop: '6px' }} />
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#92400e', margin: 0 }}>4 Bags Expiring in 48 Hours</h4>
                <p style={{ fontSize: '0.8rem', color: '#b45309', marginTop: '0.25rem', marginBottom: 0 }}>Blood type A+ bags (IDs: #442, #443, #444, #445) will expire soon. Prioritize dispatch.</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1rem', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#2563eb', marginTop: '6px' }} />
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e40af', margin: 0 }}>Pending Network Request</h4>
                <p style={{ fontSize: '0.8rem', color: '#1d4ed8', marginTop: '0.25rem', marginBottom: 0 }}>Alexandria Hospital is requesting 2 units of B-. Awaiting your approval.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="chart-title">Pending Ward Requests (Cross-matching)</h2>
          <table className="transactions-table" style={{ marginTop: '1rem' }}>
            <thead>
              <tr>
                <th>PATIENT FILE</th>
                <th>DEPARTMENT</th>
                <th>BLOOD TYPE</th>
                <th>UNITS</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 600 }}>#88291 (Ahmed M.)</td>
                <td>ICU</td>
                <td style={{ fontWeight: 600, color: '#dc2626' }}>O-</td>
                <td>2</td>
                <td><span className="status-pill pending" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Cross-matching</span></td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600 }}>#99210 (Sarah K.)</td>
                <td>Surgery</td>
                <td style={{ fontWeight: 600, color: '#dc2626' }}>A+</td>
                <td>1</td>
                <td><span className="status-pill accepted" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Ready for Dispatch</span></td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600 }}>#77382 (Mona A.)</td>
                <td>Maternity</td>
                <td style={{ fontWeight: 600, color: '#dc2626' }}>B+</td>
                <td>3</td>
                <td><span className="status-pill pending" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Sample Required</span></td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600 }}>#66251 (Omar T.)</td>
                <td>ER</td>
                <td style={{ fontWeight: 600, color: '#dc2626' }}>AB-</td>
                <td>1</td>
                <td><span className="status-pill pending" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Cross-matching</span></td>
              </tr>
            </tbody>
          </table>
          <div style={{ marginTop: '1rem', textAlign: 'right' }}>
            <button style={{ color: 'var(--primary)', background: 'none', border: 'none', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>View All Requests →</button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReportsOverview;
