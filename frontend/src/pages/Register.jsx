import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Phone, Loader2 } from 'lucide-react';
import { AuthSidebar } from './Login';
import api from '../services/api';
import './Auth.css';

const Register = ({ onLogin }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [governorates, setGovernorates] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    hospital_name: '',
    hospital_phone: '',
    governorate_id: '',
    city: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    api.get('/governorates').then(res => setGovernorates(res.data.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) return alert("Passwords don't match");
    
    setLoading(true);
    try {
      const res = await api.post('/hospital/register', {
        name: formData.hospital_name,
        governorate_id: parseInt(formData.governorate_id),
        city: formData.city,
        address: '',
        phone: formData.hospital_phone,
        email: formData.email,
        password: formData.password
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('admin', JSON.stringify(res.data.admin));
      if (onLogin) onLogin();
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="auth-card register-mode"
      >
        <AuthSidebar 
          title="Vita Flux" 
          description="Join the network. Connect your hospital and start managing your blood inventory today."
        />
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="auth-form-section" style={{ padding: '2rem 3rem' }}
        >
          <div className="auth-header">
            <h2>Create Account</h2>
            <p>Register your hospital and admin account</p>
          </div>
          
          <form className="auth-form-grid" onSubmit={handleSubmit}>
            <div className="auth-form-group">
              <label className="auth-label">Full Name <span className="required">*</span></label>
              <input 
                type="text" required className="auth-input" placeholder="Dr. John Doe" 
                value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})}
              />
            </div>
            
            <div className="auth-form-group">
              <label className="auth-label">Email Address <span className="required">*</span></label>
              <input 
                type="email" required className="auth-input" placeholder="admin@hospital.com" 
                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            
            <div className="auth-form-group">
              <label className="auth-label">Admin Phone <span className="required">*</span></label>
              <div className="auth-input-wrapper">
                <input 
                  type="text" required className="auth-input has-icon" placeholder="01000000000" 
                  value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                />
                <Phone size={16} className="input-icon" />
              </div>
            </div>

            <div className="auth-form-group">
              <label className="auth-label">Hospital Name <span className="required">*</span></label>
              <input 
                type="text" required className="auth-input" placeholder="Cairo Medical Center" 
                value={formData.hospital_name} onChange={e => setFormData({...formData, hospital_name: e.target.value})}
              />
            </div>

            <div className="auth-form-group">
              <label className="auth-label">Hospital Phone <span className="required">*</span></label>
              <input 
                type="text" required className="auth-input" placeholder="02 1234567" 
                value={formData.hospital_phone} onChange={e => setFormData({...formData, hospital_phone: e.target.value})}
              />
            </div>
            
            <div className="auth-form-group">
              <label className="auth-label">Governorate <span className="required">*</span></label>
              <select 
                className="auth-input" required style={{ appearance: 'auto' }}
                value={formData.governorate_id} onChange={e => setFormData({...formData, governorate_id: e.target.value})}
              >
                <option value="">Select Governorate</option>
                {governorates.map(g => <option key={g.id} value={g.id}>{g.name_en}</option>)}
              </select>
            </div>
            
            <div className="auth-form-group">
              <label className="auth-label">Password <span className="required">*</span></label>
              <div className="auth-input-wrapper">
                <input 
                  type={showPassword ? "text" : "password"} required className="auth-input has-icon" 
                  value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                />
                <div className="input-icon" onClick={() => setShowPassword(!showPassword)} style={{ cursor: 'pointer' }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </div>
              </div>
            </div>
            
            <div className="auth-form-group">
              <label className="auth-label">Confirm Password <span className="required">*</span></label>
              <input 
                type="password" required className="auth-input" 
                value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
              />
            </div>
            
            <div className="auth-form-group full-width" style={{ marginTop: '1rem' }}>
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit" 
                className="auth-submit-btn" 
                disabled={loading}
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Create Account'}
              </motion.button>
            </div>
          </form>
          
          <div className="auth-footer">
            Already have an account? <Link to="/login" className="auth-link">Sign In</Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Register;
