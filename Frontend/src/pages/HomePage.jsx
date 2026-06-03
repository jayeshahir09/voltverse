import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PublicNavbar } from '../components/PublicNavbar';

export const HomePage = () => {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const getDashboardLink = () => {
    if (!isAuthenticated) return '/login';
    return role === 'OWNER' ? '/ownerDashboard' : '/dashBoard';
  };

  const openCitySelector = () => {
    navigate(getDashboardLink());
  };

  return (
    <div className="bg-black text-white selection:bg-emerald-500 selection:text-white min-h-screen">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="bg-black overflow-hidden relative pt-12 pb-16 sm:pt-16 sm:pb-20 md:pt-24 md:pb-32" id="home">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <div className="flex flex-col gap-6 sm:gap-8 max-w-xl mx-auto lg:mx-0 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold uppercase tracking-wider w-fit mx-auto lg:mx-0">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Real-time Charging Network
              </div>
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight text-white">
                Powering Your Journey: <span class="text-emerald-500">EV Charging</span> Station Finder
              </h1>
              <p className="text-base sm:text-lg text-gray-400 leading-relaxed">
                Find and reserve electric vehicle charging slots in seconds with real-time availability updates across the country's most reliable network.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <button onClick={openCitySelector} className="px-6 sm:px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white text-base font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  View Charging Stations
                </button>
                <button className="px-6 sm:px-8 py-4 border border-gray-700 hover:bg-gray-800 text-gray-200 text-base font-bold rounded-xl transition-all flex items-center justify-center gap-2">
                  Learn More
                </button>
              </div>
            </div>
            <div className="relative group hidden lg:block">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl bg-gray-800 border border-gray-700">
                <img 
                  alt="Modern EV Charging Station" 
                  className="w-full h-full object-cover grayscale-[0.2] brightness-90" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBcj0xIvJC5-K1UeXrZBxH2oQ11IIF8wmFDqyEtWMBfpMX2cHgvgAY1VlI7jjUqXxyci5v1CrS1aVCRs62F8O-yeD4-EEd2OnhzBWH-T4gcfKMQ7vwmf6T7H1BJt50ROwl3gOZe_ReBY6BaPs_EJI3wENMDGzgbno3MdeRMPnt4unTyE2jVKdFYZ5W7_9-jQGyx4fr5riTs6TaEa_D_7JQzRyBBNhuX_dGk8a7-fazrvYaQRaokPaU3gc1rARGdPU5L7lH03vCM1vA"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
