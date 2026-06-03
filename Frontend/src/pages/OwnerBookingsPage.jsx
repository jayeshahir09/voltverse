import React, { useState, useEffect } from 'react';
import { OwnerNavbar } from '../components/OwnerNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';

export const OwnerBookingsPage = () => {
  // State
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // all, confirmed, in_progress, completed, cancelled
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');

  const tabs = [
    { id: 'all', label: 'All Activity' },
    { id: 'confirmed', label: 'Upcoming' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' }
  ];

  useEffect(() => {
    fetchBookings();
  }, []);

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await apiFetch('/api/booking/owner?size=50');
      if (!response.ok) {
        throw new Error('Failed to retrieve station bookings.');
      }
      const data = await response.json();
      setBookings(data.content || []);
    } catch (err) {
      showToast(err.message || 'Error loading bookings.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId, firstName) => {
    if (!window.confirm(`Are you sure you want to cancel the booking for ${firstName || 'Guest'}?`)) {
      return;
    }

    try {
      const response = await apiFetch(`/api/booking/${bookingId}`, {
        method: 'PATCH'
      });

      if (!response.ok) {
        throw new Error('Failed to cancel the booking.');
      }

      showToast('Booking cancelled successfully', 'success');
      fetchBookings();
    } catch (err) {
      showToast(err.message || 'Cancellation failed.');
    }
  };

  const getFilteredBookings = () => {
    if (activeTab === 'all') return bookings;
    return bookings.filter(b => b.bookingStatus?.toLowerCase() === activeTab);
  };

  const formatDate = (dt) => {
    return new Date(dt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const formatTime = (dt) => {
    return new Date(dt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  };

  const getStatusColorClass = (status) => {
    const s = status?.toLowerCase();
    if (s === 'confirmed') return 'bg-blue-500/20 text-blue-400';
    if (s === 'completed') return 'bg-emerald-500/20 text-emerald-400';
    if (s === 'cancelled') return 'bg-red-500/20 text-red-400';
    if (s === 'in_progress') return 'bg-yellow-500/20 text-yellow-400';
    return 'bg-slate-500/20 text-slate-400';
  };

  const filteredBookings = getFilteredBookings();

  return (
    <div className="bg-[#0d0d0d] text-slate-100 min-h-screen flex flex-col font-sans text-left">
      <OwnerNavbar />

      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white mb-2">
              Station Booking Records
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-md">
              Monitor all charging sessions scheduled across your station network. Manage upcoming bookings and track revenue.
            </p>
          </div>
        </div>

        {/* Bookings Table Card */}
        <div className="bg-[#121212] rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-800 px-6 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-5 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-emerald-500 text-emerald-500'
                    : 'border-transparent text-slate-500 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <span className="material-symbols-outlined animate-spin text-4xl text-emerald-500">sync</span>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="text-center py-16">
              <svg className="w-16 h-16 mx-auto text-slate-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-slate-500 font-bold text-lg">No bookings recorded yet</p>
              <p className="text-slate-600 text-sm mt-2">Station activity will appear here once users start booking.</p>
            </div>
          ) : (
            <div>
              {/* Mobile view */}
              <div className="md:hidden divide-y divide-slate-800/50">
                {filteredBookings.map((booking) => {
                  const statusClass = getStatusColorClass(booking.bookingStatus);
                  const canCancel = booking.bookingStatus?.toLowerCase() === 'confirmed';

                  return (
                    <div key={booking.bookingId} className="p-4">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0 bg-emerald-500/10 text-emerald-500">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate text-white">
                            {booking.userDto?.name || 'Guest'}
                          </p>
                          <p className="text-xs truncate text-slate-500">@ {booking.chargingStationDto?.stationName || 'Unknown Station'}</p>
                        </div>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full shrink-0 ${statusClass}`}>{booking.bookingStatus}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                        <span>{formatDate(booking.slotDto?.startTime)} · {formatTime(booking.slotDto?.startTime)}</span>
                        <span className="font-bold text-white">₹{booking.cost}</span>
                      </div>
                      {canCancel && (
                        <button 
                          onClick={() => handleCancel(booking.bookingId, booking.userDto?.name || 'Guest')} 
                          className="w-full text-xs font-bold text-rose-500 border border-rose-500/30 py-2 px-3 rounded-lg hover:bg-rose-500/10 transition-colors"
                        >
                          Cancel Session
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Desktop view */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#1E1E1E] border-b border-slate-800">
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Customer & Station</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Date & Time</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Charger</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Status</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Revenue</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {filteredBookings.map((booking) => {
                      const statusClass = getStatusColorClass(booking.bookingStatus);
                      const canCancel = booking.bookingStatus?.toLowerCase() === 'confirmed';

                      return (
                        <tr key={booking.bookingId} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-6 py-6">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0 bg-emerald-500/10 text-emerald-500">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                              </div>
                              <div>
                                <p className="font-bold text-white">
                                  {booking.userDto?.name || 'Guest'}
                                </p>
                                <p className="text-xs text-slate-500">{booking.chargingStationDto?.stationName || 'N/A'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <p className="text-sm font-bold text-white">{formatDate(booking.slotDto?.startTime)}</p>
                            <p className="text-xs text-slate-500">{formatTime(booking.slotDto?.startTime)} - {formatTime(booking.slotDto?.endTime)}</p>
                          </td>
                          <td className="px-6 py-6">
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-slate-700 bg-slate-800">
                              <span className="text-xs font-bold text-white">{booking.chargerDto?.chargerType || 'N/A'}</span>
                              <span className="text-[10px] text-slate-400">{booking.chargerDto?.powerKw || 0}kW</span>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusClass}`}>{booking.bookingStatus}</span>
                          </td>
                          <td className="px-6 py-6 font-bold text-emerald-500">
                            ₹{booking.cost}
                          </td>
                          <td className="px-6 py-6 text-right">
                            {canCancel && (
                              <button 
                                onClick={() => handleCancel(booking.bookingId, booking.userDto?.name || 'Guest')} 
                                className="text-xs font-black uppercase tracking-widest text-rose-500 hover:text-white hover:bg-rose-500 transition-all py-2 px-4 rounded-lg border border-rose-500/30"
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
