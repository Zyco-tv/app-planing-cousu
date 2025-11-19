import { useEffect, useState } from 'react';
import { Users, Calendar, Clock, Briefcase } from 'lucide-react';
import { shiftsService } from '../services/shifts.service';
import { timetrackService } from '../services/timetrack.service';
import { leavesService } from '../services/leaves.service';
import { useAuthStore } from '../store/authStore';
import { format, addDays, startOfToday } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    upcomingShifts: 0,
    hoursThisWeek: 0,
    pendingLeaves: 0,
    isClockedIn: false,
  });
  const [upcomingShifts, setUpcomingShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const today = startOfToday();
      const nextWeek = addDays(today, 7);

      // Get upcoming shifts
      const shifts = await shiftsService.getMyShifts({
        startDate: today.toISOString(),
        endDate: nextWeek.toISOString(),
      });
      setUpcomingShifts(shifts.slice(0, 5));

      // Get clock status
      const status = await timetrackService.getCurrentStatus();

      // Get this week's hours
      const entries = await timetrackService.getMyEntries({
        startDate: addDays(today, -7).toISOString(),
        endDate: today.toISOString(),
      });
      const totalHours = entries.reduce((sum, entry) => sum + (entry.totalHours || 0), 0);

      // Get pending leaves
      const leaves = await leavesService.getMyLeaves();
      const pending = leaves.filter((l) => l.status === 'PENDING').length;

      setStats({
        upcomingShifts: shifts.length,
        hoursThisWeek: totalHours,
        pendingLeaves: pending,
        isClockedIn: status.isClockedIn,
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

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
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Vue d'ensemble de votre activité</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Calendar}
          label="Shifts à venir"
          value={stats.upcomingShifts}
          color="bg-primary-500"
        />
        <StatCard
          icon={Clock}
          label="Heures cette semaine"
          value={`${stats.hoursThisWeek.toFixed(1)}h`}
          color="bg-green-500"
        />
        <StatCard
          icon={Briefcase}
          label="Congés en attente"
          value={stats.pendingLeaves}
          color="bg-yellow-500"
        />
        <StatCard
          icon={Users}
          label="Statut"
          value={stats.isClockedIn ? 'Pointé' : 'Non pointé'}
          color={stats.isClockedIn ? 'bg-green-500' : 'bg-gray-400'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Prochains shifts</h3>
          {upcomingShifts.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Aucun shift à venir</p>
          ) : (
            <div className="space-y-3">
              {upcomingShifts.map((shift) => (
                <div
                  key={shift.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{shift.position}</p>
                    <p className="text-sm text-gray-600">{shift.site?.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {format(new Date(shift.startTime), 'dd MMM', { locale: fr })}
                    </p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(shift.startTime), 'HH:mm')} -{' '}
                      {format(new Date(shift.endTime), 'HH:mm')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Activité récente</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">Shift ajouté</p>
                <p className="text-xs text-gray-500">Il y a 2 heures</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">Congé approuvé</p>
                <p className="text-xs text-gray-500">Il y a 5 heures</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">Nouveau message</p>
                <p className="text-xs text-gray-500">Hier à 18:30</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
