'use client';

import { useLeads } from '@/hooks/use-leads';
import { Card, CardContent } from '@/components/ui/card';
import { LeadStatus } from '@/lib/types';
import { Target, Users, Calendar, TrendingUp } from 'lucide-react';

export function StatsCards() {
  const { leads } = useLeads();

  const stats = [
    {
      name: 'Total Leads',
      value: leads.length,
      icon: Target,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Qualified Leads',
      value: leads.filter(lead => lead.isQualified).length,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Calls Scheduled',
      value: leads.filter(lead => lead.status === LeadStatus.CallScheduled).length,
      icon: Calendar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      name: 'Closed Won',
      value: leads.filter(lead => lead.status === LeadStatus.ClosedWon).length,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.name}>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className={`flex-shrink-0 ${stat.bgColor} p-3 rounded-lg`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500 truncate">{stat.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}