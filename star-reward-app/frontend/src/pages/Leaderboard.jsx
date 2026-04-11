/**
 * Rangliste
 */
import { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';
import { Trophy, Star, Medal } from 'lucide-react';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [type, setType] = useState('received');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, [type]);

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await usersAPI.leaderboard({ type, limit: 20 });
      setLeaderboard(res.data.data);
    } catch (error) {
      console.error('Fehler:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <Trophy className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return <span className="w-6 h-6 flex items-center justify-center text-gray-500 font-bold">{rank}</span>;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b">
          <div className="flex items-center gap-3 mb-3 md:mb-4">
            <Trophy className="h-6 w-6 md:h-8 md:w-8 text-yellow-500" />
            <h1 className="text-lg md:text-xl font-bold">Rangliste</h1>
          </div>
          
          {/* Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setType('received')}
              className={`flex-1 sm:flex-none px-3 md:px-4 py-2.5 rounded-xl text-xs md:text-sm font-medium
                ${type === 'received' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              Meiste erhalten
            </button>
            <button
              onClick={() => setType('given')}
              className={`flex-1 sm:flex-none px-3 md:px-4 py-2.5 rounded-xl text-xs md:text-sm font-medium
                ${type === 'given' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              Meiste vergeben
            </button>
          </div>
        </div>

        {/* Liste */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
          </div>
        ) : (
          <div className="divide-y">
            {leaderboard.map((user) => (
              <div key={user.id} className={`p-3 md:p-4 flex items-center gap-3 md:gap-4 ${user.rank <= 3 ? 'bg-yellow-50' : ''}`}>
                <div className="w-6 md:w-8 flex-shrink-0">{getRankIcon(user.rank)}</div>
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt="" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <span className="text-primary-600 font-semibold">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{user.firstName} {user.lastName}</p>
                  <p className="text-xs text-gray-500 truncate">{user.practiceName}</p>
                </div>
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star className="h-5 w-5" fill="currentColor" />
                  <span className="font-bold">{user.totalStars}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
