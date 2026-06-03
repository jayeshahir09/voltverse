import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { OwnerNavbar } from '../components/OwnerNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';
import { Spinner } from '../components/Spinner';
import { StationCardOwner } from '../components/StationCardOwner';

export const OwnerDashboardPage = () => {
  const navigate = useNavigate();

  // State
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');
  const [filter, setFilter] = useState('ALL'); // ALL, ACTIVE, MAINTENANCE

  useEffect(() => {
    fetchStations();
  }, []);

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const fetchStations = async () => {
    setLoading(true);
    try {
      const response = await apiFetch('/api/stationOwner/');
      if (!response.ok) {
        throw new Error('Failed to retrieve owned stations.');
      }
      const data = await response.json();
      setStations(data.content || []);
    } catch (err) {
      showToast(err.message || 'Error loading owned stations.');
    } finally {
      setLoading(false);
    }
  };

  const handleManageStation = (stationId) => {
    navigate(`/owner/station/${stationId}`);
  };

  const filteredStations = stations.filter(station => {
    if (filter === 'ALL') return true;
    return (station.status || 'ACTIVE').toUpperCase() === filter;
  });

  // Calculate dynamic green-tech and network statistics from active stations
  const totalCapacity = stations.reduce((acc, station) => {
    const stationPower = (station.chargerDtoList || []).reduce((sum, chg) => sum + (chg.powerKw || 0), 0);
    return acc + stationPower;
  }, 0);

  // Sustainability Metrics Formula:
  // EV charging saves carbon compared to standard petrol engines (~2.15 kg CO2 per kW/h)
  // Assuming a standard utilization coefficient (average 4 hours active charging per day per unit capacity)
  const carbonOffset = (totalCapacity * 4 * 2.15).toFixed(1);
  const treeEquivalents = Math.round(parseFloat(carbonOffset) / 21.7); // 1 mature tree absorbs ~21.7kg CO2 per year
  const petrolSavedLiters = Math.round(parseFloat(carbonOffset) * 0.43); // ~0.43L petrol saved per kg CO2 avoided

  return (
    <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 min-h-screen flex flex-col font-sans text-left">
      <OwnerNavbar />
      
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10 flex flex-col justify-start">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white uppercase animate-fade-in">Manage My Stations</h2>
            <p className="text-[#9db9b0] text-lg max-w-lg">Control your network, monitor performance, and expand your charging footprint.</p>
          </div>
          <Link 
            to="/owner/add-station" 
            className="group flex items-center gap-2 bg-primary text-background-dark px-6 py-4 rounded-xl font-black text-base hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/30"
          >
            <span className="material-symbols-outlined font-normal">add_circle</span>
            <span>ADD NEW STATION</span>
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-surface-dark border border-[#3b544b]/30 p-6 rounded-2xl flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-primary/30 transition-all duration-300 animate-slide-up">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 rounded-full bg-primary/5 blur-xl group-hover:bg-primary/10 transition-colors"></div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-[#9db9b0] mb-1">Total Stations</p>
              <h3 className="text-3xl font-black text-white">{stations.length}</h3>
            </div>
            <div className="bg-primary/10 text-primary p-3 rounded-xl">
              <span className="material-symbols-outlined text-2xl font-normal">hub</span>
            </div>
          </div>

          <div className="bg-surface-dark border border-[#3b544b]/30 p-6 rounded-2xl flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-primary/30 transition-all duration-300 animate-slide-up">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 rounded-full bg-primary/5 blur-xl group-hover:bg-primary/10 transition-colors"></div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-[#9db9b0] mb-1">Active Terminals</p>
              <h3 className="text-3xl font-black text-white">
                {stations.filter(s => (s.status || 'ACTIVE').toUpperCase() === 'ACTIVE').length}
              </h3>
            </div>
            <div className="bg-primary/10 text-primary p-3 rounded-xl">
              <span className="material-symbols-outlined text-2xl font-normal">bolt</span>
            </div>
          </div>

          <div className="bg-surface-dark border border-[#3b544b]/30 p-6 rounded-2xl flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-primary/30 transition-all duration-300 animate-slide-up">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 rounded-full bg-primary/5 blur-xl group-hover:bg-primary/10 transition-colors"></div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-[#9db9b0] mb-1">Total Capacity</p>
              <h3 className="text-3xl font-black text-white">{totalCapacity} <span className="text-xs text-[#9db9b0]">kW</span></h3>
            </div>
            <div className="bg-primary/10 text-primary p-3 rounded-xl">
              <span className="material-symbols-outlined text-2xl font-normal">electric_meter</span>
            </div>
          </div>

          <div className="bg-surface-dark border border-[#3b544b]/30 p-6 rounded-2xl flex items-center justify-between shadow-lg relative overflow-hidden group hover:border-primary/30 transition-all duration-300 animate-slide-up">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 rounded-full bg-primary/5 blur-xl group-hover:bg-primary/10 transition-colors"></div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-[#9db9b0] mb-1">CO₂ Offset / Day</p>
              <h3 className="text-3xl font-black text-white">{carbonOffset} <span className="text-xs text-[#9db9b0]">kg</span></h3>
            </div>
            <div className="bg-primary/10 text-primary p-3 rounded-xl">
              <span className="material-symbols-outlined text-2xl font-normal">co2</span>
            </div>
          </div>
        </div>

        {/* Sustainability Operations & Environmental Impact Center */}
        <div className="bg-gradient-to-r from-[#172e25] via-surface-dark to-surface-dark border border-emerald-500/20 p-8 rounded-3xl mb-10 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-emerald-500/5 blur-3xl group-hover:bg-emerald-500/10 transition-colors duration-500"></div>
          
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider mb-4 border border-emerald-500/20">
                <span className="size-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Live Environmental Analytics</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-black text-white leading-tight uppercase mb-2">Sustainability Operations Center</h3>
              <p className="text-[#9db9b0] text-sm md:text-base leading-relaxed">
                Your VoltVerse charging infrastructure actively offsets greenhouse gases by shifting transportation fuel to green electrical capacity. Here is the daily environmental impact of your network.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 min-w-[280px] sm:min-w-[360px]">
              <div className="bg-background-dark/40 border border-[#3b544b]/30 p-5 rounded-2xl flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[#9db9b0] text-[10px] font-bold uppercase tracking-widest">Trees Equivalent</span>
                  <span className="material-symbols-outlined text-emerald-400 text-xl font-normal animate-pulse">forest</span>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-white">{treeEquivalents}</h4>
                  <p className="text-[10px] text-[#9db9b0] mt-1">Mature trees absorbing CO₂</p>
                </div>
              </div>

              <div className="bg-background-dark/40 border border-[#3b544b]/30 p-5 rounded-2xl flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[#9db9b0] text-[10px] font-bold uppercase tracking-widest">Petrol Saved</span>
                  <span className="material-symbols-outlined text-emerald-400 text-xl font-normal">local_gas_station</span>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-white">{petrolSavedLiters} L</h4>
                  <p className="text-[10px] text-[#9db9b0] mt-1">Litres of fuel saved daily</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-[#3b544b]/30 mb-8">
          <div className="flex gap-8 overflow-x-auto scrollbar-hide">
            <button 
              onClick={() => setFilter('ALL')}
              className={`pb-4 border-b-2 font-black uppercase tracking-widest text-[10px] whitespace-nowrap transition-all ${
                filter === 'ALL' ? 'border-primary text-primary' : 'border-transparent text-[#9db9b0] hover:text-white'
              }`}
            >
              All Stations
            </button>
            <button 
              onClick={() => setFilter('ACTIVE')}
              className={`pb-4 border-b-2 font-black uppercase tracking-widest text-[10px] whitespace-nowrap transition-all ${
                filter === 'ACTIVE' ? 'border-primary text-primary' : 'border-transparent text-[#9db9b0] hover:text-white'
              }`}
            >
              Active Only
            </button>
            <button 
              onClick={() => setFilter('MAINTENANCE')}
              className={`pb-4 border-b-2 font-black uppercase tracking-widest text-[10px] whitespace-nowrap transition-all ${
                filter === 'MAINTENANCE' ? 'border-primary text-primary' : 'border-transparent text-[#9db9b0] hover:text-white'
              }`}
            >
              Maintenance
            </button>
          </div>
          <div className="flex items-center gap-2 pb-4 text-[#9db9b0] text-[10px] font-bold uppercase tracking-widest">
            <span className="material-symbols-outlined text-sm font-normal">filter_list</span>
            <span>Sort by: Newest</span>
          </div>
        </div>

        {loading ? (
          <Spinner />
        ) : filteredStations.length === 0 ? (
          <div className="w-full py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl mt-8">
            <p className="text-slate-500 text-lg">No stations found.</p>
            <Link to="/owner/add-station" className="mt-4 inline-flex items-center gap-2 bg-primary text-background-dark px-6 py-3 rounded-lg font-bold hover:scale-[1.02] transition-all">
              Add Your First Station
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {filteredStations.map((station) => (
              <StationCardOwner 
                key={station.stationId} 
                station={station} 
                onManage={handleManageStation} 
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-[#3b544b]/30 py-8 px-6 mt-12 bg-background-dark">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-[#9db9b0] text-xs font-medium">
            <span className="material-symbols-outlined text-base font-normal">copyright</span>
            <span>2024 VoltVerse Management System. Professional Alpha Hub Project.</span>
          </div>
          <div className="flex gap-8">
            <a className="text-xs text-[#9db9b0] hover:text-primary transition-colors font-bold uppercase tracking-widest" href="#">Privacy</a>
            <a className="text-xs text-[#9db9b0] hover:text-primary transition-colors font-bold uppercase tracking-widest" href="#">Terms</a>
            <a className="text-xs text-[#9db9b0] hover:text-primary transition-colors font-bold uppercase tracking-widest" href="#">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
