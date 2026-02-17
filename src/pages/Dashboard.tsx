import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatsCard from '@/components/dashboard/StatsCard';
import { supabase } from '@/integrations/supabase/client';
import { Users, ClipboardList, Calendar, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export default function Dashboard() {
  const { role, user } = useAuth();
  const [stats, setStats] = useState({ visits: 0, waiting: 0, completed: 0, appointments: 0 });
  const [recentVisits, setRecentVisits] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    loadDashboard();
  }, [user, role]);

  async function loadDashboard() {
    const today = new Date().toISOString().split('T')[0];
    
    if (role === 'student') {
      const [visitsRes, apptRes] = await Promise.all([
        supabase.from('visits').select('*').eq('patient_id', user!.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('appointments').select('*').eq('patient_id', user!.id).eq('status', 'scheduled'),
      ]);
      setRecentVisits(visitsRes.data || []);
      setStats({
        visits: visitsRes.data?.length || 0,
        waiting: visitsRes.data?.filter(v => v.status === 'waiting').length || 0,
        completed: visitsRes.data?.filter(v => v.status === 'completed').length || 0,
        appointments: apptRes.data?.length || 0,
      });
    } else {
      const [visitsRes, waitingRes, completedRes, apptRes] = await Promise.all([
        supabase.from('visits').select('*', { count: 'exact', head: true }).gte('created_at', today),
        supabase.from('visits').select('*', { count: 'exact', head: true }).eq('status', 'waiting'),
        supabase.from('visits').select('*', { count: 'exact', head: true }).eq('status', 'completed').gte('created_at', today),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('status', 'scheduled').gte('appointment_date', today),
      ]);
      const recentRes = await supabase.from('visits').select('*').order('created_at', { ascending: false }).limit(10);
      setRecentVisits(recentRes.data || []);
      setStats({
        visits: visitsRes.count || 0,
        waiting: waitingRes.count || 0,
        completed: completedRes.count || 0,
        appointments: apptRes.count || 0,
      });
    }
  }

  const priorityBadge = (p: string) => {
    const cls = p === 'emergency' ? 'priority-emergency' : p === 'high' ? 'priority-high' : p === 'normal' ? 'priority-normal' : 'priority-low';
    return <Badge variant="outline" className={cls}>{p}</Badge>;
  };

  const statusBadge = (s: string) => {
    const colors: Record<string, string> = {
      waiting: 'bg-warning/10 text-warning border-warning/30',
      in_consultation: 'bg-info/10 text-info border-info/30',
      completed: 'bg-success/10 text-success border-success/30',
      referred: 'bg-destructive/10 text-destructive border-destructive/30',
    };
    return <Badge variant="outline" className={colors[s] || ''}>{s.replace('_', ' ')}</Badge>;
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 className="font-serif text-3xl font-bold text-foreground mb-2">
          {role === 'student' ? 'My Health Dashboard' : 'Sick Bay Dashboard'}
        </h1>
        <p className="text-muted-foreground mb-8">
          {role === 'student' ? 'Track your health visits and appointments' : "Today's overview of sick bay operations"}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard title={role === 'student' ? 'Total Visits' : "Today's Visits"} value={stats.visits} icon={ClipboardList} variant="primary" />
          <StatsCard title="Waiting" value={stats.waiting} icon={Clock} variant="warning" />
          <StatsCard title="Completed" value={stats.completed} icon={CheckCircle} variant="success" />
          <StatsCard title="Appointments" value={stats.appointments} icon={Calendar} variant="default" />
        </div>

        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="font-serif text-xl font-bold mb-4">Recent Visits</h2>
          {recentVisits.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No visits recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Complaint</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Priority</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {recentVisits.map(visit => (
                    <tr key={visit.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="py-3 px-4">{format(new Date(visit.created_at), 'MMM dd, yyyy HH:mm')}</td>
                      <td className="py-3 px-4 max-w-[200px] truncate">{visit.chief_complaint}</td>
                      <td className="py-3 px-4">{priorityBadge(visit.priority || 'normal')}</td>
                      <td className="py-3 px-4">{statusBadge(visit.status)}</td>
                      <td className="py-3 px-4 text-muted-foreground">{visit.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
