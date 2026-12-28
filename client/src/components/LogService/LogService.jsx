import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { addService, editService } from "../../apiService/serviceApi";
import { Link } from "react-router";
import {format} from 'date-fns';



export default function LogService ({vehicles,services, fetchServices, fetchVehicles}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const selectedVehicle = searchParams.get('vehicleId');
  const serviceEdit = searchParams.get('edit');

  const [form, setForm] = useState({
    vehicleId: selectedVehicle || '',
    serviceType: '',
    date: '',
    mileage: '',
    cost: '',
    notes: ''
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (serviceEdit) {
     const service = services.find((s) => s.id === Number(serviceEdit));

      if(service) {
       setForm({
          vehicleId: service.vehicleId,
          serviceType: service.serviceType,
          date: format(service.date, 'yyyy-MM-dd'),
          mileage: service.mileage,
          cost: service.cost,
          notes: service.notes || ''
        });
      }
    }
  }, [serviceEdit, services]);

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setSaveError('');
    try {
      if(serviceEdit) {
        await editService(serviceEdit, form)
      } else {
        await addService(form);
      }
    } catch (error) {
      console.error(error);
      setSaveError('Could not save the service record. Please try again.');
      setSaving(false);
      return;
    }

    await fetchServices();
    await fetchVehicles();

    if(selectedVehicle){
      navigate(`/vehicles/${selectedVehicle}`);
    } else {
      navigate('/');
    }
    
  }

  function handleCancel() {
    if (location.key === 'default') {
      navigate('/');
    } else {
      navigate(-1);
    }
  }

  if (vehicles.length === 0) {
    return (
      <div className="text-neutral-400 bg-neutral-900 p-10 border border-neutral-700 rounded-xl text-center max-w-md mx-auto">
       You need to <Link to='/vehicles' className="text-orange-600">add a vehicle</Link> first!
      </div>
    );
  }
  return (
    <div className="flex justify-center mt-1">
      <div className="bg-neutral-800 border border-neutral-800 rounded-xl p-8 w-[550px] shadow-xl">
        <h2 className="text-2xl font-semibold mb-6 text-white">Log Service</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="service-vehicle" className="block text-sm mb-1 text-slate-400">Vehicle</label>
            <select 
              id="service-vehicle"
              required
              value={form.vehicleId} 
              onChange={(e) => setForm({...form, vehicleId: Number(e.target.value)})}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-xl p-2 cursor-pointer hover:border-orange-500 active:outline-orange-500 focus:outline-none"
            >
              <option value="">Select Vehicle</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.year} {v.make} {v.model}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="service-type" className="block text-sm mb-1 text-slate-400">Service Type</label>
            <select
              id="service-type"
              required 
              value={form.serviceType} 
              onChange={(e) => setForm({...form, serviceType: e.target.value})}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-xl p-2 cursor-pointer hover:border-orange-500 active:outline-orange-500 focus:outline-none"
            >
              <option value="">Select Service Type</option>
              <option>Oil Change</option>
              <option>Inspection</option>
              <option>Tyre Rotation</option>
              <option>Brakes</option>
              <option>Gearbox Service</option>
              <option>Timing Belt Service</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="service-date" className="block text-sm mb-1 text-slate-400">Date</label>
              <input 
                id="service-date"
                required
                type="date" 
                value={form.date}
                onClick={(e) => e.target.showPicker?.()} 
                onChange={(e) => setForm({...form, date: e.target.value})}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-xl p-2 cursor-pointer hover:border-orange-500 active:outline-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="service-mileage" className="block text-sm mb-1 text-slate-400">Mileage</label>
              <input 
                id="service-mileage"
                required
                placeholder="Enter mileage..."
                type="number" 
                min="0"
                value={form.mileage} 
                onChange={(e) => setForm({...form, mileage: e.target.value})}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-xl p-2 hover:border-orange-500 active:outline-orange-500 focus:outline-none" 
              />
            </div>
          </div>
          <div>
            <label htmlFor="service-cost" className="block text-sm mb-1 text-slate-400">Cost (£)</label>
            <input 
              id="service-cost"
              required
              placeholder="Enter cost..."
              type="number" 
              min="0"
              step="0.01"
              value={form.cost} 
              onChange={(e) => setForm({...form, cost: e.target.value})}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-xl p-2 hover:border-orange-500 active:outline-orange-500 focus:outline-none" 
            />
          </div>
          <div>
            <label htmlFor="service-notes" className="block text-sm mb-1 text-slate-400">Notes (optional)</label>
            <textarea 
              id="service-notes"
              rows='4' 
              placeholder="Additional details..." 
              value={form.notes} 
              onChange={(e) => setForm({...form, notes: e.target.value})}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-xl p-2 hover:border-orange-500 active:outline-orange-500 focus:outline-none" 
            />
          </div>
          {saveError && <p role="alert" className="text-sm text-red-400">{saveError}</p>}
          <div className="flex gap-4">
          <button 
            type="submit" 
            disabled={saving}
            className="w-60 bg-orange-600 rounded-lg py-2 font-medium mt-2 cursor-pointer hover:bg-orange-700 disabled:opacity-60 disabled:cursor-wait"> 
            {serviceEdit ? 'Update Service' : 'Log Service'}
          </button>
          <button type="button" className="w-60 bg-red-600 py-2 mt-2 rounded-lg font-medium cursor-pointer hover:bg-red-800" onClick={handleCancel}>
            Cancel
          </button>
          </div>
        </form>
      </div>
    </div>
  );
}