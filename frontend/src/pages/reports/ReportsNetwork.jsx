import React from 'react';
import { Network, ArrowRightLeft, Building2 } from 'lucide-react';

const networkStats = [
  { hospital: 'Cairo Medical Center', given: 12, received: 5, balance: '+7' },
  { hospital: 'Alexandria General', given: 3, received: 15, balance: '-12' },
  { hospital: 'Mansoura University', given: 8, received: 8, balance: '0' },
  { hospital: 'Giza Specialized', given: 20, received: 2, balance: '+18' },
];

const ReportsNetwork = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      <div className="reports-stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">TOTAL UNITS GIVEN</span>
            <div className="stat-icon success" style={{ width: 24, height: 24, borderRadius: 6 }}><ArrowRightLeft size={14} /></div>
          </div>
          <div className="report-stat-value" style={{ color: '#16a34a' }}>43</div>
          <div className="report-stat-trend trend-neutral">
            <span style={{ color: 'var(--text-muted)' }}>To network hospitals</span>
          </div>
        </div>

        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">TOTAL UNITS RECEIVED</span>
            <div className="stat-icon info" style={{ width: 24, height: 24, borderRadius: 6 }}><ArrowRightLeft size={14} /></div>
          </div>
          <div className="report-stat-value" style={{ color: '#3b82f6' }}>30</div>
          <div className="report-stat-trend trend-neutral">
            <span style={{ color: 'var(--text-muted)' }}>From network hospitals</span>
          </div>
        </div>

        <div className="card report-stat-card" style={{ backgroundColor: '#f8fafc' }}>
          <div className="report-stat-header">
            <span className="report-stat-label">NET BALANCE</span>
            <div className="stat-icon" style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: '#e2e8f0', color: '#475569' }}><Network size={14} /></div>
          </div>
          <div className="report-stat-value">+13</div>
          <div className="report-stat-trend trend-neutral">
            <span style={{ color: 'var(--text-muted)' }}>You are a net provider</span>
          </div>
        </div>

        <div className="card report-stat-card">
          <div className="report-stat-header">
            <span className="report-stat-label">ACTIVE PARTNERS</span>
            <div className="stat-icon warning" style={{ width: 24, height: 24, borderRadius: 6 }}><Building2 size={14} /></div>
          </div>
          <div className="report-stat-value">4</div>
          <div className="report-stat-trend trend-neutral">
            <span style={{ color: 'var(--text-muted)' }}>Hospitals in your exchange network</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="chart-title">Hospital Exchange Balance Sheet</h2>
        <p className="page-subtitle" style={{ marginTop: '0.25rem', marginBottom: '1.5rem' }}>
          Track how many units you have supplied to and received from other hospitals.
        </p>
        
        <table className="transactions-table">
          <thead>
            <tr>
              <th>HOSPITAL NAME</th>
              <th style={{ textAlign: 'center' }}>UNITS GIVEN (OUT)</th>
              <th style={{ textAlign: 'center' }}>UNITS RECEIVED (IN)</th>
              <th style={{ textAlign: 'center' }}>NET BALANCE</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {networkStats.map((stat, idx) => {
              const isPositive = stat.balance.startsWith('+');
              const isNegative = stat.balance.startsWith('-');
              const isZero = stat.balance === '0';
              
              return (
                <tr key={idx}>
                  <td style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Building2 size={16} color="var(--text-muted)" /> {stat.hospital}
                  </td>
                  <td style={{ textAlign: 'center', color: '#16a34a', fontWeight: 600 }}>{stat.given}</td>
                  <td style={{ textAlign: 'center', color: '#3b82f6', fontWeight: 600 }}>{stat.received}</td>
                  <td style={{ textAlign: 'center', fontWeight: 700, fontSize: '1.1rem' }}>
                    <span style={{ color: isPositive ? '#16a34a' : isNegative ? '#dc2626' : 'var(--text-muted)' }}>
                      {stat.balance}
                    </span>
                  </td>
                  <td>
                    {isPositive && <span className="status-pill accepted" style={{ display: 'inline-flex' }}>Creditor</span>}
                    {isNegative && <span className="status-pill rejected" style={{ display: 'inline-flex' }}>Debtor</span>}
                    {isZero && <span className="status-pill pending" style={{ display: 'inline-flex', backgroundColor: '#f1f5f9', color: '#475569' }}>Settled</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportsNetwork;
