import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Lock, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';
import { AuthSidebar } from './Login';
import api from '../services/api';
import './Auth.css';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Phone, 2: Code & New Password
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ phone: '', code: '', newPassword: '' });

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { phone: formData.phone });
      setStep(2);
      alert('Verification code printed in Server Console (Simulated SMS)');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to send code');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/reset-password', formData);
      alert('Password reset successful! You can now login.');
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.error || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <AuthSidebar 
          title="Vita Flux" 
          description="Recover your access. Securely reset your hospital administrator password."
        />
        
        <div className="auth-form-section">
          <div className="auth-header">
            <Link to="/login" className="back-link"><ArrowLeft size={16} /> Back to Login</Link>
            <h2>{step === 1 ? 'Forgot Password' : 'Reset Password'}</h2>
            <p>{step === 1 ? 'Enter your registered phone number to receive a code' : 'Enter the code sent to your phone'}</p>
          </div>
          
          {step === 1 ? (
            <form className="auth-form" onSubmit={handleRequestCode}>
              <div className="auth-form-group">
                <label className="auth-label">Admin Phone Number</label>
                <div className="auth-input-wrapper">
                  <input 
                    type="text" required className="auth-input has-icon" 
                    placeholder="01000000000"
                    value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
                  <Phone size={16} className="input-icon" />
                </div>
              </div>
              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Send Code'}
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleResetPassword}>
              <div className="auth-form-group">
                <label className="auth-label">Verification Code</label>
                <input 
                  type="text" required className="auth-input" placeholder="6-digit code"
                  value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})}
                />
              </div>
              <div className="auth-form-group">
                <label className="auth-label">New Password</label>
                <div className="auth-input-wrapper">
                  <input 
                    type="password" required className="auth-input has-icon" 
                    value={formData.newPassword} onChange={e => setFormData({...formData, newPassword: e.target.value})}
                  />
                  <Lock size={16} className="input-icon" />
                </div>
              </div>
              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Reset Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
