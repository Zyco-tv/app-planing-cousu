import { useEffect, useState } from 'react';
import { Plus, Clock } from 'lucide-react';
import { shiftsService } from '../services/shifts.service';
import { Shift, Role } from '../types';
import { useAuthStore } from '../store/authStore';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function Planning() {
  const { user } = useAuthStore();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [loading, setLoading] = useState(true);
  const canManage = user?.role === Role.ADMIN || user?.role === Role.MANAGER;

  useEffect(() => {
    loadShifts();
  }, [currentWeek]);

  const loadShifts = async () => {
    try {
      const startDate = currentWeek.toISOString();
      const endDate = addDays(currentWeek, 7).toISOString();

      const data = canManage
        ? await shiftsService.getAll({ startDate, endDate })
        : await shiftsService.getMyShifts({ startDate, endDate });

      setShifts(data);
    } catch (error) {
      console.error('Error loading shifts:', error);
      toast.error('Erreur lors du chargement du planning');
    } finally {
      setLoading(false);
    }
  };

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(currentWeek, i));

  const getShiftsForDay = (date: Date) => {
    return shifts.filter((shift) => isSameDay(new Date(shift.startTime), date));
  };

  const previousWeek = () => {
    setCurrentWeek(addDays(currentWeek, -7));
  };

  const nextWeek = () => {
    setCurrentWeek(addDays(currentWeek, 7));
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Planning</h1>
          <p className="text-gray-600">Gérez vos shifts</p>
        </div>
        {canManage && (
          <button className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Nouveau shift
          </button>
        )}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <button onClick={previousWeek} className="btn-secondary">
            ← Semaine précédente
          </button>
          <h3 className="text-lg font-semibold">
            {format(currentWeek, "'Semaine du' dd MMMM yyyy", { locale: fr })}
          </h3>
          <button onClick={nextWeek} className="btn-secondary">
            Semaine suivante →
          </button>
        </div>

        <div className="grid grid-cols-7 gap-4">
          {weekDays.map((day) => {
            const dayShifts = getShiftsForDay(day);
            const isToday = isSameDay(day, new Date());

            return (
              <div
                key={day.toISOString()}
                className={`border rounded-lg p-4 min-h-[200px] ${
                  isToday ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                }`}
              >
                <div className="text-center mb-3">
                  <p className="text-sm font-medium text-gray-600">
                    {format(day, 'EEE', { locale: fr })}
                  </p>
                  <p className={`text-2xl font-bold ${isToday ? 'text-primary-600' : 'text-gray-900'}`}>
                    {format(day, 'dd')}
                  </p>
                </div>

                <div className="space-y-2">
                  {dayShifts.map((shift) => (
                    <div
                      key={shift.id}
                      className={`p-2 rounded text-xs ${
                        shift.isOpen
                          ? 'bg-yellow-100 border border-yellow-300'
                          : 'bg-blue-100 border border-blue-300'
                      }`}
                    >
                      <div className="font-medium text-gray-900 truncate">{shift.position}</div>
                      <div className="flex items-center gap-1 text-gray-600 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {format(new Date(shift.startTime), 'HH:mm')} -{' '}
                          {format(new Date(shift.endTime), 'HH:mm')}
                        </span>
                      </div>
                      {shift.employee && (
                        <div className="text-gray-700 mt-1 truncate">
                          {shift.employee.firstName} {shift.employee.lastName}
                        </div>
                      )}
                      {shift.isOpen && (
                        <div className="text-yellow-700 font-medium mt-1">Shift ouvert</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
