import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const OwnerNavbar = () => {
  const { logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-700 bg-[#000000] backdrop-blur-md px-4 sm:px-6 md:px-10 py-3 text-left font-sans">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 md:gap-10">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-500 p-1.5 rounded-lg text-slate-900">
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <Link to="/"><h2 className="text-white text-lg md:text-xl font-extrabold tracking-tight">VoltVerse</h2></Link>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <Link 
              to="/ownerDashboard" 
              className={`text-sm font-semibold transition-colors ${
                isActive('/ownerDashboard') 
                  ? 'text-emerald-500 border-b-2 border-emerald-500 pb-1' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Dashboard
            </Link>
            <Link 
              to="/ownerBookings" 
              className={`text-sm font-semibold transition-colors ${
                isActive('/ownerBookings') 
                  ? 'text-emerald-500 border-b-2 border-emerald-500 pb-1' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Bookings
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link 
            to="/notification" 
            className="relative p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full border-2 border-slate-900"></span>
          </Link>
          <Link 
            to="/profile" 
            className="flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </Link>
          <button 
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors" 
            onClick={toggleMobileMenu}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-700 bg-[#000000] px-4 py-4 flex flex-col gap-2">
          <Link 
            to="/ownerDashboard" 
            onClick={() => setMobileMenuOpen(false)}
            className={`py-3 px-3 rounded-lg text-sm font-semibold transition-colors ${
              isActive('/ownerDashboard') ? 'text-emerald-500 bg-emerald-500/10' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Dashboard
          </Link>
          <Link 
            to="/ownerBookings" 
            onClick={() => setMobileMenuOpen(false)}
            className={`py-3 px-3 rounded-lg text-sm font-semibold transition-colors ${
              isActive('/ownerBookings') ? 'text-emerald-500 bg-emerald-500/10' : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Bookings
          </Link>
        </div>
      )}
    </header>
  );
};
