/**
 * Login-Seite
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Star, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const [generalError, setGeneralError] = useState('');

  // Hilfsfunktion: Fehler für ein bestimmtes Feld filtern
  const getFieldErrors = (fieldName) => {
    return errors.filter(err => err.field === fieldName);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setGeneralError('');
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Willkommen zurück! 🌟');
    } catch (error) {
      const data = error.response?.data;
      if (data?.errors && Array.isArray(data.errors)) {
        setErrors(data.errors);
      } else {
        setGeneralError(data?.message || 'Login fehlgeschlagen');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 px-4 py-8 sm:p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full gradient-primary mb-3">
            <Star className="h-7 w-7 sm:h-8 sm:w-8 text-white" fill="currentColor" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">StarReward</h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Mitarbeiter-Belohnungssystem</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-8">
          <h2 className="text-lg sm:text-xl font-semibold text-center mb-5 sm:mb-6">Anmelden</h2>
          
          {/* Fehlermeldungen */}
          {(generalError || errors.length > 0) && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                <span className="text-sm font-semibold text-red-700">
                  {generalError || 'Validierungsfehler'}
                </span>
              </div>
              {errors.length > 0 && (
                <ul className="mt-2 ml-7 space-y-1">
                  {errors.map((err, idx) => (
                    <li key={idx} className="text-sm text-red-600">
                      • {err.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${getFieldErrors('email').length > 0 ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                  placeholder="ihre@email.de"
                  required
                />
              </div>
              {getFieldErrors('email').map((err, i) => (
                <p key={i} className="mt-1 text-sm text-red-600">• {err.message}</p>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Passwort</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${getFieldErrors('password').length > 0 ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {getFieldErrors('password').map((err, i) => (
                <p key={i} className="mt-1 text-sm text-red-600">• {err.message}</p>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 gradient-primary text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 text-base"
            >
              {loading ? 'Wird angemeldet...' : 'Anmelden'}
            </button>
          </form>

          <p className="text-center mt-6 text-gray-600">
            Noch kein Konto?{' '}
            <Link to="/register" className="text-primary-600 font-medium hover:underline">
              Registrieren
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
