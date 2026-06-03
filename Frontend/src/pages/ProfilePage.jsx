import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserNavbar } from '../components/UserNavbar';
import { OwnerNavbar } from '../components/OwnerNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';
import { Spinner } from '../components/Spinner';

export const ProfilePage = () => {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  // State
  const [profile, setProfile] = useState({ name: '', email: '', mobileNumber: '' });
  const [loading, setLoading] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null); // null or 0, 1, 2
  const [editValues, setEditValues] = useState({ name: '', email: '', mobileNumber: '' });
  const [savingIndex, setSavingIndex] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');

  const configItems = [
    { icon: 'person', label: 'Full Name', field: 'name', patchField: 'name' },
    { icon: 'mail', label: 'Email Address', field: 'email', patchField: 'email' },
    { icon: 'call', label: 'Mobile Number', field: 'mobileNumber', patchField: 'mobileNumber' }
  ];

  const iconPaths = {
    person: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />,
    mail: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />,
    call: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const fetchProfile = async () => {
    setLoading(true);
    const profileUrl = role === 'OWNER' 
      ? '/api/stationOwner/profile' 
      : '/api/user/profile';

    try {
      const response = await apiFetch(profileUrl);
      if (!response.ok) {
        throw new Error('Failed to retrieve profile data.');
      }
      const data = await response.json();
      setProfile({
        name: data.name || '',
        email: data.email || '',
        mobileNumber: data.mobileNumber || ''
      });
      setEditValues({
        name: data.name || '',
        email: data.email || '',
        mobileNumber: data.mobileNumber || ''
      });
    } catch (err) {
      showToast(err.message || 'Error loading profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = (index) => {
    setEditingIndex(index);
    setEditValues({ ...profile });
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
  };

  const handleInputChange = (field, val) => {
    setEditValues(prev => ({ ...prev, [field]: val }));
  };

  const handleSaveField = async (index, patchField, field) => {
    const newValue = editValues[field]?.trim();
    if (!newValue) {
      showToast('Please enter a value');
      return;
    }

    if (field === 'mobileNumber' && (newValue.length !== 10 || !/^\d+$/.test(newValue))) {
      showToast('Mobile number must be exactly 10 digits.');
      return;
    }

    setSavingIndex(index);
    const patchUrl = role === 'OWNER' ? '/api/stationOwner' : '/api/user';

    try {
      const response = await apiFetch(patchUrl, {
        method: 'PATCH',
        body: JSON.stringify({ [patchField]: newValue })
      });

      if (!response.ok) {
        throw new Error('Update failed');
      }

      const data = await response.json();
      showToast('Profile updated successfully.', 'success');
      setProfile({
        name: data.name || '',
        email: data.email || '',
        mobileNumber: data.mobileNumber || ''
      });
      setEditingIndex(null);
    } catch (err) {
      showToast(err.message || 'Failed to save changes.');
    } finally {
      setSavingIndex(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="bg-gray-950 text-white min-h-screen flex flex-col font-sans text-left">
      {role === 'OWNER' ? <OwnerNavbar /> : <UserNavbar />}
      
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
      )}

      <main className="flex flex-col items-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-2xl">
          <div className="mb-8">
            <h2 className="text-white text-2xl sm:text-3xl font-extrabold tracking-tight">
              {role === 'OWNER' ? 'Owner Profile' : 'User Profile'}
            </h2>
            <p className="text-gray-400 mt-1 text-sm sm:text-base">Manage your account details and application preferences</p>
          </div>

          {loading ? (
            <Spinner text="Retrieving profile details..." />
          ) : (
            <div className="grid gap-8">
              {/* Profile Header */}
              <div className="bg-gray-800 rounded-xl border border-white/5 overflow-hidden">
                <div className="h-32 bg-gradient-to-r from-emerald-500/20 to-emerald-500/5"></div>
                <div className="px-8 pb-8 -mt-16 flex flex-col items-center text-center">
                  <div className="relative">
                    <div 
                      className="w-32 h-32 rounded-full border-4 border-emerald-500 bg-cover bg-center shadow-2xl flex items-center justify-center bg-gray-700" 
                      style={{ backgroundImage: `url('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop')` }}
                    >
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="text-2xl font-bold text-white">{profile.name || 'Loading...'}</h3>
                  </div>
                </div>
              </div>

              {/* Info Items */}
              <div className="divide-y divide-white/5 rounded-2xl bg-gray-900 border border-white/5 overflow-hidden">
                {configItems.map((item, index) => {
                  const val = profile[item.field] || '';
                  const editVal = editValues[item.field] || '';
                  const isEditing = editingIndex === index;
                  const hasChanges = editVal !== val;

                  return (
                    <div key={item.id} className="flex items-center justify-between px-6 py-5 hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center gap-4 w-full">
                        <div className="flex items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 w-12 h-12 shrink-0">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {iconPaths[item.icon]}
                          </svg>
                        </div>
                        <div className="flex flex-col w-full text-left">
                          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">{item.label}</p>
                          
                          {!isEditing ? (
                            <div>
                              <p className="text-white font-medium">{val}</p>
                            </div>
                          ) : (
                            <div className="w-full max-w-sm">
                              <input 
                                type="text" 
                                className="mt-1 w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                                value={editVal}
                                onChange={(e) => handleInputChange(item.field, e.target.value)}
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      {!isEditing ? (
                        <div>
                          <button onClick={() => handleStartEdit(index)} className="text-emerald-500 hover:bg-emerald-500/10 p-2 rounded-lg transition-all">
                            ✏️
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2 ml-4">
                          {hasChanges && (
                            <button 
                              onClick={() => handleSaveField(index, item.patchField, item.field)} 
                              className="text-xs font-bold bg-emerald-500 text-black px-3 py-1 rounded-lg hover:bg-emerald-600 transition-colors"
                              disabled={savingIndex === index}
                            >
                              {savingIndex === index ? 'Saving' : 'Save'}
                            </button>
                          )}
                          <button onClick={handleCancelEdit} className="text-xs font-bold text-gray-400 hover:text-white transition-colors py-1 px-2">
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-center mt-8 mb-4">
            <button onClick={handleLogout} className="text-white px-8 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 transition-colors font-semibold shadow-lg shadow-amber-400/20">
              Log Out
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
