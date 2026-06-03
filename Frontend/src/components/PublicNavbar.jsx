import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const PublicNavbar = () => {
  const { isAuthenticated, role } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardLink = () => {
    if (!isAuthenticated) return '/login';
    return role === 'OWNER' ? '/ownerDashboard' : '/dashBoard';
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-800 bg-[#121212] backdrop-blur-md relative text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-500 rounded-lg text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <Link to="/">
            <h2 className="text-xl font-extrabold tracking-tight text-white">VoltVerse</h2>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link 
              to={getDashboardLink()} 
              className="px-4 py-2 text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-all shadow-sm"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/register" className="hidden sm:block px-4 py-2 text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-all shadow-sm">Sign Up</Link>
              <Link to="/login" className="hidden sm:block px-4 py-2 text-sm font-bold bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg transition-all">Login</Link>
            </>
          )}
          
          {/* Hamburger – mobile only */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            {!mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t flex flex-col border-gray-800 bg-[#121212] px-4 py-4 gap-4 absolute w-full left-0 top-full shadow-xl">
          <div className="flex gap-3 pt-2 border-t border-gray-800">
            {isAuthenticated ? (
              <Link 
                to={getDashboardLink()} 
                onClick={() => setMobileMenuOpen(false)} 
                className="flex-1 text-center px-4 py-2 text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-all"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link 
                  to="/register" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="flex-1 text-center px-4 py-2 text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-all"
                >
                  Sign Up
                </Link>
                <Link 
                  to="/login" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="flex-1 text-center px-4 py-2 text-sm font-bold bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg transition-all"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
