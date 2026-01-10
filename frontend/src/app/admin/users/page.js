"use client";
import { useState, useEffect } from 'react';
import AdminWrapper from '../../../components/AdminWrapper';
import { api } from '../../../services/index';

export default function UsersAdmin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

const fetchUsers = async () => {
  try {
    setLoading(true);
    const response = await api.get('/users');
    console.log("Users response:", response.data);

    setUsers(response.data.users || []);
    setError(null);
  } catch (err) {
    setError(err.error || 'Failed to fetch users');
  } finally {
    setLoading(false);
  }
};

  const handleSave = async (user) => {
    try {
      if (user.id) {
        await api.put(`/users/${user.id}`, user);
      } else {
        // Create user - would need register endpoint
        await api.post('/auth/register', user);
      }
      await fetchUsers();
    } catch (err) {
      alert(err.error || 'Failed to save user');
      throw err;
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      await fetchUsers();
    } catch (err) {
      alert(err.error || 'Failed to delete user');
      throw err;
    }
  };

  const renderForm = (item, setItem) => (
    <>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
        <input
          type="email"
          value={item.email || ''}
          onChange={(e) => setItem({ ...item, email: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="user@example.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
        <input
          type="text"
          value={item.first_name || ''}
          onChange={(e) => setItem({ ...item, first_name: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="John"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
        <input
          type="text"
          value={item.last_name || ''}
          onChange={(e) => setItem({ ...item, last_name: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Doe"
        />
      </div>

      {!item.id && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <input
            type="password"
            value={item.password || ''}
            onChange={(e) => setItem({ ...item, password: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter password"
          />
        </div>
      )}

      {item.id && (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Created At</label>
          <input
            type="text"
            value={item.created_at ? new Date(item.created_at).toLocaleString() : ''}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
            disabled
          />
        </div>
      )}
    </>
  );

  return (
    <AdminWrapper
      title="Users"
      data={users}
      columns={['ID', 'Email', 'First_Name', 'Last_Name', 'Created_At']}
      renderForm={renderForm}
      onSave={handleSave}
      onDelete={handleDelete}
      loading={loading}
      error={error}
    />
  );
}