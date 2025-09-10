'use client';

import { useLeads } from '@/hooks/use-leads';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { FunnelChart } from '@/components/charts/funnel-chart';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { PostType } from '@/lib/types';

export default function AdminAnalyticsPage() {
  const { leads } = useLeads();

  const postTypeData = Object.values(PostType).map(type => ({
    name: getPostTypeName(type),
    value: leads.filter(lead => lead.postType === type).length,
  }));

  const conversionData = [
    { stage: 'Commented', leads: leads.length },
    { stage: 'Contacted', leads: leads.filter(l => l.status !== 'Commented').length },
    { stage: 'Qualified', leads: leads.filter(l => l.isQualified).length },
    { stage: 'Closed Won', leads: leads.filter(l => l.status === 'Closed Won').length },
  ];

  function getPostTypeName(type: PostType): string {
    const names = {
      [PostType.InstagramPost]: 'Instagram Post',
      [PostType.InstagramStory]: 'Instagram Story',
      [PostType.FacebookPost]: 'Facebook Post',
      [PostType.TwitterPost]: 'Twitter Post',
      [PostType.LinkedInPost]: 'LinkedIn Post',
      [PostType.TikTokVideo]: 'TikTok Video',
      [PostType.YouTubeVideo]: 'YouTube Video',
    };
    return names[type] || 'Unknown';
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">
          Comprehensive system analytics and insights
        </p>
      </div>

      <StatsCards />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Lead Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={postTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {postTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Conversion Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={conversionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="stage" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="leads" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Pipeline Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <FunnelChart />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}