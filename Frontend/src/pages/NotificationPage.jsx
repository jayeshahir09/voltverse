import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserNavbar } from '../components/UserNavbar';
import { OwnerNavbar } from '../components/OwnerNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';
import { Spinner } from '../components/Spinner';

export const NotificationPage = () => {
  const { role } = useAuth();
  
  // State
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const showToast = (message) => {
    setToastMessage(message);
  };

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await apiFetch('/api/notification/');
      if (!response.ok) {
        throw new Error('Failed to load notifications');
      }
      const data = await response.json();
      setNotifications(data || []);

      // Proactively mark unread as read
      const unread = data?.filter(n => !n.isRead) || [];
      if (unread.length > 0) {
        await Promise.all(unread.map(n => 
          apiFetch(`/api/notification/${n.notificationId}/read`, { method: 'PATCH' })
        ));
      }
    } catch (err) {
      showToast(err.message || 'Error loading notifications.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 text-white min-h-screen flex flex-col font-sans text-left">
      {role === 'OWNER' ? <OwnerNavbar /> : <UserNavbar />}
      
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage('')} />
      )}

      {/* CONTENT AREA */}
      <main className="flex-1 flex flex-col items-center px-6 py-8">
        <h2 className="text-2xl font-bold mb-6">Notifications</h2>

        {loading ? (
          <Spinner text="Fetching notifications..." />
        ) : notifications.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-lg">
            📭 No notifications for you
          </div>
        ) : (
          <div className="w-full max-w-2xl space-y-4">
            {notifications.map((n) => {
              const bgClass = n.isRead ? "bg-slate-800 border-slate-700" : "bg-emerald-500/10 border-emerald-500/30";
              return (
                <div key={n.notificationId} className={`p-4 rounded border text-left ${bgClass}`}>
                  <h4 className="font-bold text-white">{n.title || ''}</h4>
                  <p className="text-sm text-slate-300">{n.message || ''}</p>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
