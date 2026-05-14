import React, { useState, useEffect } from 'react';
import { Minus, Plus, AlertTriangle, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import './AddRemoveBlood.css';

const AddRemoveBlood = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [availableBatches, setAvailableBatches] = useState([]);

  // Form States
  const [dispatchForm, setDispatchForm] = useState({ blood_type: '', unit_number: '' });
  const [addForm, setAddForm] = useState({ 
    unit_number: '',
    blood_type: '', 
    component: 'WHOLE', 
    quantity: 1, 
    collection_date: new Date().toISOString().split('T')[0],
    expiry_date: '' 
  });

  useEffect(() => {
    fetchAvailable();
  }, []);

  const fetchAvailable = async () => {
    try {
      const res = await api.get('/batches');
      setAvailableBatches(res.data.data);
    } catch (err) { console.error(err); }
  };

  // Auto-calculate expiry date
  useEffect(() => {
    if (addForm.collection_date) {
      const date = new Date(addForm.collection_date);
      let daysToAdd = 35;
      if (addForm.component === 'PLATELETS') daysToAdd = 5;
      if (addForm.component === 'PLASMA') daysToAdd = 365;
      date.setDate(date.getDate() + daysToAdd);
      setAddForm(prev => ({ ...prev, expiry_date: date.toISOString().split('T')[0] }));
    }
  }, [addForm.collection_date, addForm.component]);

  const handleAdd = async () => {
    if (!addForm.unit_number || !addForm.blood_type || !addForm.expiry_date) {
      return alert('Please fill all fields');
    }
    setLoading(true);
    try {
      await api.post('/batches', addForm);
      setMessage({ type: 'success', text: `Blood bag ${addForm.unit_number} added!` });
      setAddForm({ ...addForm, unit_number: '' });
      fetchAvailable();
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to add blood bags.' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDispatch = async () => {
    if (!dispatchForm.unit_number || !dispatchForm.blood_type) {
      return alert('Please enter both Blood Type and Bag Number');
    }
    
    const searchNumber = dispatchForm.unit_number.trim().toLowerCase();
    const searchType = dispatchForm.blood_type;

    // Find matching batch (Type + Number) - Case Insensitive
    const batch = availableBatches.find(
      b => b.blood_type === searchType && 
      String(b.unit_number || '').trim().toLowerCase() === searchNumber
    );

    if (!batch) {
      const otherTypeBatch = availableBatches.find(b => String(b.unit_number || '').trim().toLowerCase() === searchNumber);
      if (otherTypeBatch) {
        return alert(`Unit ${dispatchForm.unit_number} found with blood type ${otherTypeBatch.blood_type}. Please select ${otherTypeBatch.blood_type} to dispatch it.`);
      }
      return alert(`No available bag found with number: ${dispatchForm.unit_number}. Available units for ${searchType} are: ${availableBatches.filter(b => b.blood_type === searchType).map(b => b.unit_number).join(', ') || 'None'}`);
    }

    setLoading(true);
    try {
      await api.patch(`/batches/${batch.id}`, { status: 'USED', reason: 'USAGE' });
      setMessage({ type: 'success', text: `Blood unit ${searchNumber.toUpperCase()} dispatched successfully!` });
      setDispatchForm({ blood_type: '', unit_number: '' });
      fetchAvailable();
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to dispatch unit.' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  return (
    <div className="add-remove-page">
      <div className="page-header">
        <h1 className="page-title">Blood Bag Management</h1>
        <p className="page-subtitle">Update your inventory in real-time</p>
      </div>

      {message && (
        <div className={`global-banner ${message.type}`}>
          {message.type === 'success' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
          {message.text}
        </div>
      )}

      <div className="add-remove-grid">
        {/* Dispatch Blood Unit Card */}
        <div className="action-card danger">
          <div className="card-header-bar">
            <span className="card-title">DISPATCH UNIT (MEDICAL USE)</span>
            <div className="icon-btn">
              <Minus size={16} strokeWidth={3} />
            </div>
          </div>
          
          <div className="form-body">
            <div className="form-group">
              <label className="form-label">Step 1: Select Blood Type</label>
              <select 
                className="form-select" 
                value={dispatchForm.blood_type}
                onChange={(e) => setDispatchForm({ ...dispatchForm, blood_type: e.target.value })}
              >
                <option value="">Select Type</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Step 2: Enter Bag Number (Unit ID)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. BB-101"
                value={dispatchForm.unit_number || ''}
                onChange={(e) => setDispatchForm({...dispatchForm, unit_number: e.target.value})}
              />
              
              {/* Helpful hint showing available numbers */}
              {dispatchForm.blood_type && (
                <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Available in stock: {availableBatches
                    .filter(b => b.blood_type === dispatchForm.blood_type)
                    .map(b => b.unit_number)
                    .slice(0, 5)
                    .join(', ') || 'None'}
                </div>
              )}
            </div>

            <button type="button" className="btn-submit" onClick={handleDispatch} disabled={loading || !dispatchForm.unit_number || !dispatchForm.blood_type}>
              {loading ? 'Processing...' : 'Confirm Dispatch'}
            </button>

            <div className="banner warning">
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>Make sure the unit number matches the physical bag label.</span>
            </div>
          </div>
        </div>

        {/* Add Blood Bags Card */}
        <div className="action-card info">
          <div className="card-header-bar">
            <span className="card-title">ADD NEW SUPPLY</span>
            <div className="icon-btn">
              <Plus size={16} strokeWidth={3} />
            </div>
          </div>
          
          <div className="form-body">
            <div className="form-group">
              <label className="form-label">Blood Bag Number (Unit ID)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. BB-2024-001"
                required
                value={addForm.unit_number}
                onChange={(e) => setAddForm({...addForm, unit_number: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Blood Type</label>
              <select 
                className="form-select"
                value={addForm.blood_type}
                onChange={(e) => setAddForm({...addForm, blood_type: e.target.value})}
              >
                <option value="">Select Type</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Quantity (Units)</label>
              <input 
                type="number" 
                className="form-input" 
                min="1"
                value={addForm.quantity}
                onChange={(e) => setAddForm({...addForm, quantity: parseInt(e.target.value) || 1})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Component</label>
              <select 
                className="form-select"
                value={addForm.component}
                onChange={(e) => setAddForm({...addForm, component: e.target.value})}
              >
                <option value="WHOLE">Whole Blood</option>
                <option value="RBC">RBC</option>
                <option value="PLASMA">Plasma</option>
                <option value="PLATELETS">Platelets</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Collection Date</label>
              <input 
                type="date" 
                className="form-input" 
                value={addForm.collection_date}
                onChange={(e) => setAddForm({...addForm, collection_date: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Expiry Date (Auto-calculated)</label>
              <input 
                type="date" 
                className="form-input" 
                value={addForm.expiry_date}
                onChange={(e) => setAddForm({...addForm, expiry_date: e.target.value})}
                style={{ backgroundColor: 'var(--bg-main)', fontWeight: 600 }}
              />
            </div>

            <button type="button" className="btn-submit" onClick={handleAdd} disabled={loading}>
              {loading ? 'Processing...' : 'Add to Inventory'}
            </button>

            <div className="banner info">
              <CheckCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>The batch will be assigned a unique ID and added to real-time reports.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddRemoveBlood;
