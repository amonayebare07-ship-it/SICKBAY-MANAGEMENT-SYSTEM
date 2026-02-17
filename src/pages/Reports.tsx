import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import StatsCard from '@/components/dashboard/StatsCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, ClipboardList, Calendar, Package } from 'lucide-react';

const COLORS = ['hsl(174, 62%, 38%)', 'hsl(36, 90%, 55%)', 'hsl(210, 80%, 55%)', 'hsl(152, 60%, 42%)', 'hsl(0, 72%, 51%)'];

export default function Reports() {
  const [stats, setStats] = useState({ totalVisits: 0, totalPatients: 0, totalAppointments: 0, lowStockItems: 0 });
  const [statusData, setStatusData] = useState<any[]>([]);
  const [priorityData, setPriorityData] = useState<any[]>([]);

  useEffect(() => { loadReports(); }, []);

  async function loadReports() {
    const [visitsRes, profilesRes, apptsRes, inventoryRes] = await Promise.all([
      supabase.from('visits').select('*'),
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('appointments').select('*', { count: 'exact', head: true }),
      supabase.from('medication_inventory').select('*'),
    ]);

    const visits = visitsRes.data || [];
    const inventory = inventoryRes.data || [];

    setStats({
      totalVisits: visits.length,
      totalPatients: profilesRes.count || 0,
      totalAppointments: apptsRes.count || 0,
      lowStockItems: inventory.filter(i => i.quantity <= i.reorder_level).length,
    });

    // Status breakdown
    const statusCount: Record<string, number> = {};
    visits.forEach(v => { statusCount[v.status] = (statusCount[v.status] || 0) + 1; });
    setStatusData(Object.entries(statusCount).map(([name, value]) => ({ name: name.replace('_', ' '), value })));

    // Priority breakdown
    const priorityCount: Record<string, number> = {};
    visits.forEach(v => { const p = v.priority || 'normal'; priorityCount[p] = (priorityCount[p] || 0) + 1; });
    setPriorityData(Object.entries(priorityCount).map(([name, value]) => ({ name, value })));
  }

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 className="font-serif text-3xl font-bold mb-2">Reports & Analytics</h1>
        <p className="text-muted-foreground mb-8">Overview of sick bay operations</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard title="Total Visits" value={stats.totalVisits} icon={ClipboardList} variant="primary" />
          <StatsCard title="Registered Patients" value={stats.totalPatients} icon={Users} variant="success" />
          <StatsCard title="Total Appointments" value={stats.totalAppointments} icon={Calendar} variant="default" />
          <StatsCard title="Low Stock Items" value={stats.lowStockItems} icon={Package} variant={stats.lowStockItems > 0 ? 'destructive' : 'default'} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-serif text-lg font-bold mb-4">Visits by Status</h3>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="hsl(174, 62%, 38%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-center py-12">No data yet</p>}
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-serif text-lg font-bold mb-4">Visits by Priority</h3>
            {priorityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={priorityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {priorityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-center py-12">No data yet</p>}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
