import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Toast } from '../components/Toast';
import { PublicNavbar } from '../components/PublicNavbar';

export const LoginPage = () => {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('user'); // user or owner
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(role === 'OWNER' ? '/ownerDashboard' : '/dashBoard');
    }
  }, [isAuthenticated, role, navigate]);

  useEffect(() => {
    if (searchParams.get('expired') === 'true') {
      showToast('Your session has expired. Please sign in again.', 'error');
    }
  }, [searchParams]);

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const handleRoleSelect = (roleName) => {
    setSelectedRole(roleName);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password.');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be between 6 to 15 characters.');
      return;
    }

    setLoading(true);
    const endpoint = selectedRole === 'user' ? '/api/user/login' : '/api/stationOwner/login';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        data = text;
      }

      if (!response.ok) {
        throw new Error(data?.message || data || 'Login failed');
      }

      let token = '';
      if (data && data.token) {
        token = data.token;
      } else if (typeof data === 'string' && data.startsWith('ey')) {
        token = data;
      }

      // Fetch profile details to get user ID
      const profileUrl = selectedRole === 'owner'
        ? '/api/stationOwner/profile'
        : '/api/user/profile';

      const profileResponse = await fetch(profileUrl, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!profileResponse.ok) {
        throw new Error('Failed to retrieve user profile.');
      }

      const profileData = await profileResponse.json();
      const id = selectedRole === 'owner' 
        ? profileData.stationOwnerId 
        : profileData.userId;

      login(token, selectedRole === 'owner' ? 'OWNER' : 'USER', email, id);
      navigate(selectedRole === 'owner' ? '/ownerDashboard' : '/dashBoard');
    } catch (err) {
      showToast(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-950 text-white selection:bg-emerald-500 selection:text-white min-h-screen flex flex-col font-sans">
      {/* Toast notifications */}
      {toastMessage && (
        <Toast 
          message={toastMessage} 
          type={toastType} 
          onClose={() => setToastMessage('')} 
        />
      )}

      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-gray-950">
        <div className="flex w-full max-w-[1100px] bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-white/5">
          {/* LoginSidebar */}
          <div className="hidden lg:flex flex-col w-5/12 bg-gradient-to-br from-gray-900 to-black p-10 relative overflow-hidden border-r border-white/5">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl"></div>
            
            <div className="relative z-10 flex flex-col h-full justify-between text-left">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase tracking-widest mb-8 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                  Network Online
                </div>
                <h2 className="text-4xl font-extrabold text-white mb-6 leading-tight">Empowering the <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">Future of Mobility</span></h2>
                <p className="text-gray-400 text-sm leading-relaxed mb-10">
                  Join the most advanced EV charging network. Manage your fleet, track sessions, and power your journey with VoltVerse.
                </p>

                {/* Glass Status Card */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active Infrastructure</span>
                    <span className="text-emerald-500 text-xs font-bold">Live</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-2xl font-black text-white">2.4k+</p>
                      <p className="text-[10px] text-gray-500 uppercase font-bold">Stations</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-2xl font-black text-white">99.9%</p>
                      <p className="text-[10px] text-gray-500 uppercase font-bold">Uptime</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white leading-none">Ultra-Fast Sync</p>
                    <p className="text-[10px] text-gray-500 mt-1">Real-time telemetry data processing</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LoginForm */}
          <div className="w-full lg:w-7/12 p-6 sm:p-8 md:p-14 text-left">
            <div className="mb-10 text-center lg:text-left">
              <h1 className="text-white tracking-tight text-3xl font-extrabold">Welcome back</h1>
              <p className="text-gray-500 mt-2 font-medium">Log in to your VoltVerse account to continue.</p>
            </div>

            <div className="space-y-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-col gap-2">
                  <label className="text-gray-300 text-xs font-bold uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <svg className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                    <input
                      type="email"
                      className="bg-gray-800 border border-white/10 text-white placeholder:text-gray-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 w-full rounded-lg h-12 pl-11 pr-4 text-sm outline-none"
                      placeholder="name@college.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <label className="text-gray-300 text-xs font-bold uppercase tracking-wider">Password</label>
                    <a className="text-emerald-500 text-[10px] font-bold uppercase tracking-wider hover:underline" href="#">
                      Forgot password?
                    </a>
                  </div>
                  <div className="relative">
                    <svg className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input
                      type="password"
                      className="bg-gray-800 border border-white/10 text-white placeholder:text-gray-500 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 w-full rounded-lg h-12 pl-11 pr-4 text-sm outline-none"
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Role Selector */}
                <div className="flex flex-col gap-3">
                  <label className="text-gray-300 text-xs font-bold uppercase tracking-wider">Select Role</label>
                  <div className="grid grid-cols-2 gap-4">
                    {/* User Role */}
                    <div onClick={() => handleRoleSelect('user')} className="cursor-pointer group">
                      <div className={`border rounded-xl p-4 flex flex-col gap-3 hover:border-emerald-500/50 transition-all ${
                        selectedRole === 'user'
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-white/5 bg-gray-800/50'
                      }`}>
                        <div className="flex justify-between items-center">
                          <div className={`p-2 rounded-lg ${
                            selectedRole === 'user' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-gray-700 text-gray-400'
                          }`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                          {selectedRole === 'user' && (
                            <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                              <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <span className={`text-xs font-bold uppercase tracking-widest ${
                          selectedRole === 'user' ? 'text-emerald-500' : 'text-gray-500'
                        }`}>Customer</span>
                      </div>
                    </div>
                    {/* Owner Role */}
                    <div onClick={() => handleRoleSelect('owner')} className="cursor-pointer group">
                      <div className={`border rounded-xl p-4 flex flex-col gap-3 hover:border-emerald-500/50 transition-all ${
                        selectedRole === 'owner'
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-white/5 bg-gray-800/50'
                      }`}>
                        <div className="flex justify-between items-center">
                          <div className={`p-2 rounded-lg ${
                            selectedRole === 'owner' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-gray-700 text-gray-400'
                          }`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                          </div>
                          {selectedRole === 'owner' && (
                            <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                              <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <span className={`text-xs font-bold uppercase tracking-widest ${
                          selectedRole === 'owner' ? 'text-emerald-500' : 'text-gray-500'
                        }`}>Operator</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center rounded-xl h-14 bg-emerald-500 text-white text-base font-bold tracking-tight hover:bg-emerald-600 active:scale-[0.99] transition-all shadow-lg shadow-emerald-500/20"
                  >
                    {loading ? 'Signing In...' : 'Sign In'}
                  </button>
                </div>
              </form>

              <div className="text-center">
                <p className="text-sm text-gray-500 font-medium">
                  Don't have an account yet?
                  <Link className="text-emerald-500 font-bold hover:underline ml-1" to="/register">
                    Create Account
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
