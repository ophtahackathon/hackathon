/**
 * Belohnungs-Katalog
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { rewardsAPI } from '../services/api';
import { Gift, Star, Check, Clock, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Rewards() {
  const { user, checkAuth } = useAuth();
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('catalog');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [rewardsRes, redemptionsRes] = await Promise.all([
        rewardsAPI.getAll(),
        rewardsAPI.myRedemptions()
      ]);
      setRewards(rewardsRes.data.data);
      setRedemptions(redemptionsRes.data.data);
    } catch (error) {
      console.error('Fehler:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async (reward) => {
    if (user.starsReceived < reward.starCost) {
      return toast.error('Nicht genügend Sterne');
    }

    try {
      await rewardsAPI.redeem(reward.id);
      toast.success(`🎁 ${reward.name} eingelöst!`);
      checkAuth();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Fehler beim Einlösen');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div></div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm mb-4 md:mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
              <Gift className="h-5 w-5 md:h-6 md:w-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold">Belohnungen</h1>
              <p className="text-xs md:text-sm text-gray-500">Tauschen Sie Ihre Sterne ein</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl md:text-2xl font-bold text-primary-600">{user?.starsReceived || 0}</p>
            <p className="text-xs text-gray-500">Verfügbar</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 md:mb-6">
        <button
          onClick={() => setTab('catalog')}
          className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl font-medium text-sm ${tab === 'catalog' ? 'bg-primary-500 text-white' : 'bg-white text-gray-600'}`}
        >
          Katalog
        </button>
        <button
          onClick={() => setTab('history')}
          className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl font-medium text-sm ${tab === 'history' ? 'bg-primary-500 text-white' : 'bg-white text-gray-600'}`}
        >
          Einlösungen ({redemptions.length})
        </button>
      </div>

      {tab === 'catalog' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          {rewards.filter(r => r.isPurchasable).map((reward) => (
            <div key={reward.id} className="bg-white rounded-xl p-4 md:p-5 shadow-sm card-hover">
              <div className="flex items-start gap-3 md:gap-4">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center flex-shrink-0">
                  <Gift className="h-6 w-6 md:h-8 md:w-8 text-purple-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-base md:text-lg">{reward.name}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{reward.description}</p>
                  <div className="flex items-center justify-between mt-3 md:mt-4">
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star className="h-4 w-4 md:h-5 md:w-5" fill="currentColor" />
                      <span className="font-bold">{reward.starCost}</span>
                    </div>
                    <button
                      onClick={() => handleRedeem(reward)}
                      disabled={user?.starsReceived < reward.starCost}
                      className={`px-3 md:px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5
                        ${user?.starsReceived >= reward.starCost 
                          ? 'bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700' 
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Einlösen
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {redemptions.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Noch keine Einlösungen.</p>
          ) : (
            redemptions.map((r) => (
              <div key={r.id} className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center
                  ${r.status === 'delivered' ? 'bg-green-100' : r.status === 'approved' ? 'bg-blue-100' : 'bg-yellow-100'}`}>
                  {r.status === 'delivered' ? <Check className="h-5 w-5 text-green-600" /> : <Clock className="h-5 w-5 text-yellow-600" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{r.reward.name}</p>
                  <p className="text-xs text-gray-500">{new Date(r.redeemedAt).toLocaleDateString('de-DE')}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full
                    ${r.status === 'delivered' ? 'bg-green-100 text-green-700' : 
                      r.status === 'approved' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {r.status === 'delivered' ? 'Geliefert' : r.status === 'approved' ? 'Genehmigt' : 'In Bearbeitung'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
