import React from 'react';

export const StationCardUser = ({ station, onClick }) => {
  const sData = station.stationDto || station;
  const img = station.image || 'https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=600&auto=format&fit=crop';

  return (
    <div 
      onClick={() => onClick(station)}
      className="group cursor-pointer flex flex-col h-full bg-[#121212] border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 rounded-3xl overflow-hidden shadow-md hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 text-left"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        <div 
          className="w-full h-full bg-center bg-cover transition-transform duration-500 group-hover:scale-105" 
          style={{ backgroundImage: `url('${img}')` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="text-[11px] font-black uppercase tracking-widest text-emerald-400 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
            ⚡ Tap to Book
          </span>
        </div>
      </div>

      <div className="p-5 lg:p-6 flex flex-col flex-1">
        <h3 className="text-xl lg:text-2xl font-bold text-white mb-1.5 line-clamp-1">
          {sData.stationName || 'Unknown Station'}
        </h3>
        <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-4 line-clamp-1">
          <svg className="w-3.5 h-3.5 text-emerald-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          <span className="truncate">{sData.address || ''}, {sData.city || ''}, {sData.state || ''}</span>
        </div>
        <div className="h-px bg-slate-800 mb-4"></div>
        
        <div className="flex-1 mb-5">
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-600 mb-2">Charger Types</p>
          <div className="flex flex-wrap gap-2">
            {(station.chargerTypes || []).map((t, idx) => (
              <span key={idx} className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[11px] font-bold rounded-full border border-emerald-500/20 tracking-wide">
                ⚡ {t}
              </span>
            ))}
          </div>
        </div>
        <div className="flex-1 mb-5">
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-600 mb-2">Connector Types</p>
          <div className="flex flex-wrap gap-2">
            {(station.connectorTypes || []).map((t, idx) => (
              <span key={idx} className="px-2.5 flex flex-row gap-1 items-center py-1 bg-emerald-500/10 text-emerald-400 text-[11px] font-bold rounded-full border border-emerald-500/20 tracking-wide">
                🔌 {t}
              </span>
            ))}
          </div>
        </div>

        <button className="w-full py-3.5 lg:py-4 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-black text-sm lg:text-base rounded-2xl transition-all duration-200 shadow-lg shadow-emerald-500/20 tracking-wide mt-auto">
          BOOK NOW
        </button>
      </div>
    </div>
  );
};
