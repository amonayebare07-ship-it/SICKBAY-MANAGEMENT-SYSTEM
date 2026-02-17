import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Users } from 'lucide-react';

export default function ManageUsers() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [roles, setRoles] = useState<Record<string, string>>({});

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    const { data: profs } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setProfiles(profs || []);
    const { data: roleData } = await supabase.from('user_roles').select('*');
    const map: Record<string, string> = {};
    roleData?.forEach(r => { map[r.user_id] = r.role; });
    setRoles(map);
  }

  const roleColor: Record<string, string> = {
    admin: 'bg-destructive/10 text-destructive border-destructive/30',
    staff: 'bg-info/10 text-info border-info/30',
    student: 'bg-primary/10 text-primary border-primary/30',
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 className="font-serif text-3xl font-bold mb-2">Manage Users</h1>
        <p className="text-muted-foreground mb-8">{profiles.length} registered users</p>

        {profiles.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-xl border border-border">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No users registered yet.</p>
          </div>
        ) : (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Student ID</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Role</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Joined</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map(p => (
                  <tr key={p.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4 font-medium">{p.full_name || '—'}</td>
                    <td className="py-3 px-4">{p.email}</td>
                    <td className="py-3 px-4">{p.student_id || '—'}</td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className={roleColor[roles[p.user_id] || 'student'] || ''}>
                        {roles[p.user_id] || 'student'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{format(new Date(p.created_at), 'MMM dd, yyyy')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
