import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Droplet, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import './Auth.css';

export const AuthSidebar = () => (
  <motion.div 
    initial={{ opacity: 0, x: -50 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.8 }}
    className="auth-sidebar"
  >
    <div className="auth-sidebar-content">
      <motion.div 
        animate={{ 
          scale: [1, 1.05, 1],
        }}
        transition={{ 
          duration: 3, 
          repeat: Infinity,
          ease: "easeInOut" 
        }}
        className="auth-logo-container"
      >
        {/* SVG Logo approximating the uploaded image */}
        <svg width="150" height="150" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M100 130 C120 80 180 40 180 40 C140 50 110 70 100 130 Z" fill="#ef4444"/>
          <path d="M100 130 C80 80 20 40 20 40 C60 50 90 70 100 130 Z" fill="#dc2626"/>
          <path d="M100 130 C120 80 180 40 180 40 C140 60 120 80 100 130 Z" fill="#ef4444"/>
          <path d="M100 130 C80 80 20 40 20 40 C60 60 80 80 100 130 Z" fill="#dc2626"/>
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '-1rem' }}>
          <h1 className="brand-title">Vita Flux</h1>
          <div className="brand-subtitle">FLOW OF LIFE</div>
        </div>
      </motion.div>
    </div>
  </motion.div>
);

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/hospital/login', formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('admin', JSON.stringify(res.data.admin));
      if (onLogin) onLogin();
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="auth-card"
      >
        <AuthSidebar 
          title="Vita Flux" 
          description="Advanced Blood Bank Management. Secure hospital operations in real time."
        />
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="auth-form-section"
        >
          <div className="auth-header">
            <h2>Welcome Back</h2>
            <p>Sign in to manage your hospital blood inventory</p>
          </div>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-form-group">
              <label className="auth-label">Email Address</label>
              <input 
                type="email" required
                className="auth-input login-input" 
                placeholder="admin@hospital.com"
                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            
            <div className="auth-form-group">
              <label className="auth-label">Password</label>
              <div className="auth-input-wrapper">
                <input 
                  type={showPassword ? "text" : "password"} required
                  className="auth-input login-input" 
                  value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                />
                <div className="input-icon" onClick={() => setShowPassword(!showPassword)} style={{ cursor: 'pointer' }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </div>
              </div>
            </div>
            
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit" 
              className="auth-submit-btn" 
              disabled={loading}
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : 'Sign In Securely'}
            </motion.button>
            
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <Link to="/forgot-password" style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600 }}>
                Forgot Password?
              </Link>
            </div>
          </form>
          
          <div className="auth-footer">
            Don't have an account? <Link to="/register" className="auth-link">Register Hospital</Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;
