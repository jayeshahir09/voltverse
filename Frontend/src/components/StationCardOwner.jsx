import React from 'react';

export const StationCardOwner = ({ station, onManage }) => {
  const imageUrl = station.image || 'https://lh3.googleusercontent.com/aida-public/AB6AXuArRUUoJtI2douaa7R7GFyrJKENWYNu6kLbMOG-H2FJbiBmOv6_TtFasA7FNLLXkV9A-qMbdMJdwWY60LRiCt8GnVuiGPN0fOYm_lv6-a1Blmlhnw4MwIaF0lc53VSBR4lweYjRBGnnyjIeaFaqeVMq8aRXh3Z1R0Yn7PUyRnYp04oFZ7ANymvpEM1fLZtj4ar6cmJXIV1_77H1EilJwPdJXlLdza5gzmQhdBpAxA6Bi80CYRjJDHRuSUR_0jm0IpFzxlgxVWRndjY';
  const isMaintenance = (station.status || 'ACTIVE').toUpperCase() === 'MAINTENANCE';
  const isClosed = (station.status || 'ACTIVE').toUpperCase() === 'CLOSED' || (station.status || 'ACTIVE').toUpperCase() === 'INACTIVE';
  const chargers = station.chargerDtoList || [];
  const totalKw = chargers.reduce((sum, chg) => sum + (chg.powerKw || 0), 0);

  return (
    <div className="group bg-surface-dark border border-[#3b544b]/30 rounded-2xl overflow-hidden hover:border-primary/50 transition-all duration-500 hover:shadow-[0_20px_50px_rgba(17,212,147,0.15)] hover:-translate-y-1 text-left">
      <div className="relative h-48 w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" 
          style={{ backgroundImage: `url('${imageUrl}')` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-surface-dark via-transparent to-transparent opacity-60"></div>
        <div className={`absolute top-4 right-4 backdrop-blur-md border px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${
          isMaintenance ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' :
          isClosed ? 'bg-red-500/20 border-red-500/30 text-red-400' :
          'bg-primary/20 border-primary/30 text-primary'
        }`}>
          <span className={`size-1.5 rounded-full animate-pulse ${
            isMaintenance ? 'bg-amber-400' :
            isClosed ? 'bg-red-400' :
            'bg-primary'
          }`}></span>
          {station.status || 'Active'}
        </div>
      </div>
      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors line-clamp-1">
            {station.stationName}
          </h3>
          <div className="flex items-center gap-2 text-[#9db9b0] mt-1.5">
            <span className="material-symbols-outlined text-sm font-normal">location_on</span>
            <span className="text-xs font-medium truncate">{station.address}, {station.city}</span>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <div className="bg-primary/10 px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-primary border border-primary/20 uppercase tracking-tighter flex items-center gap-1">
            <span className="material-symbols-outlined text-xs font-normal">bolt</span>
            <span>{chargers.length} {chargers.length === 1 ? 'Unit' : 'Units'}</span>
          </div>
          <div className="bg-[#11d493]/10 px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-[#11d493] border border-[#11d493]/20 uppercase tracking-tighter flex items-center gap-1">
            <span className="material-symbols-outlined text-xs font-normal">electric_car</span>
            <span>{totalKw} kW Capacity</span>
          </div>
        </div>

        <button 
          onClick={() => onManage(station.stationId)}
          className="w-full bg-background-dark/50 border border-[#3b544b] text-[#9db9b0] group-hover:text-white group-hover:bg-primary group-hover:border-primary py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
        >
          <span>Manage Station</span>
          <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform font-normal">arrow_forward</span>
        </button>
      </div>
    </div>
  );
};
