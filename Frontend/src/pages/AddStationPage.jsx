import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { OwnerNavbar } from '../components/OwnerNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';

export const AddStationPage = () => {
  const navigate = useNavigate();

  // State
  const [stationName, setStationName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const handleSaveStation = async (e) => {
    e.preventDefault();
    if (!stationName || !address || !city || !state) {
      showToast('Please fill out all fields.');
      return;
    }

    if (stationName.length < 5 || stationName.length > 100) {
      showToast('Station Name must be between 5 and 100 characters.');
      return;
    }

    if (address.length < 5 || address.length > 200) {
      showToast('Address must be between 5 and 200 characters.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch('/api/chargingStation/', {
        method: 'POST',
        body: JSON.stringify({
          stationName,
          address,
          city,
          state,
          latitude: 21.1702,
          longitude: 72.8311
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create charging station.');
      }

      showToast('Station saved successfully!', 'success');
      setTimeout(() => {
        navigate('/owner/dashboard');
      }, 1500);
    } catch (err) {
      showToast(err.message || 'Failed to create station.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background text-on-background font-body-base antialiased min-h-screen flex flex-col">
      <OwnerNavbar />
      
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
      )}

      {/* Content Canvas */}
      <main className="flex-1 p-padding-page-x max-w-container-max mx-auto w-full py-section-gap flex flex-col justify-start text-left">
        {/* Header Section */}
        <div className="mb-section-gap">
          <Link to="/owner/dashboard" className="flex items-center gap-2 text-[#10b77f] font-label-bold-caps mb-2 hover:underline">
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>BACK TO STATIONS</span>
          </Link>
          <h1 className="text-display-xl font-display-xl text-on-background uppercase tracking-tight">ADD NEW STATION</h1>
          <p className="text-outline mt-1 font-body-base">Provision a new high-output charging terminal into the VoltVerse grid infrastructure.</p>
        </div>

        {/* Form Grid */}
        <form className="space-y-card-gap" onSubmit={handleSaveStation}>
          {/* General Information Section */}
          <section className="bg-[#1c2723] border border-[#3b544b] p-padding-card rounded-xl shadow-xl">
            <div className="flex items-center gap-2 mb-6 border-b border-[#3b544b] pb-4">
              <span className="material-symbols-outlined text-[#10b77f]">info</span>
              <h2 className="text-headline-md font-headline-md text-white">General Information</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-label-bold-caps text-outline uppercase tracking-wider">Station Name</label>
                <input 
                  id="stationName" 
                  required 
                  className="w-full bg-background border border-outline-variant text-on-surface rounded-lg focus:border-[#10b77f] focus:ring-1 focus:ring-[#10b77f] focus:outline-none transition-all p-3" 
                  placeholder="e.g. North Plaza Hub 01" 
                  type="text"
                  value={stationName}
                  onChange={(e) => setStationName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-label-bold-caps text-outline uppercase tracking-wider">Physical Address</label>
                <input 
                  id="address" 
                  required 
                  className="w-full bg-background border border-outline-variant text-on-surface rounded-lg focus:border-[#10b77f] focus:ring-1 focus:ring-[#10b77f] focus:outline-none transition-all p-3" 
                  placeholder="123 Energy Way" 
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-label-bold-caps text-outline uppercase tracking-wider">City</label>
                <input 
                  id="city" 
                  required 
                  className="w-full bg-background border border-outline-variant text-on-surface rounded-lg focus:border-[#10b77f] focus:ring-1 focus:ring-[#10b77f] focus:outline-none transition-all p-3" 
                  placeholder="Metro City" 
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-label-bold-caps text-outline uppercase tracking-wider">State/Region</label>
                <input 
                  id="state" 
                  required 
                  className="w-full bg-background border border-outline-variant text-on-surface rounded-lg focus:border-[#10b77f] focus:ring-1 focus:ring-[#10b77f] focus:outline-none transition-all p-3" 
                  placeholder="District 9" 
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Primary Action */}
          <div className="pt-6">
            <button 
              className="w-full h-16 bg-primary-container text-background font-bold text-headline-md rounded-xl flex items-center justify-center gap-4 hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_0_25px_rgba(16,183,127,0.2)]" 
              type="submit"
              disabled={loading}
            >
              <span className="material-symbols-outlined">save</span>
              {loading ? 'SAVING...' : 'SAVE STATION'}
            </button>
          </div>
        </form>

        {/* Technical Specs Footer */}
        <footer className="mt-section-gap grid grid-cols-2 md:grid-cols-4 gap-4 py-8 border-t border-[#3b544b] w-full">
          <div className="space-y-1">
            <p className="text-[10px] text-outline uppercase font-bold tracking-widest">Protocol</p>
            <p className="text-body-base text-on-background font-medium">OCPP 2.0.1</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-outline uppercase font-bold tracking-widest">Grid Phase</p>
            <p className="text-body-base text-on-background font-medium">Three-Phase</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-outline uppercase font-bold tracking-widest">Auth Type</p>
            <p className="text-body-base text-on-background font-medium">RFID/Plug&Charge</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] text-outline uppercase font-bold tracking-widest">Last Update</p>
            <p className="text-body-base text-on-background font-medium">Oct 24, 2023</p>
          </div>
        </footer>
      </main>
    </div>
  );
};
