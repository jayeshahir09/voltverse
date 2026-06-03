import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserNavbar } from '../components/UserNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';
import { CityModal } from '../components/CityModal';
import { Spinner } from '../components/Spinner';
import { StationCardUser } from '../components/StationCardUser';

export const DashboardPage = () => {
  const navigate = useNavigate();

  // State
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchWord, setSearchWord] = useState('');
  const [selectedCity, setSelectedCity] = useState(localStorage.getItem('selectedCity') || '');
  const [chargerType, setChargerType] = useState('');
  const [connectorType, setConnectorType] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [toastMessage, setToastMessage] = useState('');

  // Modal & Menus
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  const popularCities = ['Ahmedabad', 'Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata'];

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchStations();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [selectedCity, chargerType, connectorType, page, searchWord]);

  const showToast = (message) => {
    setToastMessage(message);
  };

  const fetchStations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCity) params.append('city', selectedCity);
      if (chargerType) params.append('chargerType', chargerType);
      if (connectorType) params.append('connectorType', connectorType);
      if (searchWord) params.append('words', searchWord);
      
      // Backend is 0-based
      params.append('page', page - 1);
      params.append('size', 4);

      const response = await apiFetch(`/api/chargingStation/filter?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to retrieve charging stations.');
      }

      const data = await response.json();
      setStations(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      showToast(err.message || 'Error loading stations.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchKey = (e) => {
    if (e.key === 'Enter') {
      setPage(1);
      fetchStations();
    }
  };

  const resetFilters = () => {
    setChargerType('');
    setConnectorType('');
    setSearchWord('');
    setPage(1);
    setFilterMenuOpen(false);
  };

  const selectCity = (city) => {
    setSelectedCity(city);
    if (city === '') {
      localStorage.removeItem('selectedCity');
    } else {
      localStorage.setItem('selectedCity', city);
    }
    setPage(1);
    setCityModalOpen(false);
  };


  const goToBooking = (station) => {
    localStorage.setItem('station', JSON.stringify(station.stationDto || station));
    navigate('/bookingPage');
  };

  return (
    <div className="bg-[#1E1E1E] text-slate-300 min-h-screen flex flex-col font-sans text-left">
      <UserNavbar />

      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage('')} />
      )}

      {/* City Selector Modal */}
      <CityModal 
        isOpen={cityModalOpen} 
        onClose={() => setCityModalOpen(false)} 
        selectedCity={selectedCity} 
        onSelectCity={selectCity} 
        popularCities={popularCities} 
      />

      {/* Search Bar Area */}
      <div className="flex w-full max-w-5xl items-center justify-center border-b border-slate-800/50 px-4 mx-auto gap-4 py-4">
        <button 
          onClick={() => setCityModalOpen(true)} 
          className="flex items-center border border-slate-700 hover:border-emerald-500 cursor-pointer rounded-xl h-12 bg-[#121212] px-4 gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0"
        >
          <span className="material-symbols-outlined text-emerald-500 text-lg">location_on</span>
          <span className="font-bold text-white text-sm">{selectedCity || "All Cities"}</span>
          <span className="material-symbols-outlined text-slate-500 text-sm">expand_more</span>
        </button>

        <div className="relative w-full">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            className="w-full h-12 pl-12 pr-4 rounded-xl border border-slate-700 bg-[#121212] focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-100 transition-all outline-none text-sm placeholder:text-slate-600"
            placeholder="Search by city or station name..."
            type="text"
            value={searchWord}
            onChange={(e) => setSearchWord(e.target.value)}
          />
        </div>
      </div>

      <main className="w-full flex-1 px-4 sm:px-6 lg:px-10 py-8">
        {/* Header Section */}
        <div className="mb-8 sm:mb-10">
          <p className="text-emerald-500 font-bold text-sm uppercase tracking-[0.2em] mb-2">Live Feed</p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">Station Finder</h1>

          <div className="flex flex-wrap gap-2 mt-6 relative">
            <div className="flex flex-col w-full sm:w-auto gap-2">
              <button 
                onClick={() => setFilterMenuOpen(!filterMenuOpen)} 
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-900 px-4 py-2 rounded-lg font-semibold w-fit transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4h18M6 12h12M10 20h4" />
                </svg>
                <span>{filterMenuOpen ? "Close Filters" : "Filter"}</span>
              </button>

              {filterMenuOpen && (
                <div className="absolute top-12 left-0 z-40 flex flex-col sm:flex-row flex-wrap gap-4 bg-[#121212] border border-slate-700 rounded-xl p-4 shadow-xl w-full sm:w-auto">
                  {/* Charger Type */}
                  <div className="flex flex-col gap-1 min-w-[140px]">
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Charger Type</label>
                    <select 
                      value={chargerType} 
                      onChange={(e) => { setChargerType(e.target.value); setPage(1); }} 
                      className="w-full bg-slate-800 text-white rounded-md p-2 text-sm border border-slate-700 outline-none focus:border-emerald-500"
                    >
                      <option value="">All</option>
                      <option value="FAST">Fast</option>
                      <option value="NORMAL">Normal</option>
                    </select>
                  </div>

                  {/* Connector Type */}
                  <div className="flex flex-col gap-1 min-w-[140px]">
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Connector</label>
                    <select 
                      value={connectorType} 
                      onChange={(e) => { setConnectorType(e.target.value); setPage(1); }} 
                      className="w-full bg-slate-800 text-white rounded-md p-2 text-sm border border-slate-700 outline-none focus:border-emerald-500"
                    >
                      <option value="">All</option>
                      <option value="CCS2">CCS2</option>
                      <option value="TYPE2">Type2</option>
                      <option value="CHAdeMO">CHAdeMO</option>
                    </select>
                  </div>

                  {/* Reset Actions */}
                  <div className="flex items-end gap-3">
                    <button 
                      onClick={resetFilters} 
                      className="p-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors" 
                      title="Reset filters"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h5M20 20v-5h-5M5 9a7 7 0 0112-3M19 15a7 7 0 01-12 3" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="w-full">
          {loading ? (
            <Spinner text="Updating Live Feeds..." />
          ) : stations.length === 0 ? (
            <div className="w-full py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl mt-8">
              <p className="text-slate-500 text-lg">No stations found in this area.</p>
            </div>
          ) : (
            <div>
              {/* Stations Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 lg:gap-10">
                {stations.map((station) => (
                  <StationCardUser 
                    key={station.stationDto?.stationId || station.stationId} 
                    station={station} 
                    onClick={goToBooking} 
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center mt-12 gap-2">
                  <button 
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className={`w-10 h-10 flex items-center justify-center rounded-xl border ${
                      page === 1 ? 'bg-slate-800 text-slate-600 cursor-not-allowed border-transparent' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-emerald-500/50'
                    }`}
                  >
                    ←
                  </button>
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i)}
                      className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold ${
                        page === i ? 'bg-emerald-500 text-slate-900' : 'bg-slate-800 border border-slate-700 text-slate-400 hover:border-emerald-500/50'
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                  <button 
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className={`w-10 h-10 flex items-center justify-center rounded-xl border ${
                      page === totalPages ? 'bg-slate-800 text-slate-600 cursor-not-allowed border-transparent' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-emerald-500/50'
                    }`}
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
