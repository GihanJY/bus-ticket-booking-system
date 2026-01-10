"use client";
import { useState } from 'react';
import { Plus, Search, Save, Trash2, X, Loader2, ChevronRight } from 'lucide-react';

export default function AdminWrapper({ 
  title, 
  data = [], 
  columns, 
  renderForm, 
  onSave, 
  onDelete,
  loading = false,
  error = null
}) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredData = data.filter(item => 
    Object.values(item).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(selectedItem);
      setSelectedItem(null);
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) return;
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    setSaving(true);
    try {
      await onDelete(id);
      setSelectedItem(null);
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* TOP HEADER */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Management</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search records..." 
              className="pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setSelectedItem({})} 
            className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-600 transition-all active:scale-95 flex items-center gap-2"
            disabled={saving}
          >
            <Plus className="h-4 w-4" /> Create New
          </button>
        </div>
      </header>

      {/* SPLIT PANE CRUD */}
      <div className="flex-1 flex overflow-hidden">
        {/* LIST VIEW (50%) */}
        <section className="w-1/2 overflow-y-auto border-r border-slate-200 bg-white">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-600">
              <p className="font-semibold">Error loading data</p>
              <p className="text-sm text-slate-600 mt-2">{error}</p>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <p>No data found</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                <tr>
                  {columns.map(col => (
                    <th key={col} className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-slate-400">
                      {col}
                    </th>
                  ))}
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-slate-400 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredData.map((item) => (
                  <tr 
                    key={item.id} 
                    onClick={() => setSelectedItem(item)}
                    className={`group cursor-pointer transition-colors ${
                      selectedItem?.id === item.id ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    {columns.map(col => (
                      <td key={col} className="px-6 py-4 text-sm text-slate-700">
                        {item[col.toLowerCase()]}
                      </td>
                    ))}
                    <td className="px-6 py-4 text-right">
                      <ChevronRight className={`h-5 w-5 inline transition-transform ${
                        selectedItem?.id === item.id ? 'translate-x-1 text-blue-600' : 'text-slate-300'
                      }`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* EDIT/CREATE VIEW (50%) */}
        <section className="w-1/2 bg-slate-50 p-8 overflow-y-auto">
          {selectedItem ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-lg">
                  {selectedItem.id ? `Edit ${title}` : `New ${title}`}
                </h3>
                <button 
                  onClick={() => setSelectedItem(null)} 
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  disabled={saving}
                >
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>

              <div className="p-8 flex-1 space-y-6">
                {renderForm(selectedItem, setSelectedItem)}
              </div>

              <div className="p-6 bg-slate-50 rounded-b-2xl border-t border-slate-100 flex justify-between items-center">
                {selectedItem.id ? (
                  <button 
                    onClick={() => handleDelete(selectedItem.id)}
                    className="flex items-center gap-2 text-red-600 font-bold text-sm hover:underline"
                    disabled={saving}
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    Delete Record
                  </button>
                ) : <div />}
                
                <button 
                  onClick={handleSave}
                  className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
              <div className="bg-slate-100 p-4 rounded-full mb-4">
                <Plus className="h-8 w-8" />
              </div>
              <p className="font-medium text-slate-500">Select a record to view details</p>
              <p className="text-xs">Or click "Create New" to add an entry</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}