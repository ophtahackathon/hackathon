/**
 * Registrierungsseite mit Onboarding
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Star, Mail, Lock, User, Building, MapPin, ChevronRight, ChevronLeft, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const [generalError, setGeneralError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    practiceName: '',
    practiceLocation: '',
    bio: '',
    privacyConsent: false,
    dataProcessingConsent: false
  });

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Hilfsfunktion: Fehler für ein bestimmtes Feld filtern
  const getFieldErrors = (fieldName) => {
    return errors.filter(err => err.field === fieldName);
  };

  // Bestimmt den Schritt, zu dem bei Fehlern navigiert werden soll
  const getStepForField = (field) => {
    if (['email', 'password'].includes(field)) return 1;
    if (['firstName', 'lastName'].includes(field)) return 2;
    return 3;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setGeneralError('');

    if (formData.password !== formData.confirmPassword) {
      setErrors([{ field: 'confirmPassword', message: 'Passwörter stimmen nicht überein' }]);
      setStep(1);
      return;
    }
    
    setLoading(true);
    try {
      await register(formData);
      toast.success('Willkommen bei StarReward! 🌟');
    } catch (error) {
      const data = error.response?.data;
      if (data?.errors && Array.isArray(data.errors)) {
        setErrors(data.errors);
        // Zum ersten Schritt mit Fehlern navigieren
        const firstErrorField = data.errors[0]?.field;
        if (firstErrorField) {
          setStep(getStepForField(firstErrorField));
        }
      } else {
        setGeneralError(data?.message || 'Registrierung fehlgeschlagen');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 px-4 py-6 sm:p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-5 sm:mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full gradient-primary mb-3">
            <Star className="h-7 w-7 sm:h-8 sm:w-8 text-white" fill="currentColor" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">StarReward</h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Registrierung</p>
        </div>

        {/* Progress */}
        <div className="flex justify-center gap-2 mb-5 sm:mb-6">
          {[1, 2, 3].map(i => (
            <div 
              key={i}
              className={`h-2 w-12 sm:w-16 rounded-full transition-colors ${step >= i ? 'bg-primary-500' : 'bg-gray-200'}`}
            />
          ))}
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-8">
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

          <form onSubmit={handleSubmit}>
            {/* Schritt 1: Konto */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold mb-4">Konto erstellen</h2>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${getFieldErrors('email').length > 0 ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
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
                      type="password"
                      value={formData.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${getFieldErrors('password').length > 0 ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                      placeholder="Mindestens 8 Zeichen"
                      minLength={8}
                      required
                    />
                  </div>
                  {getFieldErrors('password').map((err, i) => (
                    <p key={i} className="mt-1 text-sm text-red-600">• {err.message}</p>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Passwort bestätigen</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => updateField('confirmPassword', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${getFieldErrors('confirmPassword').length > 0 ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                      placeholder="Passwort wiederholen"
                      required
                    />
                  </div>
                  {getFieldErrors('confirmPassword').map((err, i) => (
                    <p key={i} className="mt-1 text-sm text-red-600">• {err.message}</p>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full py-3 gradient-primary text-white font-semibold rounded-lg hover:opacity-90 flex items-center justify-center gap-2"
                >
                  Weiter <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* Schritt 2: Persönliche Daten */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold mb-4">Persönliche Daten</h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Vorname</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => updateField('firstName', e.target.value)}
                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${getFieldErrors('firstName').length > 0 ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                        placeholder="Max"
                        required
                      />
                    </div>
                    {getFieldErrors('firstName').map((err, i) => (
                      <p key={i} className="mt-1 text-sm text-red-600">• {err.message}</p>
                    ))}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nachname</label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => updateField('lastName', e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${getFieldErrors('lastName').length > 0 ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                      placeholder="Mustermann"
                      required
                    />
                    {getFieldErrors('lastName').map((err, i) => (
                      <p key={i} className="mt-1 text-sm text-red-600">• {err.message}</p>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2"
                  >
                    <ChevronLeft className="h-5 w-5" /> Zurück
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="flex-1 py-3 gradient-primary text-white font-semibold rounded-lg hover:opacity-90 flex items-center justify-center gap-2"
                  >
                    Weiter <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}

            {/* Schritt 3: Praxisdaten */}
            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold mb-4">Praxiszugehörigkeit</h2>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Praxisname</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.practiceName}
                      onChange={(e) => updateField('practiceName', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${getFieldErrors('practiceName').length > 0 ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                      placeholder="Augenarztpraxis Musterstadt"
                      required
                    />
                  </div>
                  {getFieldErrors('practiceName').map((err, i) => (
                    <p key={i} className="mt-1 text-sm text-red-600">• {err.message}</p>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Standort</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.practiceLocation}
                      onChange={(e) => updateField('practiceLocation', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 ${getFieldErrors('practiceLocation').length > 0 ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
                      placeholder="Berlin"
                      required
                    />
                  </div>
                  {getFieldErrors('practiceLocation').map((err, i) => (
                    <p key={i} className="mt-1 text-sm text-red-600">• {err.message}</p>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Über mich (optional)</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="Kurze Beschreibung..."
                    rows={3}
                  />
                </div>

                {/* DSGVO Art. 7 — Einwilligungen */}
                <div className="space-y-3 p-3 sm:p-4 bg-gray-50 rounded-xl border">
                   <h3 className="text-sm font-semibold text-gray-700">Datenschutz-Einwilligungen</h3>
                  
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.privacyConsent}
                      onChange={(e) => updateField('privacyConsent', e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-600">
                      Ich habe die{' '}
                      <Link to="/privacy" className="text-primary-600 underline" target="_blank">
                        Datenschutzerklärung
                      </Link>{' '}
                      gelesen und stimme der Verarbeitung meiner personenbezogenen Daten gemäß Art. 6 Abs. 1 lit. a DSGVO zu. *
                    </span>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.dataProcessingConsent}
                      onChange={(e) => updateField('dataProcessingConsent', e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-600">
                      Ich willige in die Verarbeitung meiner Nutzungsdaten (Sternvergabe, Feedback) zur Bereitstellung des StarReward-Dienstes ein. Diese Einwilligung kann jederzeit unter Profil → Datenschutz widerrufen werden. *
                    </span>
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2"
                  >
                    <ChevronLeft className="h-5 w-5" /> Zurück
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 gradient-primary text-white font-semibold rounded-lg hover:opacity-90 disabled:opacity-50"
                  >
                    {loading ? 'Wird erstellt...' : 'Registrieren'}
                  </button>
                </div>
              </div>
            )}
          </form>

          <p className="text-center mt-6 text-gray-600">
            Bereits registriert?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">
              Anmelden
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
