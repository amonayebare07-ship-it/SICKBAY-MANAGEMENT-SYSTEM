import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { FileText } from 'lucide-react';

export default function MyVisits() {
  const { user } = useAuth();
  const [visits, setVisits] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from('visits').select('*').eq('patient_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setVisits(data || []));
  }, [user]);

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 className="font-serif text-3xl font-bold mb-2">My Visits</h1>
        <p className="text-muted-foreground mb-8">Your complete visit history</p>

        {visits.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-xl border border-border">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No visits recorded yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {visits.map(visit => (
              <div key={visit.id} className="bg-card rounded-xl border border-border p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-foreground">{visit.chief_complaint}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {format(new Date(visit.created_at), 'MMMM dd, yyyy • HH:mm')} — {visit.location}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="outline" className={
                      visit.status === 'completed' ? 'bg-success/10 text-success border-success/30' :
                      visit.status === 'waiting' ? 'bg-warning/10 text-warning border-warning/30' :
                      'bg-info/10 text-info border-info/30'
                    }>{visit.status.replace('_', ' ')}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
