import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserNavbar } from '../components/UserNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';

export const BookingPage = () => {
  const navigate = useNavigate();

  // Helper date functions
  const getToday = () => { 
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split("T")[0]; 
  };
  
  const getTomorrow = () => { 
    const d = new Date(); 
    d.setDate(d.getDate() + 1); 
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split("T")[0]; 
  };

  const formatDDMM = (dateStr) => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}`;
    }
    return dateStr;
  };

  const toTime = (time) => {
    return new Date(time).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  };

  // State
  const [station, setStation] = useState(null);
  const [chargers, setChargers] = useState([]);
  const [selectedCharger, setSelectedCharger] = useState(null);
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [duration, setDuration] = useState(0);
  const [cost, setCost] = useState(0);
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');

  useEffect(() => {
    const saved = localStorage.getItem("station");
    if (!saved) {
      navigate('/dashBoard');
      return;
    }
    try {
      const parsed = JSON.parse(saved);
      const s = parsed.stationDto || parsed;
      setStation(s);
      fetchChargers(s.stationId);
    } catch (e) {
      navigate('/dashBoard');
    }
  }, [navigate]);

  useEffect(() => {
    if (selectedCharger) {
      fetchSlots();
    }
  }, [selectedCharger, selectedDate]);

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const fetchChargers = async (stationId) => {
    try {
      const response = await apiFetch(`/api/charger/${stationId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch chargers.');
      }
      const data = await response.json();
      setChargers(data || []);
      if (data.length > 0) {
        setSelectedCharger(data[0]);
      }
    } catch (err) {
      showToast(err.message || 'Error loading chargers.');
    }
  };

  const fetchSlots = async () => {
    if (!selectedCharger) return;
    setSelectedSlot(null);
    setDuration(0);
    setCost(0);

    setLoading(true);
    try {
      const response = await apiFetch(`/api/slot/${selectedCharger.chargerId}?date=${selectedDate}`);
      if (!response.ok) {
        throw new Error('Failed to fetch slots.');
      }
      const data = await response.json();
      setSlots(data.content || data || []);
    } catch (err) {
      showToast(err.message || 'Error loading slots.');
      setSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const selectSlot = (slot) => {
    if (slot.slotStatus !== 'AVAILABLE') return;
    setSelectedSlot(slot);

    const start = new Date(slot.startTime);
    const end = new Date(slot.endTime);
    const diffMs = end - start;
    const dur = diffMs / (1000 * 60);
    setDuration(dur);

    const power = selectedCharger.powerKw || 0;
    const price = slot.pricePerSlot || selectedCharger.pricePerUnit || 0;
    const energy = (dur * power) / 60;
    setCost(energy * price);
  };

  const handleConfirmBooking = async () => {
    if (!selectedSlot) {
      showToast('Please Select Slot');
      return;
    }
    if (!cost || cost <= 0) {
      showToast('Cost is invalid');
      return;
    }

    setBookingLoading(true);
    try {
      const response = await apiFetch('/api/booking/book', {
        method: 'POST',
        body: JSON.stringify({
          slotDto: selectedSlot,
          chargerDto: selectedCharger,
          chargingStationDto: station,
          cost: cost
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to book slot');
      }

      showToast('Booking confirmed!', 'success');
      localStorage.removeItem('station');
      setTimeout(() => {
        navigate('/bookingHistory');
      }, 1500);
    } catch (err) {
      showToast(err.message || 'Booking failed.');
    } finally {
      setBookingLoading(false);
    }
  };

  const openLocation = () => {
    if (station) {
      const url = `https://www.google.com/maps?q=${station.latitude},${station.longitude}`;
      window.open(url, '_blank');
    }
  };

  if (!station) return null;

  return (
    <div className="bg-[#1E1E1E] text-slate-300 min-h-screen flex flex-col font-sans text-left">
      <UserNavbar />

      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:justify-between sm:items-end gap-4 my-6 sm:my-8">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-white text-2xl sm:text-3xl md:text-4xl font-black leading-tight tracking-tight">
                Book a Charging Slot
              </h1>
              <span className="bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                Step 2: Reserve
              </span>
            </div>
          </div>
          <button 
            className="flex items-center gap-2 rounded-xl h-11 sm:h-12 px-5 sm:px-6 bg-[#121212] text-white text-sm font-bold transition-all hover:bg-slate-800 border border-slate-700 self-start sm:self-auto" 
            onClick={() => navigate(-1)}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            <span>Change Station</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Station Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#121212] p-5 shadow-2xl">
              <div 
                className="w-full h-48 rounded-xl bg-slate-800 mb-4 bg-cover bg-center" 
                style={{ backgroundImage: `url('${station.image || 'https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=600&auto=format&fit=crop'}')` }}
              ></div>
              <h3 className="text-xl font-bold text-white mb-1">{station.stationName || 'Unknown Station'}</h3>
              <p className="text-slate-400 text-sm mb-4">{station.address || ''}, {station.city || ''}, {station.state || ''}</p>
              <button onClick={openLocation} className="w-full py-3 border-2 border-slate-700 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                View Location on Map
              </button>
            </div>
            
            {/* Charger Selector */}
            <div className="flex flex-col gap-4">
              <h2 className="text-white text-xl font-bold tracking-tight">1. Select Connector</h2>
              <div className="grid grid-cols-1 gap-3">
                {chargers.map((charger, index) => {
                  const isSelected = selectedCharger && selectedCharger.chargerId === charger.chargerId;
                  return (
                    <button 
                      key={charger.chargerId}
                      onClick={() => { setSelectedCharger(charger); setSelectedSlot(null); }} 
                      className={`flex items-center justify-between p-4 rounded-xl border-2 text-left transition-all ${
                        isSelected ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800 bg-[#121212] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${isSelected ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                          <svg className={`w-6 h-6 ${isSelected ? 'text-slate-900' : 'text-white'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-bold text-white leading-none">{charger.chargerType}</p>
                          <p className="text-xs text-slate-400 mt-1">{charger.powerKw} kw</p>
                        </div>
                      </div>
                      {isSelected ? (
                        <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ) : (
                        <svg className="w-6 h-6 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10" strokeWidth="2" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* TimeSlotPicker */}
            <div className="bg-[#121212] border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                <h2 className="text-white text-lg sm:text-xl font-bold">2. Pick a Time Slot</h2>
                
                <div className="flex items-center gap-2 bg-[#000000] p-1 rounded-lg border border-slate-800 flex-wrap">
                  <button 
                    onClick={() => setSelectedDate(getToday())} 
                    className={`px-3 py-2 rounded-md text-sm font-bold ${
                      selectedDate === getToday() ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-emerald-500'
                    }`}
                  >
                    Today
                  </button>
                  <button 
                    onClick={() => setSelectedDate(getTomorrow())} 
                    className={`px-3 py-2 rounded-md text-sm font-bold ${
                      selectedDate === getTomorrow() ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-emerald-500'
                    }`}
                  >
                    Tomorrow
                  </button>
                  
                  <input 
                    type="date" 
                    id="date-picker" 
                    onChange={(e) => setSelectedDate(e.target.value)} 
                    className="hidden" 
                    value={selectedDate}
                  />
                  <button 
                    onClick={() => {
                      const picker = document.getElementById('date-picker');
                      if (picker && picker.showPicker) picker.showPicker();
                      else if (picker) picker.click();
                    }} 
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold"
                  >
                    <span>📅 {formatDDMM(selectedDate)}</span>
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <span className="material-symbols-outlined animate-spin text-3xl text-emerald-500">sync</span>
                </div>
              ) : slots.length === 0 ? (
                <div className="text-xs text-zinc-500 text-center py-12 border border-dashed border-slate-800 rounded-xl bg-[#1e1e1e]/50">
                  No slots available or generated for this date.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
                  {slots.map((slot, index) => {
                    const isSelected = selectedSlot && selectedSlot.startTime === slot.startTime;
                    const isAvailable = slot.slotStatus === 'AVAILABLE';
                    
                    if (!isAvailable) {
                      return (
                        <button 
                          key={slot.slotId}
                          disabled 
                          className="py-3 px-2 rounded-xl border border-slate-800 bg-[#000000] opacity-30 cursor-not-allowed text-xs font-bold text-slate-500"
                        >
                          {toTime(slot.startTime)}-{toTime(slot.endTime)}
                        </button>
                      );
                    }
                    if (isSelected) {
                      return (
                        <button 
                          key={slot.slotId}
                          onClick={() => selectSlot(slot)} 
                          className="py-3 px-2 rounded-xl border-2 border-emerald-500 bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/20 text-xs font-bold"
                        >
                          {toTime(slot.startTime)}-{toTime(slot.endTime)}
                        </button>
                      );
                    }
                    return (
                      <button 
                        key={slot.slotId}
                        onClick={() => selectSlot(slot)} 
                        className="py-3 px-2 rounded-xl border border-slate-700 bg-slate-800 hover:border-slate-500 hover:bg-slate-700 transition-all text-xs font-bold text-white"
                      >
                        {toTime(slot.startTime)}-{toTime(slot.endTime)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* BookingSummary */}
            <div className="bg-[#000000] rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 border border-slate-800">
              <div className="flex gap-8 text-left">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Duration</p>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-lg font-bold text-white">{duration} Minutes</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Est. Cost</p>
                  <div className="flex items-center gap-1">
                    <span className="text-lg font-bold text-white">₹{cost.toFixed(2)}</span>
                    {selectedCharger && (
                      <span className="text-xs text-slate-500 font-medium">
                        (₹{selectedSlot?.pricePerSlot || selectedCharger.pricePerUnit}/kWh)
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-4 w-full md:w-auto">
                <button onClick={() => navigate(-1)} className="flex-1 md:flex-none px-6 py-4 rounded-xl font-bold text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button 
                  onClick={handleConfirmBooking} 
                  disabled={bookingLoading || !selectedSlot}
                  className={`flex-1 md:flex-none px-10 py-4 rounded-xl font-black text-base transition-all flex items-center justify-center gap-2 ${
                    !selectedSlot 
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50' 
                      : 'bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 hover:scale-[1.02] active:scale-[0.98]'
                  }`}
                >
                  {bookingLoading ? 'Reserving...' : 'Confirm Booking'}
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
