import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Toast } from '../components/Toast';
import { PublicNavbar } from '../components/PublicNavbar';

export const RegisterPage = () => {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  // State
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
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

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const handleRoleSelect = (roleName) => {
    setSelectedRole(roleName);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !mobileNumber || !email || !password) {
      showToast('Please fill in all fields');
      return;
    }

    if (fullName.trim().length < 3 || fullName.trim().length > 50) {
      showToast('Name must be between 3 and 50 characters');
      return;
    }

    if (mobileNumber.length !== 10 || !/^\d+$/.test(mobileNumber)) {
      showToast('Mobile number must be exactly 10 digits (numbers only)');
      return;
    }

    if (password.length < 6 || password.length > 15) {
      showToast('Password must be between 6 and 15 characters');
      return;
    }

    setLoading(true);
    const endpoint = selectedRole === 'user' ? '/api/user/register' : '/api/stationOwner/register';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: fullName, 
          mobileNumber: mobileNumber, 
          email: email, 
          password: password 
        })
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        data = text;
      }

      if (!response.ok) {
        throw new Error(data?.message || data || 'Registration failed');
      }

      showToast('Registration successful! Redirecting to login...', 'success');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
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
        <div className="flex w-full max-w-[1000px] bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-white/5">
          {/* RegisterSidebar */}
          <div className="hidden lg:flex lg:w-1/2 bg-emerald-500/5 relative p-12 flex-col justify-between overflow-hidden text-left">
            <div className="relative z-10">
              <div className="bg-white/5 w-12 h-12 rounded-lg flex items-center justify-center shadow-sm mb-6 border border-white/10">
                <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <h2 className="text-3xl font-extrabold text-white mb-4">
                Powering the Future of Green Transit.
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed">
                Join the VoltVerse network. Find, book, and charge your EV seamlessly across the entire campus ecosystem.
              </p>
            </div>

            {/* Decorative blurs */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl"></div>
          </div>

          {/* RegisterForm */}
          <div className="w-full lg:w-1/2 p-6 sm:p-8 md:p-12 overflow-y-auto max-h-screen lg:max-h-[85vh] text-left">
            <div className="mb-8">
              <h1 className="text-white tracking-tight text-3xl font-extrabold">Create an Account</h1>
              <p className="text-gray-400 mt-2">Join our green energy community today</p>
            </div>

            <div className="space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-200 text-sm font-semibold">Full Name</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      className="w-full rounded-lg text-white bg-gray-950 border border-white/10 h-11 pl-11 pr-4 placeholder:text-gray-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-sm outline-none"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-200 text-sm font-semibold">Mobile Number</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    </span>
                    <input
                      type="tel"
                      className="w-full rounded-lg text-white bg-gray-950 border border-white/10 h-11 pl-11 pr-4 placeholder:text-gray-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-sm outline-none"
                      placeholder="10-digit mobile number (e.g. 9876543210)"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-200 text-sm font-semibold">Email Address</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </span>
                    <input
                      type="email"
                      className="w-full rounded-lg text-white bg-gray-950 border border-white/10 h-11 pl-11 pr-4 placeholder:text-gray-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-sm outline-none"
                      placeholder="example@college.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-gray-200 text-sm font-semibold">Password</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </span>
                    <input
                      type="password"
                      className="w-full rounded-lg text-white bg-gray-950 border border-white/10 h-11 pl-11 pr-4 placeholder:text-gray-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-sm outline-none"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Role Selector */}
                <div className="flex flex-col gap-3 mt-4">
                  <label className="text-gray-300 text-xs font-bold uppercase tracking-wider">Select Role</label>
                  <div className="grid grid-cols-2 gap-4">
                    {/* User Role */}
                    <div onClick={() => handleRoleSelect('user')} className="cursor-pointer">
                      <div className={`border rounded-xl p-4 flex items-center gap-4 hover:border-white/30 transition-all ${
                        selectedRole === 'user'
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-white/10 bg-gray-800'
                      }`}>
                        <div className="bg-white/5 p-2 rounded-lg">
                          <span className={selectedRole === 'user' ? 'text-emerald-500' : 'text-gray-400'}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className={`text-sm font-bold ${selectedRole === 'user' ? 'text-emerald-500' : 'text-white'}`}>USER</span>
                        </div>
                      </div>
                    </div>
                    {/* Owner Role */}
                    <div onClick={() => handleRoleSelect('owner')} className="cursor-pointer">
                      <div className={`border rounded-xl p-4 flex items-center gap-4 hover:border-white/30 transition-all ${
                        selectedRole === 'owner'
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-white/10 bg-gray-800'
                      }`}>
                        <div className="bg-white/5 p-2 rounded-lg">
                          <span className={selectedRole === 'owner' ? 'text-emerald-500' : 'text-gray-400'}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className={`text-sm font-bold ${selectedRole === 'owner' ? 'text-emerald-500' : 'text-white'}`}>STATION OWNER</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center rounded-lg h-12 bg-emerald-500 text-white text-base font-bold hover:bg-emerald-600 active:scale-[0.98] transition-all mt-6 shadow-lg shadow-emerald-500/20"
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>

              {/* Login Link */}
              <div className="text-center mt-6">
                <p className="text-sm text-gray-400">
                  Already have an account?
                  <Link className="text-emerald-500 font-bold hover:underline ml-1" to="/login">
                    Log In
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
