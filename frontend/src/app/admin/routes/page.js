"use client";
import { useState, useEffect } from 'react';
import AdminWrapper from '../../../components/AdminWrapper';
import { routeService } from '../../../services/index';

export default function RoutesAdmin() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRoutes();
  }, []);

const fetchRoutes = async () => {
  try {
    setLoading(true);
    const response = await routeService.getAllRoutes();
    console.log("Routes response:", response);

    setRoutes(response.routes || []);
    setError(null);
  } catch (err) {
    setError(err.error || 'Failed to fetch routes');
  } finally {
    setLoading(false);
  }
};

  const handleSave = async (route) => {
    try {
      if (route.id) {
        await routeService.updateRoute(route.id, route);
      } else {
        await routeService.createRoute(route);
      }
      await fetchRoutes();
    } catch (err) {
      alert(err.error || 'Failed to save route');
      throw err;
    }
  };

  const handleDelete = async (id) => {
    try {
      await routeService.deleteRoute(id);
      await fetchRoutes();
    } catch (err) {
      alert(err.error || 'Failed to delete route');
      throw err;
    }
  };

  const renderForm = (item, setItem) => (
    <>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Origin</label>
        <input
          type="text"
          value={item.origin || ''}
          onChange={(e) => setItem({ ...item, origin: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter origin city"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Destination</label>
        <input
          type="text"
          value={item.destination || ''}
          onChange={(e) => setItem({ ...item, destination: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter destination city"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Distance (km)</label>
        <input
          type="number"
          step="0.1"
          value={item.distance || ''}
          onChange={(e) => setItem({ ...item, distance: parseFloat(e.target.value) })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter distance"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Duration</label>
        <input
          type="text"
          value={item.duration || ''}
          onChange={(e) => setItem({ ...item, duration: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="HH:MM:SS (e.g., 03:30:00)"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Base Price (LKR)</label>
        <input
          type="number"
          step="0.01"
          value={item.base_price || ''}
          onChange={(e) => setItem({ ...item, base_price: parseFloat(e.target.value) })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter base price"
        />
      </div>
    </>
  );

  return (
    <AdminWrapper
      title="Routes"
      data={routes}
      columns={['ID', 'Origin', 'Destination', 'Distance', 'Base_Price']}
      renderForm={renderForm}
      onSave={handleSave}
      onDelete={handleDelete}
      loading={loading}
      error={error}
    />
  );
}