import { useState } from "react";
import { addVehicle } from "../../apiService/vehicleApi";


export default function AddVehicle({onClose, fetchVehicles}) {
  const [form, setForm] = useState({
    make: '',
    model: '',
    year: '',
    licensePlate: ''
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const maxYear = new Date().getFullYear() + 1;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await addVehicle(form);
    } catch (error) {
      console.error(error);
      setSaveError('Could not save the vehicle. Please try again.');
      setSaving(false);
      return;
    }
    await fetchVehicles();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center">
      <div className="bg-neutral-800 border border-neutral-700 p-6 rounded-xl w-96">
        <div className="flex justify-between items-start">
          <h2 className="text-xl mb-4">Add Vehicle</h2>
          <button type="button" aria-label="Close" className="hover:bg-red-500 rounded cursor-pointer" onClick={onClose}>
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              height="25px" 
              viewBox="0 -960 960 960" 
              width="25px" 
              fill="#e3e3e3"><path d="m291-240-51-51 189-189-189-189 51-51 189 189 189-189 51 51-189 189 189 189-51 51-189-189-189 189Z"/>
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="vehicle-make" className="ml-1">
              Make
            </label>
            <input 
              id="vehicle-make"
              required  
              onChange={(e) => setForm({...form, make: e.target.value})} 
              className="bg-neutral-800 border border-neutral-700 p-2 rounded-xl w-full mt-1 hover:border-orange-500 active:outline-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="vehicle-model" className="ml-1">
              Model
            </label>
            <input 
              id="vehicle-model"
              required
              onChange={(e) => setForm({...form, model: e.target.value})} 
              className="bg-neutral-800 border border-neutral-700 p-2 rounded-xl w-full mt-1 hover:border-orange-500 active:outline-orange-500 focus:outline-none" 
            />
          </div>

          <div>
            <label htmlFor="vehicle-year" className="ml-1">
              Year
            </label>
            <input 
              id="vehicle-year"
              required
              min='1886'
              max={maxYear}
              type="number"
              onChange={(e) => setForm({...form, year: e.target.value})} 
              className="bg-neutral-800 border border-neutral-700 p-2 rounded-xl w-full mt-1 hover:border-orange-500 active:outline-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="vehicle-plate" className="ml-1">
              License Plate
            </label>
            <input 
              id="vehicle-plate"
              required
              onChange={(e) => setForm({...form, licensePlate: e.target.value})} 
              className="bg-neutral-800 border border-neutral-700 p-2 rounded-xl w-full mt-1 hover:border-orange-500 active:outline-orange-500 focus:outline-none" 
            />
          </div>

          {saveError && <p role="alert" className="text-sm text-red-400">{saveError}</p>}

          <div className="flex justify-center mt-5">
            <button disabled={saving} className="bg-orange-600 px-3 py-2 rounded-xl w-full cursor-pointer hover:bg-orange-700 disabled:opacity-60 disabled:cursor-wait">Add Vehicle</button>
          </div>
        </form>
      </div>
    </div>
  );
}