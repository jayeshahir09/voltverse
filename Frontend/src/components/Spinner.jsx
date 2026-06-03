import React from 'react';

export const Spinner = ({ text = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3 text-zinc-500 w-full flex-grow">
      <span className="material-symbols-outlined animate-spin text-4xl text-emerald-500">sync</span>
      {text && <div className="text-sm font-semibold">{text}</div>}
    </div>
  );
};
