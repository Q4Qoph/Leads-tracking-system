//scr/app/(dashboard)/sales/page.tsx
import { Metadata } from 'next';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { FunnelChart } from '@/components/charts/funnel-chart';

export const metadata: Metadata = {
  title: 'Sales Dashboard',
  description: 'Monitor your sales performance and lead pipeline',
};

export default function SalesDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Sales Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor your leads and track sales performance
        </p>
      </div>
      
      <StatsCards />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Funnel Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <FunnelChart />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Recent activity list */}
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Recent leads and status changes will appear here
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}