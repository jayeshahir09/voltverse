import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { OwnerNavbar } from '../components/OwnerNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';

export const EditChargerPage = () => {
  const { chargerId } = useParams();
  const navigate = useNavigate();

  // Specs State
  const [charger, setCharger] = useState(null);
  const [chargerType, setChargerType] = useState('FAST');
  const [connectorType, setConnectorType] = useState('CCS2');
  const [powerKw, setPowerKw] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [chargerStatus, setChargerStatus] = useState('ACTIVE');
  const [savingSpecs, setSavingSpecs] = useState(false);

  // Slots State
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0]; // YYYY-MM-DD
  });
  const [slots, setSlots] = useState([]);
  const [pendingChanges, setPendingChanges] = useState({}); // { slotId: { slotStatus, pricePerSlot } }
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [savingSlots, setSavingSlots] = useState(false);
  const [generatingSlots, setGeneratingSlots] = useState(false);

  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');

  useEffect(() => {
    fetchChargerDetails();
  }, [chargerId]);

  useEffect(() => {
    if (charger) {
      fetchSlots();
    }
  }, [selectedDate, charger]);

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const fetchChargerDetails = async () => {
    try {
      const response = await apiFetch(`/api/charger/getCharger/${chargerId}`);
      if (!response.ok) {
        throw new Error('Failed to retrieve charger details.');
      }
      const data = await response.json();
      setCharger(data || null);
      setChargerType(data.chargerType || 'FAST');
      setConnectorType(data.connectorType || 'CCS2');
      setPowerKw(data.powerKw || '');
      setPricePerUnit(data.pricePerUnit || '');
      setChargerStatus(data.status || 'ACTIVE');
    } catch (err) {
      showToast(err.message || 'Error loading charger.');
    }
  };

  const fetchSlots = async () => {
    setLoadingSlots(true);
    try {
      const response = await apiFetch(`/api/slot/${chargerId}?date=${selectedDate}`);
      if (!response.ok) {
        throw new Error('Failed to retrieve slots.');
      }
      const data = await response.json();
      setSlots(data || []);
      setPendingChanges({}); // Clear pending edits
    } catch (err) {
      showToast(err.message || 'Error loading slots.');
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleSaveSpecs = async (e) => {
    e.preventDefault();
    if (!powerKw || !pricePerUnit) {
      showToast('Fields cannot be empty.');
      return;
    }

    setSavingSpecs(true);
    try {
      const response = await apiFetch(`/api/charger/${chargerId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          chargerType,
          connectorType,
          powerKw: parseFloat(powerKw),
          pricePerUnit: parseFloat(pricePerUnit),
          status: chargerStatus
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save specifications.');
      }

      showToast('Charger specifications saved.', 'success');
      fetchChargerDetails();
    } catch (err) {
      showToast(err.message || 'Failed to save changes.');
    } finally {
      setSavingSpecs(false);
    }
  };

  const handleSlotChange = (slotId, field, value) => {
    setPendingChanges(prev => {
      const slotOrig = slots.find(s => s.slotId === slotId);
      const currentEdit = prev[slotId] || { 
        slotStatus: slotOrig.slotStatus, 
        pricePerSlot: slotOrig.pricePerSlot 
      };
      
      const updated = {
        ...currentEdit,
        [field]: field === 'pricePerSlot' ? parseFloat(value) : value
      };
      
      return {
        ...prev,
        [slotId]: updated
      };
    });
  };

  const handleSaveAllSlots = async () => {
    const changeIds = Object.keys(pendingChanges);
    if (changeIds.length === 0) {
      showToast('No pending changes to save.', 'success');
      return;
    }

    setSavingSlots(true);
    try {
      // Patch slots in parallel
      await Promise.all(changeIds.map(slotId => 
        apiFetch(`/api/slot/${slotId}`, {
          method: 'PATCH',
          body: JSON.stringify(pendingChanges[slotId])
        })
      ));

      showToast('All modified slots saved successfully!', 'success');
      fetchSlots();
    } catch (err) {
      showToast(err.message || 'Failed to save slots configuration.');
    } finally {
      setSavingSlots(false);
    }
  };

  const handleGenerateToday = async () => {
    setGeneratingSlots(true);
    try {
      const response = await apiFetch(`/api/slot/${chargerId}/generate?date=${selectedDate}`, {
        method: 'POST'
      });

      if (!response.ok) {
        throw new Error('Failed to generate slots.');
      }

      showToast('24 Hourly slots generated successfully!', 'success');
      fetchSlots();
    } catch (err) {
      showToast(err.message || 'Slot generation failed.');
    } finally {
      setGeneratingSlots(false);
    }
  };

  const handleBulkGenerate = async () => {
    if (!window.confirm('Do you want to bulk generate hourly slots for the next 7 days? This will verify and populate all missing slots.')) {
      return;
    }

    setGeneratingSlots(true);
    try {
      const start = new Date(selectedDate);
      const end = new Date(selectedDate);
      end.setDate(end.getDate() + 7);

      const startStr = selectedDate;
      const endStr = end.toISOString().split('T')[0];

      const response = await apiFetch(
        `/api/slot/${chargerId}/generate-range?startDate=${startStr}&endDate=${endStr}`,
        { method: 'POST' }
      );

      if (!response.ok) {
        throw new Error('Failed to bulk generate slots.');
      }

      showToast(`Slots generated for range: ${startStr} to ${endStr}`, 'success');
      fetchSlots();
    } catch (err) {
      showToast(err.message || 'Bulk generation failed.');
    } finally {
      setGeneratingSlots(false);
    }
  };

  const formatTime = (timeString) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const isSpecsChanged = charger && (
    chargerType !== (charger.chargerType || 'FAST') ||
    connectorType !== (charger.connectorType || 'CCS2') ||
    powerKw.toString() !== (charger.powerKw || '').toString() ||
    pricePerUnit.toString() !== (charger.pricePerUnit || '').toString() ||
    chargerStatus !== (charger.status || 'ACTIVE')
  );

  if (!charger) return null;

  const backStationId = charger.stationId || localStorage.getItem('lastStationId') || '';

  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-on-primary min-h-screen flex flex-col font-sans">
      <OwnerNavbar />
      
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
      )}

      <main className="flex-1 p-6 md:p-10 flex flex-col justify-start text-left">
        <div className="max-w-[960px] mx-auto w-full space-y-section-gap">
          
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <Link to={`/owner/station/${backStationId}`} className="flex items-center gap-2 text-primary font-label-bold-caps hover:underline">
                <span className="material-symbols-outlined text-sm font-normal">arrow_back</span>
                <span>STATION MANAGEMENT</span>
              </Link>
              <h1 className="font-display-xl text-display-xl text-white uppercase">Edit Charger & Slots</h1>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-card-gap">
            {/* Left Specs Panel */}
            <section className="lg:col-span-1 space-y-card-gap">
              <div className="bg-[#1c2723] border border-[#3b544b] rounded-xl p-padding-card h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <span className="material-symbols-outlined text-primary font-normal">settings_input_component</span>
                    <h2 className="font-headline-md text-headline-md text-white">Specifications</h2>
                  </div>
                  <form onSubmit={handleSaveSpecs} className="space-y-6">
                    <div className="space-y-2">
                      <label className="font-label-bold-caps text-on-surface-variant block uppercase text-xs">Charger Type</label>
                      <div className="relative">
                        <select 
                          id="charger-type-select" 
                          className="w-full bg-surface-container-low border border-outline-variant text-on-surface py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary focus:outline-none appearance-none cursor-pointer"
                          value={chargerType}
                          onChange={(e) => setChargerType(e.target.value)}
                        >
                          <option value="FAST">Fast</option>
                          <option value="NORMAL">Normal</option>
                        </select>
                        <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant font-normal">expand_more</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="font-label-bold-caps text-on-surface-variant block uppercase text-xs">Connector Plug Type</label>
                      <div className="relative">
                        <select 
                          id="connector-type-select" 
                          className="w-full bg-surface-container-low border border-outline-variant text-on-surface py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary focus:outline-none appearance-none cursor-pointer"
                          value={connectorType}
                          onChange={(e) => setConnectorType(e.target.value)}
                        >
                          <option value="CCS2">CCS 2</option>
                          <option value="TYPE2">Type 2</option>
                          <option value="CHAdeMO">CHAdeMO</option>
                        </select>
                        <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant font-normal">expand_more</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="font-label-bold-caps text-on-surface-variant block uppercase text-xs">Output Power (kW)</label>
                      <div className="relative">
                        <input 
                          id="output-power-input" 
                          className="w-full bg-surface-container-low border border-outline-variant text-on-surface py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary focus:outline-none font-code-sm" 
                          type="number" 
                          value={powerKw}
                          onChange={(e) => setPowerKw(e.target.value)}
                          required
                        />
                        <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-primary font-normal">bolt</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="font-label-bold-caps text-on-surface-variant block uppercase text-xs">Base Price per kWh</label>
                      <div className="relative">
                        <input 
                          id="base-price-input" 
                          className="w-full bg-surface-container-low border border-outline-variant text-on-surface py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary focus:outline-none font-code-sm pl-8" 
                          step="0.01" 
                          type="number" 
                          value={pricePerUnit}
                          onChange={(e) => setPricePerUnit(e.target.value)}
                          required
                        />
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary font-bold">₹</span>
                      </div>
                      <p className="text-[10px] text-outline italic">Default rate for all available slots.</p>
                    </div>

                    <div className="space-y-2">
                      <label className="font-label-bold-caps text-on-surface-variant block uppercase text-xs">Charger Status</label>
                      <div className="relative">
                        <select 
                          id="charger-status-select" 
                          className="w-full bg-surface-container-low border border-outline-variant text-on-surface py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary focus:outline-none appearance-none cursor-pointer"
                          value={chargerStatus}
                          onChange={(e) => setChargerStatus(e.target.value)}
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="MAINTENANCE">Maintenance</option>
                          <option value="CLOSED">Closed</option>
                        </select>
                        <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant font-normal">expand_more</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#3b544b]">
                      <button 
                        type="submit" 
                        disabled={savingSpecs || !isSpecsChanged}
                        className={`w-full py-3 rounded-lg font-bold transition-all ${
                          !isSpecsChanged 
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50' 
                            : 'bg-primary text-on-primary hover:opacity-90 active:scale-[0.98]'
                        }`}
                      >
                        {savingSpecs ? 'Updating...' : 'Update Specifications'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </section>

            {/* Right Slots Panel */}
            <section className="lg:col-span-2 space-y-card-gap">
              <div className="bg-[#1c2723] border border-[#3b544b] rounded-xl p-padding-card h-full">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary font-normal">calendar_month</span>
                    <h2 className="font-headline-md text-headline-md text-white">Slots</h2>
                    <input 
                      type="date" 
                      id="slot-date-picker" 
                      className="ml-4 bg-background border border-outline-variant text-on-surface text-sm rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer transition-all hover:border-primary/50"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                    />
                    <button 
                      id="save-slots-btn" 
                      onClick={handleSaveAllSlots} 
                      disabled={Object.keys(pendingChanges).length === 0 || savingSlots} 
                      className={`ml-4 px-4 py-1.5 bg-primary text-background font-bold text-xs rounded-lg hover:brightness-110 transition-all uppercase ${
                        Object.keys(pendingChanges).length === 0 ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      {savingSlots ? 'Saving...' : 'Save All Changes'}
                    </button>
                  </div>
                  <div className="flex items-center gap-4 bg-surface-container-lowest p-2 rounded-lg border border-outline-variant">
                    <div className="flex items-center gap-2 px-3 border-r border-outline-variant">
                      <span className="w-3 h-3 rounded-full bg-primary animate-pulse"></span>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase">Available</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 border-r border-outline-variant">
                      <span className="w-3 h-3 rounded-full bg-surface-container-highest"></span>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase">Other</span>
                    </div>
                    <div className="flex items-center gap-2 px-3">
                      <span className="w-3 h-3 rounded-full bg-tertiary-container"></span>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase">Booked</span>
                    </div>
                  </div>
                </div>

                {loadingSlots ? (
                  <div className="flex justify-center py-20">
                    <span className="material-symbols-outlined animate-spin text-3xl text-emerald-500 font-normal">sync</span>
                  </div>
                ) : slots.length === 0 ? (
                  <div className="col-span-full py-10 flex flex-col items-center justify-center gap-4">
                    <div className="text-outline italic">No slots generated for this date yet.</div>
                    <div className="flex gap-3">
                      <button 
                        onClick={handleGenerateToday} 
                        disabled={generatingSlots}
                        className="px-6 py-2 bg-primary text-on-primary font-bold rounded-lg hover:opacity-90 transition-all"
                      >
                        {generatingSlots ? 'Generating...' : "Generate Today's Slots"}
                      </button>
                      <button 
                        onClick={handleBulkGenerate} 
                        disabled={generatingSlots}
                        className="px-6 py-2 bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 font-bold rounded-lg hover:bg-emerald-500/20 transition-all"
                      >
                        Bulk Generate (Next 7 Days)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div id="slot-grid" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[480px] overflow-y-auto pr-1">
                    {slots.map((slot) => {
                      const isBooked = slot.slotStatus === 'BOOKED';
                      const hasChange = pendingChanges[slot.slotId] !== undefined;
                      
                      const activeStatus = hasChange 
                        ? pendingChanges[slot.slotId].slotStatus 
                        : slot.slotStatus;
                        
                      const activePrice = hasChange 
                        ? pendingChanges[slot.slotId].pricePerSlot 
                        : (slot.pricePerSlot || charger.pricePerUnit || 0);

                      const isAvailable = activeStatus === 'AVAILABLE';
                      const isMaintenance = activeStatus === 'MAINTENANCE';

                      return (
                        <div 
                          key={slot.slotId} 
                          className={`group bg-surface-container ${
                            isAvailable ? 'border border-primary/30' : 
                            isBooked ? 'border border-tertiary-container/20 opacity-75' : 
                            'border border-outline-variant/30'
                          } rounded-lg p-4 transition-all`}
                        >
                          <div className="flex justify-between items-start mb-3">
                            <span className={`font-code-sm ${isAvailable ? 'text-primary' : (isBooked ? 'text-tertiary-container' : 'text-on-surface')} font-bold`}>
                              {formatTime(slot.startTime)}
                            </span>
                            {isBooked ? (
                              <span className="bg-tertiary-container/10 text-tertiary-container text-[10px] font-bold px-2 py-1 rounded border border-tertiary-container/30 uppercase">
                                Booked
                              </span>
                            ) : (
                              <div className="relative">
                                <select 
                                  value={activeStatus}
                                  onChange={(e) => handleSlotChange(slot.slotId, 'slotStatus', e.target.value)}
                                  className={`bg-surface-container-low border border-outline-variant text-[10px] font-bold ${
                                    isAvailable ? 'text-primary' : 'text-on-surface-variant'
                                  } px-2 py-1 pr-6 rounded focus:ring-0 focus:ring-offset-0 focus:outline-none focus:border-primary appearance-none uppercase cursor-pointer`}
                                >
                                  <option value="AVAILABLE">Available</option>
                                  <option value="MAINTENANCE">Maintenance</option>
                                </select>
                                <span className="material-symbols-outlined absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none text-xs font-normal text-slate-500">expand_more</span>
                              </div>
                            )}
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] text-outline uppercase font-bold tracking-wider block">Slot Price (₹/kWh)</label>
                            <div className="relative">
                              <input 
                                id={`slot-price-${slot.slotId}`} 
                                type="number" 
                                step="0.01" 
                                className={`w-full ${
                                  isBooked ? 'bg-surface-container-lowest/50 text-on-surface-variant' : 'bg-surface-container-lowest text-on-surface'
                                } border border-outline-variant text-xs py-1.5 px-6 rounded focus:ring-1 focus:ring-primary focus:outline-none font-code-sm`}
                                value={activePrice}
                                onChange={(e) => handleSlotChange(slot.slotId, 'pricePerSlot', e.target.value)}
                                disabled={isBooked}
                              />
                              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-primary">₹</span>
                              {isBooked && (
                                <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-outline text-xs font-normal">lock</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Bottom Advice Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-card-gap">
            <div className="bg-surface-container border border-outline-variant rounded-xl p-6 flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg shrink-0">
                <span className="material-symbols-outlined text-primary font-normal">history</span>
              </div>
              <div>
                <h3 className="font-body-lg text-on-surface mb-1">Recent Activity</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Manage individual slot status and pricing to optimize your station utilization. Changes reflect in real-time on the customer map.
                </p>
              </div>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-xl p-6 flex items-start gap-4">
              <div className="p-3 bg-secondary-container/30 rounded-lg text-secondary shrink-0">
                <span className="material-symbols-outlined font-normal">analytics</span>
              </div>
              <div>
                <h3 className="font-body-lg text-on-surface mb-1">Utilization Tip</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Consider increasing slot pricing during peak hours (usually 5 PM - 9 PM) to maximize revenue, and discount early mornings.
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};
