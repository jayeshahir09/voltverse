import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserNavbar } from '../components/UserNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';
import { Spinner } from '../components/Spinner';

export const BookingHistoryPage = () => {
  const navigate = useNavigate();

  // State
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // all, upcoming, completed, cancelled, in_progress
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');

  const tabs = [
    { id: 'all', label: 'All Bookings' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' },
    { id: 'in_progress', label: 'Running' }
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
      const response = await apiFetch('/api/booking/allBooking');
      if (!response.ok) {
        throw new Error('Failed to fetch bookings.');
      }
      const data = await response.json();
      setBookings(data || []);
    } catch (err) {
      showToast(err.message || 'Error loading bookings.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      const response = await apiFetch(`/api/booking/${bookingId}`, {
        method: 'PATCH'
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to cancel booking');
      }

      showToast('Booking cancelled successfully', 'success');
      fetchBookings();
    } catch (err) {
      showToast(err.message || 'Cancellation failed.');
    }
  };

  const handleRebook = (stationDto) => {
    localStorage.setItem("station", JSON.stringify(stationDto));
    navigate('/bookingPage');
  };

  const handleViewReceipt = () => {
    alert('Opening receipt...');
  };

  const getFilteredBookings = () => {
    if (activeTab === 'all') return bookings;
    return bookings.filter(b => {
      const status = b.bookingStatus?.toLowerCase();
      if (activeTab === 'upcoming') return status === 'confirmed';
      return status === activeTab;
    });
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
    return 'bg-yellow-500/20 text-yellow-400';
  };

  const filteredBookings = getFilteredBookings();

  return (
    <div className="bg-[#0d0d0d] text-slate-100 min-h-screen flex flex-col font-sans text-left">
      <UserNavbar />

      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white mb-2">
              User Booking History
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-md">
              Keep track of your electric charging history and manage upcoming sessions at your campus charging network.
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
            <Spinner text="Loading your history..." />
          ) : filteredBookings.length === 0 ? (
            <div className="text-center py-16">
              <svg className="w-16 h-16 mx-auto text-slate-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-slate-500 font-bold text-lg">No bookings found</p>
              <p className="text-slate-600 text-sm mt-2">Your booking history will appear here</p>
            </div>
          ) : (
            <div>
              {/* Mobile view */}
              <div className="md:hidden divide-y divide-slate-800/50">
                {filteredBookings.map((booking) => {
                  const isCancelled = booking.bookingStatus?.toLowerCase() === 'cancelled';
                  return (
                    <div key={booking.bookingId} className={`p-4 ${isCancelled ? 'opacity-60' : ''}`}>
                      <div className="flex items-start gap-3 mb-3">
                        <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${isCancelled ? 'bg-slate-800 text-slate-600' : 'bg-emerald-500/10 text-emerald-500'}`}>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-bold text-sm truncate ${isCancelled ? 'text-slate-400' : 'text-white'}`}>{booking.chargingStationDto?.stationName || 'Unknown'}</p>
                          <p className={`text-xs truncate ${isCancelled ? 'text-slate-600' : 'text-slate-500'}`}>{booking.chargingStationDto?.city || ''}, {booking.chargingStationDto?.state || ''}</p>
                        </div>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full shrink-0 ${getStatusColorClass(booking.bookingStatus)}`}>{booking.bookingStatus}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                        <span>{formatDate(booking.slotDto?.startTime)} · {formatTime(booking.slotDto?.startTime)} - {formatTime(booking.slotDto?.endTime)}</span>
                        <span className={`font-bold ${isCancelled ? 'text-slate-400' : 'text-white'}`}>₹{booking.cost}</span>
                      </div>
                      <div className="flex gap-2">
                        {booking.bookingStatus?.toLowerCase() === 'confirmed' && (
                          <button onClick={() => handleCancel(booking.bookingId)} className="flex-1 text-xs font-bold text-rose-500 border border-rose-500/30 py-2 px-3 rounded-lg hover:bg-rose-500/10 transition-colors">Cancel</button>
                        )}
                        {booking.bookingStatus?.toLowerCase() === 'completed' && (
                          <>
                            <button onClick={handleViewReceipt} className="text-xs font-bold text-slate-400 border border-slate-700 py-2 px-3 rounded-lg hover:bg-slate-800 transition-colors">Receipt</button>
                            <button onClick={() => handleRebook(booking.chargingStationDto)} className="flex-1 text-xs font-bold text-emerald-500 border border-emerald-500/30 py-2 px-3 rounded-lg hover:bg-emerald-500/10 transition-colors">Rebook</button>
                          </>
                        )}
                        {booking.bookingStatus?.toLowerCase() === 'cancelled' && (
                          <button onClick={handleViewReceipt} className="text-xs font-bold text-slate-600 py-2 px-3 rounded-lg hover:text-emerald-500 transition-colors">Details</button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop view */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr class="bg-[#1E1E1E] border-b border-slate-800">
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Station Name</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Date & Time</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Charger Type</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Status</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500">Cost</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-slate-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {filteredBookings.map((booking) => {
                      const isCancelled = booking.bookingStatus?.toLowerCase() === 'cancelled';
                      return (
                        <tr key={booking.bookingId} className={`hover:bg-slate-800/30 transition-colors ${isCancelled ? 'opacity-60' : ''}`}>
                          <td className="px-6 py-6">
                            <div className="flex items-center gap-3">
                              <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${isCancelled ? 'bg-slate-800 text-slate-600' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                              </div>
                              <div>
                                <p className={`font-bold ${isCancelled ? 'text-slate-400' : 'text-white'}`}>{booking.chargingStationDto?.stationName || 'Unknown'}</p>
                                <p className={`text-xs ${isCancelled ? 'text-slate-600' : 'text-slate-500'}`}>{booking.chargingStationDto?.address || ''}, {booking.chargingStationDto?.city || ''}, {booking.chargingStationDto?.state || ''}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <p className={`text-sm font-bold ${isCancelled ? 'text-slate-400' : 'text-white'}`}>{formatDate(booking.slotDto?.startTime)}</p>
                            <p className={`text-xs ${isCancelled ? 'text-slate-600' : 'text-slate-500'}`}>{formatTime(booking.slotDto?.startTime)} - {formatTime(booking.slotDto?.endTime)}</p>
                          </td>
                          <td className="px-6 py-6">
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-slate-700 bg-slate-800">
                              <span className="text-xs font-bold text-white">{booking.chargerDto?.chargerType || 'N/A'}</span>
                              <span className="text-[10px] text-slate-400">{booking.chargerDto?.powerKw || 0}kW</span>
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getStatusColorClass(booking.bookingStatus)}`}>{booking.bookingStatus}</span>
                          </td>
                          <td className="px-6 py-6">
                            <p className={`text-sm font-bold ${isCancelled ? 'text-slate-400' : 'text-white'}`}>₹{booking.cost}</p>
                          </td>
                          <td className="px-6 py-6 text-right">
                            {booking.bookingStatus?.toLowerCase() === 'confirmed' && (
                              <button onClick={() => handleCancel(booking.bookingId)} className="text-xs font-black uppercase tracking-widest text-rose-500 hover:text-white hover:bg-rose-500 transition-all py-2 px-4 rounded-lg border border-rose-500/30">Cancel Booking</button>
                            )}
                            {booking.bookingStatus?.toLowerCase() === 'completed' && (
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={handleViewReceipt} className="text-slate-500 hover:text-emerald-500 transition-colors p-2" title="View Receipt">
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                </button>
                                <button onClick={() => handleRebook(booking.chargingStationDto)} className="text-xs font-black uppercase tracking-widest text-emerald-500 hover:bg-emerald-500/10 transition-colors py-2 px-4 rounded-lg">Rebook</button>
                              </div>
                            )}
                            {booking.bookingStatus?.toLowerCase() === 'cancelled' && (
                              <button onClick={handleViewReceipt} className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-emerald-500 transition-colors py-2 px-4 rounded-lg">Details</button>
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
