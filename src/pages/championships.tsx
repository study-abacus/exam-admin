import React, { useState } from 'react';
import { listChampionships, createChampionship, deleteChampionship } from '../api/endpoints/championships';
import type { ChampionshipCreate } from '../api/endpoints/championships';
import { format } from 'date-fns';

const ChampionshipsPage: React.FC = () => {
  const { data: championships, isLoading } = listChampionships();
  const { mutate: createMutate, isLoading: isCreating } = createChampionship();
  const { mutate: deleteMutate } = deleteChampionship();

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<ChampionshipCreate>({
    name: '',
    reg_start_dt: '',
    reg_end_dt: '',
    primary_price: 100,
    secondary_price: 50,
    active: true,
    max_exams: 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutate(formData, {
      onSuccess: () => {
        setShowForm(false);
        setFormData({
          name: '',
          reg_start_dt: '',
          reg_end_dt: '',
          primary_price: 100,
          secondary_price: 50,
          active: true,
          max_exams: 1,
        });
      },
    });
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this championship?')) {
      deleteMutate(id);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Championships</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Create Championship'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Name</label>
              <input
                type="text"
                className="w-full border rounded-lg px-3 py-2"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Max Exams</label>
              <input
                type="number"
                className="w-full border rounded-lg px-3 py-2"
                value={formData.max_exams}
                onChange={(e) => setFormData({ ...formData, max_exams: parseInt(e.target.value) })}
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Registration Start</label>
              <input
                type="datetime-local"
                className="w-full border rounded-lg px-3 py-2"
                value={formData.reg_start_dt}
                onChange={(e) => setFormData({ ...formData, reg_start_dt: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Registration End</label>
              <input
                type="datetime-local"
                className="w-full border rounded-lg px-3 py-2"
                value={formData.reg_end_dt}
                onChange={(e) => setFormData({ ...formData, reg_end_dt: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Primary Price</label>
              <input
                type="number"
                step="0.01"
                className="w-full border rounded-lg px-3 py-2"
                value={formData.primary_price}
                onChange={(e) => setFormData({ ...formData, primary_price: parseFloat(e.target.value) })}
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Secondary Price</label>
              <input
                type="number"
                step="0.01"
                className="w-full border rounded-lg px-3 py-2"
                value={formData.secondary_price}
                onChange={(e) => setFormData({ ...formData, secondary_price: parseFloat(e.target.value) })}
                required
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                className="mr-2"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              />
              <label className="font-medium">Active</label>
            </div>
          </div>
          <button
            type="submit"
            disabled={isCreating}
            className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {isCreating ? 'Creating...' : 'Create Championship'}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Registration Period</th>
                <th className="px-4 py-3 text-left">Price</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {championships?.map((championship: any) => (
                <tr key={championship.id} className="border-t">
                  <td className="px-4 py-3">{championship.id}</td>
                  <td className="px-4 py-3 font-medium">{championship.name}</td>
                  <td className="px-4 py-3 text-sm">
                    {format(new Date(championship.reg_start_dt), 'MMM dd, yyyy')} -{' '}
                    {format(new Date(championship.reg_end_dt), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-4 py-3">₹{championship.primary_price}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        championship.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {championship.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(championship.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!championships?.length && (
            <div className="text-center py-8 text-gray-500">No championships found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChampionshipsPage;
