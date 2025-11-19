import { useEffect, useState } from 'react';
import { Clock, LogIn as LogInIcon, LogOut as LogOutIcon } from 'lucide-react';
import { timetrackService } from '../services/timetrack.service';
import { TimeEntry } from '../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function TimeTracking() {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null);
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const status = await timetrackService.getCurrentStatus();
      setIsClockedIn(status.isClockedIn);
      setActiveEntry(status.activeEntry);

      const entriesData = await timetrackService.getMyEntries();
      setEntries(entriesData);
    } catch (error) {
      console.error('Error loading time tracking data:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    try {
      // Get user location if available
      let location = {};
      if (navigator.geolocation) {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });
        location = {
          locationLat: position.coords.latitude,
          locationLng: position.coords.longitude,
        };
      }

      await timetrackService.clockIn(location);
      toast.success('Pointage entrée enregistré !');
      loadData();
    } catch (error: any) {
      console.error('Error clocking in:', error);
      toast.error(error.response?.data?.message || 'Erreur lors du pointage');
    }
  };

  const handleClockOut = async () => {
    try {
      await timetrackService.clockOut();
      toast.success('Pointage sortie enregistré !');
      loadData();
    } catch (error: any) {
      console.error('Error clocking out:', error);
      toast.error(error.response?.data?.message || 'Erreur lors du pointage');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Pointage</h1>
        <p className="text-gray-600">Enregistrez vos heures de travail</p>
      </div>

      <div className="card">
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-100 rounded-full mb-4">
            <Clock className="w-10 h-10 text-primary-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {isClockedIn ? 'Vous êtes pointé' : 'Vous n\'êtes pas pointé'}
          </h2>

          {activeEntry && (
            <p className="text-gray-600 mb-6">
              Depuis {format(new Date(activeEntry.clockIn), 'HH:mm', { locale: fr })}
            </p>
          )}

          <div className="flex justify-center gap-4">
            {!isClockedIn ? (
              <button
                onClick={handleClockIn}
                className="btn-primary flex items-center gap-2 text-lg px-8 py-4"
              >
                <LogInIcon className="w-6 h-6" />
                Pointer l'entrée
              </button>
            ) : (
              <button
                onClick={handleClockOut}
                className="btn-danger flex items-center gap-2 text-lg px-8 py-4"
              >
                <LogOutIcon className="w-6 h-6" />
                Pointer la sortie
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Historique des pointages</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Entrée
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sortie
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Durée
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Site
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {entries.slice(0, 10).map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {format(new Date(entry.clockIn), 'dd MMM yyyy', { locale: fr })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {format(new Date(entry.clockIn), 'HH:mm', { locale: fr })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {entry.clockOut
                      ? format(new Date(entry.clockOut), 'HH:mm', { locale: fr })
                      : 'En cours...'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {entry.totalHours ? `${entry.totalHours.toFixed(2)}h` : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {entry.site?.name || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
