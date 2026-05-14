import React, { useState, useEffect } from 'react';
import { Network, Plus, CheckCircle2, XCircle, Clock, Building2, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { io } from 'socket.io-client';
import api from '../services/api';
import './NetworkRequests.css';

const NetworkRequests = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('ALL'); // ALL or MY
  const [broadcasts, setBroadcasts] = useState([]);
  const [myBroadcasts, setMyBroadcasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hiddenRequests, setHiddenRequests] = useState([]); // To handle rejected requests locally
  
  // New Request Form State
  const [newReq, setNewReq] = useState({ blood_type: '', component: 'WHOLE', quantity: 1, urgency: 'NORMAL' });

  const fetchData = async () => {
    try {
      const [allRes, myRes] = await Promise.all([
        api.get('/network/broadcasts'),
        api.get('/network/my-broadcasts')
      ]);
      setBroadcasts(allRes.data.data);
      setMyBroadcasts(myRes.data.data);
    } catch (error) {
      console.error('Error fetching broadcasts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Ensure connection works across devices on local network
    const backendPort = '5000';
    const host = window.location.hostname;
    const socketUrl = import.meta.env.VITE_API_URL || `http://${host}:${backendPort}`;
    
    const socket = io(socketUrl, { transports: ['websocket', 'polling'] });

    socket.on('new_broadcast', (data) => {
      console.log('📢 New broadcast received:', data);
      fetchData(); // System silently fetches and updates the list
    });

    socket.on('broadcast_accepted', () => {
      fetchData();
    });

    return () => socket.disconnect();
  }, []);

  const handleReject = (id) => {
    setHiddenRequests([...hiddenRequests, id]);
  };

  const handleAccept = async (id) => {
    try {
      await api.patch(`/network/broadcasts/${id}/accept`);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to accept');
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.patch(`/network/broadcasts/${id}/cancel`);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to cancel');
    }
  };

  const handleSubmit = async () => {
    if (!newReq.blood_type) return alert('Please select blood type');
    try {
      await api.post('/network/broadcasts', newReq);
      setIsModalOpen(false);
      setNewReq({ blood_type: '', component: 'WHOLE', quantity: 1, urgency: 'NORMAL' });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to create request');
    }
  };

  if (loading) return <div className="loading-container">{t('common.loading')}</div>;

  const currentList = activeTab === 'ALL' 
    ? broadcasts.filter(req => !hiddenRequests.includes(req.id)) 
    : myBroadcasts;

  return (
    <div className="network-container">
      <div className="network-header">
        <div>
          <h1 className="page-title">{t('common.network')}</h1>
          <p className="page-subtitle">Real-time blood needs across the network</p>
        </div>
        <button className="new-request-btn" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} />
          {t('network.new_request')}
        </button>
      </div>

      <div className="network-tabs">
        <button 
          className={`network-tab ${activeTab === 'ALL' ? 'active' : ''}`}
          onClick={() => setActiveTab('ALL')}
        >
          All Requests
        </button>
        <button 
          className={`network-tab ${activeTab === 'MY' ? 'active' : ''}`}
          onClick={() => setActiveTab('MY')}
        >
          My Broadcasts
        </button>
      </div>

      <div className="requests-list">
        {currentList.map(req => (
          <div className={`request-card ${req.status === 'FULFILLED' ? 'accepted' : ''}`} key={req.id}>
            <div className="request-info">
              <div className="request-hospital-name">
                <Building2 size={18} color="var(--text-muted)" />
                {req.hospital_name || 'My Request'}
                <span className={`urgency-pill ${req.urgency.toLowerCase()}`}>{req.urgency}</span>
                {req.status === 'FULFILLED' && <span className="status-badge">ACCEPTED</span>}
              </div>
              <div className="request-details">
                <div className="detail-item">
                  <span className="blood-badge">{req.blood_type}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{req.quantity} Units ({req.component})</span>
                </div>
                {req.governorate && (
                  <div className="detail-item" style={{ marginLeft: '1rem' }}>
                    <MapPin size={14} /> {req.governorate}
                  </div>
                )}
                <div className="detail-item" style={{ marginLeft: '1rem' }}>
                  <Clock size={14} /> {new Date(req.created_at).toLocaleTimeString()}
                </div>
              </div>
            </div>
            <div className="request-actions">
              {/* Actions for All Requests Tab (Other Hospitals) */}
              {activeTab === 'ALL' && req.status === 'OPEN' && (
                <>
                  <button className="action-btn accept" onClick={() => handleAccept(req.id)}>
                    <CheckCircle2 size={16} /> Help / Accept
                  </button>
                  <button className="action-btn reject" onClick={() => handleReject(req.id)}>
                    <XCircle size={16} /> Reject
                  </button>
                </>
              )}

              {/* Actions for My Broadcasts Tab (Your Own Requests) */}
              {activeTab === 'MY' && req.status === 'OPEN' && (
                <button className="action-btn cancel" onClick={() => handleCancel(req.id)}>
                  <XCircle size={16} /> Cancel Request
                </button>
              )}
            </div>
          </div>
        ))}
        {currentList.length === 0 && <div className="empty-state">No requests found</div>}
      </div>

      {/* New Request Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Create Network Broadcast</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>
                <XCircle size={24} />
              </button>
            </div>
            <div className="modal-form">
              <div className="form-group">
                <label className="form-label">Blood Type</label>
                <select 
                  className="form-select"
                  value={newReq.blood_type}
                  onChange={(e) => setNewReq({...newReq, blood_type: e.target.value})}
                >
                  <option value="">Select Type</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={newReq.quantity}
                    onChange={(e) => setNewReq({...newReq, quantity: parseInt(e.target.value)})}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Urgency</label>
                  <select 
                    className="form-select"
                    value={newReq.urgency}
                    onChange={(e) => setNewReq({...newReq, urgency: e.target.value})}
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="URGENT">Urgent</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="action-btn cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="new-request-btn" onClick={handleSubmit}>Broadcast Request</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkRequests;
