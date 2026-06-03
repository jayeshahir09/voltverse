import React, { useState } from 'react';

export const CityModal = ({
  isOpen,
  onClose,
  selectedCity,
  onSelectCity,
  popularCities = ['Ahmedabad', 'Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata']
}) => {
  const [customCity, setCustomCity] = useState('');

  if (!isOpen) return null;

  const handleCustomCityKeyDown = (e) => {
    if (e.key === 'Enter') {
      const city = customCity.trim();
      onSelectCity(city);
      setCustomCity('');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-left">
      <div className="bg-[#121212] border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-[#1A1A1A]">
          <h3 className="text-white font-bold text-lg">Select City</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-4 flex flex-col gap-2 max-h-60 overflow-y-auto">
          <button 
            onClick={() => onSelectCity('')} 
            className={`text-left p-3 rounded-lg hover:bg-slate-800 transition-colors ${
              selectedCity === '' ? 'bg-emerald-500/10 text-emerald-500 font-bold' : 'text-slate-300'
            }`}
          >
            All Cities
          </button>
          {popularCities.map((city) => (
            <button 
              key={city}
              onClick={() => onSelectCity(city)}
              className={`text-left p-3 rounded-lg hover:bg-slate-800 transition-colors ${
                selectedCity.toLowerCase() === city.toLowerCase() ? 'bg-emerald-500/10 text-emerald-500 font-bold' : 'text-slate-300'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
        <div className="p-4 border-t border-slate-800">
          <input 
            type="text" 
            placeholder="Type city manually..." 
            className="w-full bg-slate-900 text-white rounded-lg p-3 text-sm border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none" 
            value={customCity}
            onChange={(e) => setCustomCity(e.target.value)}
            onKeyDown={handleCustomCityKeyDown}
          />
        </div>
      </div>
    </div>
  );
};
