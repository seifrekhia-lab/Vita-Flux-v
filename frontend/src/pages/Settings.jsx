import React, { useState } from 'react';
import { Settings as SettingsIcon, Lock, ShieldCheck, AlertCircle, Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import './Settings.css';

const Settings = () => {
  const { t } = useTranslation();
  const admin = JSON.parse(localStorage.getItem('admin') || '{}');
  
  // States for Name
  const [fullName, setFullName] = useState(admin.full_name || '');
  const [nameMessage, setNameMessage] = useState(null);
  const [nameLoading, setNameLoading] = useState(false);

  // States for Password
  const [passData, setPassData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passMessage, setPassMessage] = useState(null);
  const [passLoading, setPassLoading] = useState(false);

  const handleUpdateName = async (e) => {
    e.preventDefault();
    setNameLoading(true);
    setNameMessage(null);
    try {
      const res = await api.patch('/admin/profile', { full_name: fullName });
      localStorage.setItem('admin', JSON.stringify(res.data.admin));
      setNameMessage({ type: 'success', text: 'Name updated successfully!' });
      setTimeout(() => window.location.reload(), 1000); 
    } catch (error) {
      setNameMessage({ type: 'error', text: error.response?.data?.error || 'Failed to update name' });
    } finally {
      setNameLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passData.newPassword !== passData.confirmPassword) {
      return setPassMessage({ type: 'error', text: 'New passwords do not match' });
    }
    
    setPassLoading(true);
    setPassMessage(null);
    try {
      await api.patch('/admin/profile', { 
        currentPassword: passData.currentPassword, 
        newPassword: passData.newPassword 
      });
      setPassMessage({ type: 'success', text: 'Password updated successfully!' });
      setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      setPassMessage({ type: 'error', text: error.response?.data?.error || 'Failed to update password' });
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="settings-container">
      <div className="page-header">
        <h1 className="page-title">{t('common.settings')}</h1>
        <p className="page-subtitle">Manage your account and security preferences</p>
      </div>

      <div className="settings-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* PROFILE SECTION */}
          <div className="card settings-card">
            <div className="card-header-bar">
              <span className="card-title">
                <SettingsIcon size={18} style={{ marginInlineEnd: '0.5rem' }} />
                Profile Settings
              </span>
            </div>
            <form className="settings-form" onSubmit={handleUpdateName}>
              {nameMessage && (
                <div className={`form-alert ${nameMessage.type}`}>
                  {nameMessage.type === 'success' ? <ShieldCheck size={18} /> : <AlertCircle size={18} />}
                  {nameMessage.text}
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <input 
                    type="text" 
                    className="form-input"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                  <button type="submit" className="save-btn" style={{ width: 'auto', marginTop: 0, padding: '0 1.5rem' }} disabled={nameLoading}>
                    {nameLoading ? '...' : 'Update Name'}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* SECURITY SECTION */}
          <div className="card settings-card">
            <div className="card-header-bar">
              <span className="card-title">
                <Lock size={18} style={{ marginInlineEnd: '0.5rem' }} />
                Security Settings
              </span>
            </div>
            <form className="settings-form" onSubmit={handleUpdatePassword}>
              {passMessage && (
                <div className={`form-alert ${passMessage.type}`}>
                  {passMessage.type === 'success' ? <ShieldCheck size={18} /> : <AlertCircle size={18} />}
                  {passMessage.text}
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input 
                  type="password" 
                  className="form-input"
                  required
                  value={passData.currentPassword}
                  onChange={(e) => setPassData({...passData, currentPassword: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input 
                  type="password" 
                  className="form-input"
                  required
                  value={passData.newPassword}
                  onChange={(e) => setPassData({...passData, newPassword: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input 
                  type="password" 
                  className="form-input"
                  required
                  value={passData.confirmPassword}
                  onChange={(e) => setPassData({...passData, confirmPassword: e.target.value})}
                />
              </div>
              <button type="submit" className="save-btn" disabled={passLoading}>
                {passLoading ? 'Saving...' : <><Save size={18} /> Change Password</>}
              </button>
            </form>
          </div>
        </div>

        <div className="card info-card" style={{ height: 'fit-content' }}>
          <h3 className="info-title">Security Tips</h3>
          <ul className="info-list">
            <li>Use a password with at least 8 characters.</li>
            <li>Include numbers, symbols, and mixed-case letters.</li>
            <li>Don't use the same password you use for other sites.</li>
            <li>Change your password every few months.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Settings;
