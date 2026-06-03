import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { OwnerNavbar } from '../components/OwnerNavbar';
import { Toast } from '../components/Toast';
import { apiFetch } from '../services/api';

export const AddChargerPage = () => {
  const { stationId } = useParams();
  const navigate = useNavigate();

  // State
  const [chargerType, setChargerType] = useState('FAST'); // FAST or NORMAL
  const [connectorType, setConnectorType] = useState('CCS2'); // CCS2, TYPE2, CHAdeMO
  const [powerKw, setPowerKw] = useState(150);
  const [pricePerUnit, setPricePerUnit] = useState(12.5); // Default Indian Rupee per kWh rate
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('error');

  const showToast = (message, type = 'error') => {
    setToastMessage(message);
    setToastType(type);
  };

  const handleCreateCharger = async (e) => {
    e.preventDefault();
    if (!powerKw || !pricePerUnit) {
      showToast('Please specify output power and pricing rate.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch(`/api/charger/${stationId}`, {
        method: 'POST',
        body: JSON.stringify({
          chargerType,
          connectorType,
          powerKw: parseFloat(powerKw),
          pricePerUnit: parseFloat(pricePerUnit)
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create charger.');
      }

      showToast('Charger created successfully!', 'success');
      setTimeout(() => {
        navigate(`/owner/station/${stationId}`);
      }, 1500);
    } catch (err) {
      showToast(err.message || 'Failed to create charger.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background text-on-background font-body-base selection:bg-primary selection:text-on-primary min-h-screen flex flex-col">
      <OwnerNavbar />
      
      {toastMessage && (
        <Toast message={toastMessage} type={toastType} onClose={() => setToastMessage('')} />
      )}

      <main className="flex-1 p-6 md:p-10 flex flex-col justify-start text-left">
        <div className="max-w-[960px] mx-auto w-full space-y-section-gap">
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <Link to={`/owner/station/${stationId}`} className="flex items-center gap-2 text-primary font-label-bold-caps hover:underline">
                <span className="material-symbols-outlined text-sm">arrow_back</span>
                <span>BACK TO STATION</span>
              </Link>
              <h1 className="font-display-xl text-display-xl text-white">Add New Charger</h1>
              <p className="text-[#9db9b0] italic">Configure hardware specifications for your new charging bay.</p>
            </div>
          </header>

          <div className="max-w-[600px] mx-auto w-full">
            <section className="bg-[#1c2723] border border-[#3b544b] rounded-xl p-padding-card shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="material-symbols-outlined text-primary">settings_input_component</span>
                <h2 className="font-headline-md text-headline-md text-white">Specifications</h2>
              </div>
              
              <form className="space-y-6" onSubmit={handleCreateCharger}>
                <div className="space-y-2">
                  <label className="font-label-bold-caps text-[#9db9b0] block uppercase text-xs">Charger Category</label>
                  <div className="relative">
                    <select 
                      id="charger-type-select" 
                      className="w-full bg-background border border-outline-variant text-white py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary focus:outline-none appearance-none cursor-pointer"
                      value={chargerType}
                      onChange={(e) => setChargerType(e.target.value)}
                    >
                      <option value="FAST">Fast</option>
                      <option value="NORMAL">Normal</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#9db9b0]">expand_more</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="font-label-bold-caps text-[#9db9b0] block uppercase text-xs">Connector Type</label>
                  <div className="relative">
                    <select 
                      id="connector-type-select" 
                      className="w-full bg-background border border-outline-variant text-white py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary focus:outline-none appearance-none cursor-pointer"
                      value={connectorType}
                      onChange={(e) => setConnectorType(e.target.value)}
                    >
                      <option value="CCS2">CCS 2</option>
                      <option value="TYPE2">Type 2</option>
                      <option value="CHAdeMO">CHAdeMO</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#9db9b0]">expand_more</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-label-bold-caps text-[#9db9b0] block uppercase text-xs">Output Power (kW)</label>
                    <div className="relative">
                      <input 
                        id="output-power-input" 
                        className="w-full bg-background border border-outline-variant text-white py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary focus:outline-none font-code-sm" 
                        type="number" 
                        value={powerKw}
                        onChange={(e) => setPowerKw(e.target.value)}
                        required
                      />
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-primary">bolt</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="font-label-bold-caps text-[#9db9b0] block uppercase text-xs">Base Price per kWh</label>
                    <div className="relative">
                      <input 
                        id="base-price-input" 
                        className="w-full bg-background border border-outline-variant text-white py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary focus:outline-none font-code-sm pl-8" 
                        step="0.01" 
                        type="number" 
                        value={pricePerUnit}
                        onChange={(e) => setPricePerUnit(e.target.value)}
                        required
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary font-bold">₹</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#3b544b]">
                  <button 
                    id="create-charger-btn" 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary text-black py-4 rounded-xl font-bold hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
                  >
                    {loading ? 'Creating...' : 'Create Charger'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};
