/**
 * Admin - Benutzer verwalten
 */
import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { Users, Star, Shield, Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    try {
      const res = await adminAPI.users({ search });
      setUsers(res.data.data.users);
    } catch (error) {
      console.error('Fehler:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAdmin = async (user) => {
    try {
      const newRole = user.role === 'admin' ? 'user' : 'admin';
      await adminAPI.updateUserRole(user.id, newRole);
      toast.success(`Rolle geändert zu ${newRole}`);
      loadUsers();
    } catch (error) {
      toast.error('Fehler beim Ändern');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Benutzer verwalten</h1>

      {/* Suche */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
          className="w-full pl-10 pr-4 py-2 border rounded-lg"
          placeholder="Suchen..."
        />
      </div>

      {/* Liste */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4 text-sm font-medium">Benutzer</th>
              <th className="text-left p-4 text-sm font-medium hidden md:table-cell">Praxis</th>
              <th className="text-center p-4 text-sm font-medium">Sterne</th>
              <th className="text-center p-4 text-sm font-medium">Rolle</th>
              <th className="text-center p-4 text-sm font-medium">Aktionen</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-sm">{user.firstName?.[0]}{user.lastName?.[0]}</span>
                    </div>
                    <div>
                      <p className="font-medium">{user.firstName} {user.lastName}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 hidden md:table-cell">
                  <p className="text-sm">{user.practiceName}</p>
                  <p className="text-xs text-gray-500">{user.practiceLocation}</p>
                </td>
                <td className="p-4 text-center">
                  <div className="flex items-center justify-center gap-1 text-yellow-500">
                    <Star className="h-4 w-4" fill="currentColor" />
                    <span className="font-medium">{user.starsReceived}</span>
                  </div>
                </td>
                <td className="p-4 text-center">
                  <span className={`text-xs px-2 py-1 rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                    {user.role === 'admin' ? 'Admin' : 'Benutzer'}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <button
                    onClick={() => toggleAdmin(user)}
                    className="p-2 hover:bg-gray-100 rounded"
                    title={user.role === 'admin' ? 'Zum Benutzer machen' : 'Zum Admin machen'}
                  >
                    <Shield className={`h-4 w-4 ${user.role === 'admin' ? 'text-purple-500' : 'text-gray-400'}`} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
