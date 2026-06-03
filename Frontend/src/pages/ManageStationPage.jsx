import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { OwnerNavbar } from '../components/OwnerNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';

export const ManageStationPage = () => {
  const { stationId } = useParams();
  const navigate = useNavigate();

  // State
  const [station, setStation] = useState(null);
  const [chargers, setChargers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');
  
  // Edit Station Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({ stationName: '', address: '', city: '', state: '' });
  const [savingDetails, setSavingDetails] = useState(false);

  useEffect(() => {
    if (stationId) {
      localStorage.setItem('lastStationId', stationId);
    }
    fetchStationDetails();
  }, [stationId]);

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const fetchStationDetails = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(`/api/chargingStation/${stationId}`);
      if (!response.ok) {
        throw new Error('Failed to retrieve station configuration.');
      }
      const data = await response.json();
      setStation(data || null);
      setChargers(data.chargerDtoList || []);
      setEditForm({
        stationName: data.stationName || '',
        address: data.address || '',
        city: data.city || '',
        state: data.state || ''
      });
    } catch (err) {
      showToast(err.message || 'Error loading station details.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!station) return;
    if (newStatus === station.status) {
      showToast('Status is already set to ' + newStatus, 'success');
      return;
    }

    try {
      const response = await apiFetch(`/api/chargingStation/${stationId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error('Failed to update station status.');
      }

      showToast('Station status updated successfully.', 'success');
      setStation(prev => ({ ...prev, status: newStatus }));
    } catch (err) {
      showToast(err.message || 'Failed to update status.');
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!editForm.stationName || !editForm.address || !editForm.city || !editForm.state) {
      showToast('Please fill out all fields.');
      return;
    }

    setSavingDetails(true);
    try {
      const response = await apiFetch(`/api/chargingStation/${stationId}`, {
        method: 'PATCH',
        body: JSON.stringify(editForm)
      });

      if (!response.ok) {
        throw new Error('Failed to save charging station details.');
      }

      showToast('Station details updated successfully.', 'success');
      setStation(prev => ({ ...prev, ...editForm }));
      setEditModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Failed to save details.');
    } finally {
      setSavingDetails(false);
    }
  };

  const handleDeleteStation = async () => {
    if (!window.confirm('🚨 WARNING: Are you absolutely sure you want to REMOVE this charging station from the VoltVerse network? All chargers and generated slots will be deleted permanently!')) {
      return;
    }

    try {
      const response = await apiFetch(`/api/chargingStation/${stationId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete station.');
      }

      showToast('Station removed from network successfully.', 'success');
      setTimeout(() => {
        navigate('/owner/dashboard');
      }, 1500);
    } catch (err) {
      showToast(err.message || 'Deletion failed.');
    }
  };

  const calculateTotalPower = () => {
    return chargers.reduce((sum, chg) => sum + (chg.powerKw || 0), 0);
  };

  if (!station && !loading) return null;

  const currentStatus = (station?.status || 'ACTIVE').toUpperCase();
  const stationImage = station?.image || "https://lh3.googleusercontent.com/aida-public/AB6AXuAIzeumsftTTX3RS7K1CuCLWB55zctWA31yBwokA8mT_Mv94aY4Tkloa4zIFHA215ae7f5MjSR7c9KZ_gV_45lQD_bgtWsjBbdzze6vZ44Kfj0DfM7t0s-s1TeyL9OG8du0_9o1FXFel5uiMxUpffYQ6yeR_Z5ddnTzE2lbfEo0yS_6AEs5k0C7L54PjUc0s7wLHc4k3-zJEHbPExKYS2T9I8y4Ub8cFxDrVNEtmQnHM42TB30rvbPMCbsaMmCcTeBLBCgGDRBXxAQ";

  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen text-white flex flex-col font-sans">
      <OwnerNavbar />
      
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
      )}

      {loading ? (
        <div className="flex justify-center py-24 flex-grow">
          <span className="material-symbols-outlined animate-spin text-4xl text-emerald-500 font-normal">sync</span>
        </div>
      ) : (
        <main className="flex-1 flex justify-center py-10 px-4 text-left">
          <div className="layout-content-container flex flex-col max-w-[960px] flex-1 gap-6 w-full">
            
            {/* Station detail top card */}
            <div className="p-0">
              <div className="flex flex-col items-stretch justify-start rounded-xl md:flex-row md:items-start shadow-xl bg-surface-dark overflow-hidden border border-[#3b544b]/30">
                <div 
                  className="w-full md:w-1/3 bg-center bg-no-repeat aspect-video md:aspect-square bg-cover" 
                  style={{ backgroundImage: `url("${stationImage}")` }}
                ></div>
                <div className="flex w-full grow flex-col items-stretch justify-center gap-4 py-6 px-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-primary text-xs font-bold uppercase tracking-wider mb-1">Owner Dashboard</p>
                      <h1 id="station-title" className="text-white text-3xl font-extrabold leading-tight tracking-tight">
                        {station?.stationName || 'Loading Station...'}
                      </h1>
                    </div>
                    <button 
                      onClick={() => setEditModalOpen(true)}
                      className="flex items-center gap-2 cursor-pointer rounded-lg h-10 px-4 bg-primary/10 text-primary border border-primary/20 text-sm font-bold hover:bg-primary/20 transition-all"
                    >
                      <span className="material-symbols-outlined text-sm font-normal">edit</span>
                      <span>Edit Details</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-[#9db9b0]">
                    <span className="material-symbols-outlined text-lg font-normal">location_on</span>
                    <p id="station-address" className="text-base font-normal leading-normal">{station?.address}</p>
                    <p id="station-city" className="text-base font-normal leading-normal">, {station?.city}, {station?.state}</p>
                  </div>
                  <div className="flex gap-4 mt-2">
                    <div className="flex flex-col">
                      <span className="text-xs text-[#9db9b0] uppercase font-bold">Total Power</span>
                      <span className="text-white font-bold text-lg">{calculateTotalPower()} kW</span>
                    </div>
                    <div className="w-px h-10 bg-[#3b544b]"></div>
                    <div className="flex flex-col">
                      <span className="text-xs text-[#9db9b0] uppercase font-bold">Chargers</span>
                      <span id="total-chargers" className="text-white font-bold text-lg">{chargers.length} Units</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Station Status Switcher */}
            <section className="flex flex-col gap-4">
              <div className="flex items-end justify-between px-1 pt-5">
                <h2 className="text-white text-[22px] font-bold leading-tight tracking-[-0.015em]">Station Status</h2>
                <div className="flex items-center gap-3">
                  <span className="text-[#9db9b0] text-sm font-medium">Current Status:</span>
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
                    currentStatus === 'ACTIVE' ? 'bg-primary/20 border-primary/30 text-primary' :
                    currentStatus === 'MAINTENANCE' ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' :
                    currentStatus === 'CLOSED' ? 'bg-red-500/20 border-red-500/30 text-red-400' :
                    'bg-slate-500/20 border-slate-500/30 text-slate-400'
                  }`}>
                    <div className={`size-2 rounded-full animate-pulse ${
                      currentStatus === 'ACTIVE' ? 'bg-primary' :
                      currentStatus === 'MAINTENANCE' ? 'bg-amber-400' :
                      currentStatus === 'CLOSED' ? 'bg-red-400' :
                      'bg-slate-400'
                    }`}></div>
                    <span id="display-status-text" className="text-xs font-bold uppercase tracking-wider">{station?.status || 'ACTIVE'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-surface-dark border border-[#3b544b] rounded-xl p-6">
                <p className="text-[#9db9b0] text-sm font-medium mb-4 uppercase tracking-wider">Change Station Status</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Active Card */}
                  <button 
                    onClick={() => handleUpdateStatus('ACTIVE')} 
                    className={`flex flex-col text-left p-4 rounded-xl border transition-all ${
                      currentStatus === 'ACTIVE'
                        ? 'border-primary bg-primary/5'
                        : 'border-[#3b544b] bg-background-dark/30 hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2 w-full">
                      <span className="material-symbols-outlined text-primary font-normal">check_circle</span>
                      <div className={`size-4 rounded-full border bg-background-dark ${
                        currentStatus === 'ACTIVE' ? 'border-primary border-4' : 'border-[#3b544b]'
                      }`}></div>
                    </div>
                    <p className="text-white font-bold mb-1">Active</p>
                    <p className="text-[#9db9b0] text-xs leading-relaxed">Station is fully functional and visible to all users for booking.</p>
                  </button>

                  {/* Maintenance Card */}
                  <button 
                    onClick={() => handleUpdateStatus('MAINTENANCE')} 
                    className={`flex flex-col text-left p-4 rounded-xl border transition-all ${
                      currentStatus === 'MAINTENANCE'
                        ? 'border-maintenance bg-maintenance/5'
                        : 'border-[#3b544b] bg-background-dark/30 hover:bg-maintenance/5 hover:border-maintenance/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2 w-full">
                      <span className="material-symbols-outlined text-maintenance font-normal">build</span>
                      <div className={`size-4 rounded-full border bg-background-dark ${
                        currentStatus === 'MAINTENANCE' ? 'border-maintenance border-4' : 'border-[#3b544b]'
                      }`}></div>
                    </div>
                    <p className="text-white font-bold mb-1">Maintenance</p>
                    <p className="text-[#9db9b0] text-xs leading-relaxed">Temporarily unavailable for service. Visible but not bookable.</p>
                  </button>

                  {/* Closed Card */}
                  <button 
                    onClick={() => handleUpdateStatus('CLOSED')} 
                    className={`flex flex-col text-left p-4 rounded-xl border transition-all ${
                      currentStatus === 'CLOSED'
                        ? 'border-danger bg-danger/5'
                        : 'border-[#3b544b] bg-background-dark/30 hover:bg-danger/5 hover:border-danger/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2 w-full">
                      <span className="material-symbols-outlined text-danger font-normal">block</span>
                      <div className={`size-4 rounded-full border bg-background-dark ${
                        currentStatus === 'CLOSED' ? 'border-danger border-4' : 'border-[#3b544b]'
                      }`}></div>
                    </div>
                    <p className="text-white font-bold mb-1">Closed</p>
                    <p className="text-[#9db9b0] text-xs leading-relaxed">Station is shut down indefinitely. Not visible on the user map.</p>
                  </button>

                  {/* Inactive Card */}
                  <button 
                    onClick={() => handleUpdateStatus('INACTIVE')} 
                    className={`flex flex-col text-left p-4 rounded-xl border transition-all ${
                      currentStatus === 'INACTIVE'
                        ? 'border-slate-500 bg-slate-500/5'
                        : 'border-[#3b544b] bg-background-dark/30 hover:bg-slate-500/5 hover:border-slate-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2 w-full">
                      <span className="material-symbols-outlined text-slate-500 font-normal">visibility_off</span>
                      <div className={`size-4 rounded-full border bg-background-dark ${
                        currentStatus === 'INACTIVE' ? 'border-slate-500 border-4' : 'border-[#3b544b]'
                      }`}></div>
                    </div>
                    <p className="text-white font-bold mb-1">Inactive</p>
                    <p className="text-[#9db9b0] text-xs leading-relaxed">Hidden from public view. Used for administrative setup.</p>
                  </button>
                </div>
              </div>
            </section>

            {/* Manage Chargers Section */}
            <section>
              <div className="flex items-center justify-between px-1 pb-3 pt-5">
                <h2 className="text-white text-[22px] font-bold leading-tight tracking-[-0.015em]">Manage Chargers</h2>
                <Link 
                  to={`/owner/station/${stationId}/add-charger`} 
                  className="flex items-center gap-2 bg-primary text-background-dark font-bold text-sm px-4 py-2 rounded-lg hover:brightness-110 transition-all"
                >
                  <span className="material-symbols-outlined text-sm font-normal">add</span>
                  <span>Add Charger</span>
                </Link>
              </div>

              <div className="bg-surface-dark border border-[#3b544b] rounded-xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-background-dark/50 border-b border-[#3b544b]">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-[#9db9b0] uppercase tracking-wider">ID</th>
                        <th className="px-6 py-4 text-xs font-bold text-[#9db9b0] uppercase tracking-wider">Type</th>
                        <th className="px-6 py-4 text-xs font-bold text-[#9db9b0] uppercase tracking-wider">Output</th>
                        <th className="px-6 py-4 text-xs font-bold text-[#9db9b0] uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-xs font-bold text-[#9db9b0] uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody id="charger-list-body" className="divide-y divide-[#3b544b]/50">
                      {chargers.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-10 text-center text-[#9db9b0] italic">
                            No chargers added to this station yet.
                          </td>
                        </tr>
                      ) : (
                        chargers.map((charger) => {
                          const chargerStatus = (charger.status || 'ACTIVE').toUpperCase();
                          return (
                            <tr key={charger.chargerId} className="hover:bg-primary/5 transition-colors group">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                    <span className="material-symbols-outlined font-normal">bolt</span>
                                  </div>
                                  <span className="text-white font-medium">CHG-{charger.chargerId}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-white font-medium">{charger.chargerType}</span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-[#9db9b0] text-sm font-bold tracking-wider">{charger.powerKw || '150'}kW · {charger.connectorType}</span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <div className={`size-1.5 rounded-full ${
                                    chargerStatus === 'ACTIVE' ? 'bg-primary animate-pulse' :
                                    chargerStatus === 'MAINTENANCE' ? 'bg-maintenance' : 'bg-danger'
                                  }`}></div>
                                  <span className={`text-xs font-bold uppercase tracking-widest ${
                                    chargerStatus === 'ACTIVE' ? 'text-primary' :
                                    chargerStatus === 'MAINTENANCE' ? 'text-maintenance' : 'text-danger'
                                  }`}>{charger.status || 'ACTIVE'}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-3">
                                  <span className="text-primary font-bold text-sm">₹{charger.pricePerUnit || '0'}</span>
                                  <Link 
                                    to={`/owner/charger/${charger.chargerId}`} 
                                    className="text-[#9db9b0] hover:text-white transition-colors p-2 hover:bg-white/5 rounded-lg inline-flex items-center"
                                  >
                                    <span className="material-symbols-outlined text-lg font-normal">settings</span>
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Danger Zone Section */}
            <section className="mt-8">
              <div className="rounded-xl border border-danger/30 bg-danger/5 p-6">
                <h2 className="text-danger text-[22px] font-bold leading-tight tracking-[-0.015em] mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined font-normal">warning</span>
                  <span>Danger Zone</span>
                </h2>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <p className="text-white text-base font-bold">Remove this station</p>
                    <p className="text-[#9db9b0] text-sm font-normal">Once you remove a station, there is no going back. All charging history and charger configurations will be permanently deleted.</p>
                  </div>
                  <button 
                    onClick={handleDeleteStation}
                    className="flex min-w-[160px] cursor-pointer items-center justify-center rounded-lg h-12 px-6 bg-danger text-white text-sm font-extrabold hover:bg-red-600 transition-colors shadow-lg shadow-danger/20"
                  >
                    <span>Remove Station</span>
                  </button>
                </div>
              </div>
            </section>

          </div>
        </main>
      )}

      {/* Edit Details Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-surface-dark border border-[#3b544b] rounded-2xl w-full max-w-lg shadow-2xl p-6 text-left">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-primary font-normal">edit_square</span>
                <span>Edit Station Details</span>
              </h3>
              <button 
                onClick={() => setEditModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined font-normal">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveDetails} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-primary uppercase mb-1">Station Name</label>
                <input 
                  type="text" 
                  className="w-full bg-background border border-[#3b544b] rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-primary focus:outline-none"
                  value={editForm.stationName}
                  onChange={(e) => setEditForm(prev => ({ ...prev, stationName: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-primary uppercase mb-1">Address</label>
                <input 
                  type="text" 
                  className="w-full bg-background border border-[#3b544b] rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-primary focus:outline-none"
                  value={editForm.address}
                  onChange={(e) => setEditForm(prev => ({ ...prev, address: e.target.value }))}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-primary uppercase mb-1">City</label>
                  <input 
                    type="text" 
                    className="w-full bg-background border border-[#3b544b] rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-primary focus:outline-none"
                    value={editForm.city}
                    onChange={(e) => setEditForm(prev => ({ ...prev, city: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-primary uppercase mb-1">State</label>
                  <input 
                    type="text" 
                    className="w-full bg-background border border-[#3b544b] rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-primary focus:outline-none"
                    value={editForm.state}
                    onChange={(e) => setEditForm(prev => ({ ...prev, state: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="pt-4">
                <button 
                  type="submit" 
                  className="w-full bg-primary text-background-dark font-black py-3 rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all focus:outline-none"
                  disabled={savingDetails}
                >
                  {savingDetails ? 'SAVING CHANGES...' : 'SAVE CHANGES'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="flex flex-col gap-4 px-10 py-10 border-t border-[#283933] mt-auto bg-background-dark">
        <div className="flex justify-between items-center max-w-[960px] mx-auto w-full">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-white justify-start">
              <span className="material-symbols-outlined text-primary font-normal">bolt</span>
              <span className="font-extrabold text-lg">VoltVerse</span>
            </div>
            <p className="text-[#9db9b0] text-sm">Empowering the electric revolution, one charge at a time.</p>
          </div>
          <div className="flex gap-6">
            <a className="text-[#9db9b0] hover:text-white transition-colors text-sm" href="#">Terms</a>
            <a className="text-[#9db9b0] hover:text-white transition-colors text-sm" href="#">Privacy</a>
            <a className="text-[#9db9b0] hover:text-white transition-colors text-sm" href="#">Support</a>
          </div>
        </div>
        <p className="text-center text-[#9db9b0] text-xs pt-4">© 2024 VoltVerse Alpha Hub Project. All rights reserved.</p>
      </footer>
    </div>
  );
};
