import React, { useEffect } from 'react';

export const Toast = ({ message, type = 'error', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!message) return null;

  const bgClass = type === 'success' 
    ? 'bg-emerald-950 border-emerald-500 text-emerald-300' 
    : 'bg-red-950 border-red-500 text-red-300';

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 border px-4 py-3 rounded-lg shadow-xl animate-fade-in ${bgClass}`}>
      <span className="material-symbols-outlined">
        {type === 'success' ? 'check_circle' : 'error'}
      </span>
      <span className="text-sm font-medium">{message}</span>
      <button 
        onClick={onClose}
        className="ml-auto text-current opacity-70 hover:opacity-100 transition-opacity"
      >
        <span className="material-symbols-outlined text-base">close</span>
      </button>
    </div>
  );
};
