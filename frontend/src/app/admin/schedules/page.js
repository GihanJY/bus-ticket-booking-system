"use client";
import { useState, useEffect } from 'react';
import AdminWrapper from '../../../components/AdminWrapper';
import { scheduleService, routeService } from '../../../services/index';

export default function SchedulesAdmin() {
  const [schedules, setSchedules] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

const fetchData = async () => {
  try {
    setLoading(true);
    const [schedulesResponse, routesResponse] = await Promise.all([
      scheduleService.getAllSchedules(),
      routeService.getAllRoutes()
    ]);

    setSchedules(schedulesResponse.schedules || []);
    setRoutes(routesResponse.routes || []);
    setError(null);
  } catch (err) {
    setError(err.error || 'Failed to fetch data');
  } finally {
    setLoading(false);
  }
};


  const handleSave = async (schedule) => {
    try {
      if (schedule.id) {
        await scheduleService.updateSchedule(schedule.id, schedule);
      } else {
        await scheduleService.createSchedule(schedule);
      }
      await fetchData();
    } catch (err) {
      alert(err.error || 'Failed to save schedule');
      throw err;
    }
  };

  const handleDelete = async (id) => {
    try {
      await scheduleService.deleteSchedule(id);
      await fetchData();
    } catch (err) {
      alert(err.error || 'Failed to delete schedule');
      throw err;
    }
  };

  const renderForm = (item, setItem) => (
    <>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Route</label>
        <select
          value={item.route_id || ''}
          onChange={(e) => setItem({ ...item, route_id: parseInt(e.target.value) })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select a route</option>
          {routes.map(route => (
            <option key={route.id} value={route.id}>
              {route.origin} → {route.destination}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Departure Time</label>
        <input
          type="datetime-local"
          value={item.departure_time ? item.departure_time.substring(0, 16) : ''}
          onChange={(e) => setItem({ ...item, departure_time: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Arrival Time</label>
        <input
          type="datetime-local"
          value={item.arrival_time ? item.arrival_time.substring(0, 16) : ''}
          onChange={(e) => setItem({ ...item, arrival_time: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Bus Number</label>
        <input
          type="text"
          value={item.bus_number || ''}
          onChange={(e) => setItem({ ...item, bus_number: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g., NB-1234"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Total Seats</label>
        <input
          type="number"
          value={item.total_seats || ''}
          onChange={(e) => setItem({ ...item, total_seats: parseInt(e.target.value) })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter total seats"
        />
      </div>

      {item.id && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Available Seats</label>
          <input
            type="number"
            value={item.available_seats || ''}
            onChange={(e) => setItem({ ...item, available_seats: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
        <select
          value={item.status || 'active'}
          onChange={(e) => setItem({ ...item, status: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="active">Active</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>
    </>
  );

  return (
    <AdminWrapper
      title="Schedules"
      data={schedules}
      columns={['ID', 'Origin', 'Destination', 'Departure_Time', 'Bus_Number', 'Available_Seats']}
      renderForm={renderForm}
      onSave={handleSave}
      onDelete={handleDelete}
      loading={loading}
      error={error}
    />
  );
}