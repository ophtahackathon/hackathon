/**
 * Admin - Belohnungen verwalten
 */
import { useState, useEffect } from 'react';
import { rewardsAPI } from '../../services/api';
import { Gift, Plus, Edit2, Trash2, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminRewards() {
  const [rewards, setRewards] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editReward, setEditReward] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', starCost: 10, isPurchasable: true });

  useEffect(() => { loadRewards(); }, []);

  const loadRewards = async () => {
    try {
      const res = await rewardsAPI.getAll();
      setRewards(res.data.data);
    } catch (error) {
      console.error('Fehler:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editReward) {
        await rewardsAPI.update(editReward.id, form);
        toast.success('Belohnung aktualisiert!');
      } else {
        await rewardsAPI.create(form);
        toast.success('Belohnung erstellt!');
      }
      setShowModal(false);
      setEditReward(null);
      setForm({ name: '', description: '', starCost: 10, isPurchasable: true });
      loadRewards();
    } catch (error) {
      toast.error('Fehler beim Speichern');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Wirklich löschen?')) return;
    try {
      await rewardsAPI.delete(id);
      toast.success('Gelöscht!');
      loadRewards();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const openEdit = (reward) => {
    setEditReward(reward);
    setForm({ name: reward.name, description: reward.description, starCost: reward.starCost, isPurchasable: reward.isPurchasable });
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Belohnungen verwalten</h1>
        <button onClick={() => { setEditReward(null); setForm({ name: '', description: '', starCost: 10, isPurchasable: true }); setShowModal(true); }} className="px-4 py-2 bg-primary-500 text-white rounded-lg flex items-center gap-2">
          <Plus className="h-5 w-5" /> Neue Belohnung
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {rewards.map((r) => (
          <div key={r.id} className="bg-white rounded-xl p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Gift className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold">{r.name}</h3>
                  <p className="text-sm text-gray-500">{r.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Star className="h-4 w-4 text-yellow-500" fill="currentColor" />
                    <span className="font-medium">{r.starCost}</span>
                    {!r.isPurchasable && <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">Nicht kaufbar</span>}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(r)} className="p-2 hover:bg-gray-100 rounded"><Edit2 className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(r.id)} className="p-2 hover:bg-red-50 text-red-500 rounded"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">{editReward ? 'Bearbeiten' : 'Neue Belohnung'}</h2>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-4 py-2 border rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Beschreibung</label>
                <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="w-full px-4 py-2 border rounded-lg" rows={3} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Sterne-Kosten</label>
                <input type="number" value={form.starCost} onChange={(e) => setForm({...form, starCost: parseInt(e.target.value)})} className="w-full px-4 py-2 border rounded-lg" min={1} required />
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isPurchasable} onChange={(e) => setForm({...form, isPurchasable: e.target.checked})} />
                <span className="text-sm">Kaufbar im Katalog</span>
              </label>
              <button type="submit" className="w-full py-3 bg-primary-500 text-white rounded-lg">{editReward ? 'Speichern' : 'Erstellen'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
