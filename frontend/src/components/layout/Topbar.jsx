import React, { useState, useEffect, useRef } from 'react';
import { Bell, Languages, User, Building2, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { io } from 'socket.io-client';
import { Link } from 'react-router-dom';
import './Topbar.css';

const Topbar = () => {
  const { i18n } = useTranslation();
  const admin = JSON.parse(localStorage.getItem('admin') || '{}');
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const audioRef = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3'));

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001');

    socket.on('new_broadcast', (data) => {
      // Professional Mode: Notify only for OTHER hospitals
      if (data.hospital_id !== admin.hospital_id) {
        const newNotif = {
          id: Date.now(),
          text: `New request for ${data.blood_type} from ${data.hospital_name}`,
          time: new Date().toLocaleTimeString(),
          link: '/network-requests',
          read: false
        };
        setNotifications(prev => [newNotif, ...prev].slice(0, 5));
        
        // Play sound
        const audio = new Audio('https://tones.adityaverma.in/ding.mp3');
        audio.play().catch(err => console.log('Audio play failed:', err));
      }
    });

    socket.on('broadcast_accepted', (data) => {
      // Notify only if I am the one who sent the request
      if (data.sender_hospital_id === admin.hospital_id) {
        const newNotif = {
          id: Date.now(),
          text: `${data.accepter_name} accepted your ${data.blood_type} request!`,
          time: new Date().toLocaleTimeString(),
          link: '/network-requests',
          read: false,
          type: 'success'
        };
        setNotifications(prev => [newNotif, ...prev].slice(0, 5));
        
        // Play sound
        const audio = new Audio('https://tones.adityaverma.in/ding.mp3');
        audio.play().catch(err => console.log('Audio play failed:', err));
      }
    });

    return () => socket.disconnect();
  }, [admin.hospital_id]);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <div className="topbar">
      <div className="topbar-left">
        <div className="hospital-badge">
          <Building2 size={16} />
          <span>{admin.hospital_name || 'VitaFlux Hospital'}</span>
        </div>
      </div>

      <div className="topbar-right">
        <button className="lang-toggle-btn" onClick={toggleLanguage}>
          <Languages size={16} style={{ marginInlineEnd: '0.5rem' }} />
          {i18n.language === 'en' ? 'العربية' : 'English'}
        </button>

        <div className="notification-wrapper">
          <div className="notification-bell" onClick={() => {
            setShowDropdown(!showDropdown);
            if (!showDropdown) setNotifications(prev => prev.map(n => ({...n, read: true})));
          }}>
            <Bell size={20} className={notifications.length > 0 ? 'bell-ringing' : ''} />
            {notifications.filter(n => !n.read).length > 0 && (
              <div className="notification-badge">{notifications.filter(n => !n.read).length}</div>
            )}
          </div>

          {showDropdown && (
            <div className="notification-dropdown">
              <div className="dropdown-header">
                Notifications
              </div>
              <div className="dropdown-list">
                {notifications.length === 0 ? (
                  <div className="empty-notif">No new notifications</div>
                ) : (
                  notifications.map(n => (
                    <Link to={n.link} key={n.id} className="notif-item" onClick={() => setShowDropdown(false)}>
                      <div className="notif-content">
                        <p>{n.text}</p>
                        <span>{n.time}</span>
                      </div>
                      <ExternalLink size={12} />
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="user-profile">
          <div className="user-info">
            <span className="user-name">{admin.full_name || 'Admin'}</span>
            <span className="user-role">{admin.role || 'Administrator'}</span>
          </div>
          <div className="user-avatar">
            <User size={20} color="white" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
