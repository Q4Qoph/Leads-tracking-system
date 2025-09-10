//src/app/(dashboard)/sales/leads/page.tsx
'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useLeads } from '@/hooks/use-leads';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Eye, ExternalLink } from 'lucide-react';
import { LeadStatus } from '@/lib/types';

export default function LeadsPage() {
  const { leads, loading } = useLeads();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLeads = leads.filter(lead =>
    lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.userName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: LeadStatus) => {
    switch (status) {
      case 0: return 'bg-gray-100 text-gray-800'; // Commented
      case 1: return 'bg-blue-100 text-blue-800'; // Contacted
      case 2: return 'bg-purple-100 text-purple-800'; // VSL Viewed
      case 3: return 'bg-orange-100 text-orange-800'; // Form Submitted
      case 4: return 'bg-yellow-100 text-yellow-800'; // Call Scheduled
      case 5: return 'bg-indigo-100 text-indigo-800'; // Call Done
      case 6: return 'bg-green-100 text-green-800'; // Closed Won
      case 7: return 'bg-red-100 text-red-800'; // Closed Lost
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: LeadStatus) => {
    switch (status) {
      case 0: return 'Commented';
      case 1: return 'Contacted';
      case 2: return 'VSL Viewed';
      case 3: return 'Form Submitted';
      case 4: return 'Call Scheduled';
      case 5: return 'Call Done';
      case 6: return 'Closed Won';
      case 7: return 'Closed Lost';
      default: return 'Unknown';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Leads</h1>
          <p className="text-muted-foreground">
            Manage and track your sales leads
          </p>
        </div>
        <Button asChild>
          <Link href="/sales/leads/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Lead
          </Link>
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Grid View for Better Image Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredLeads.map((lead) => (
          <Card key={lead.id} className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-0">
              {/* Lead Image */}
              {lead.imageURL && (
                <div className="relative h-48 overflow-hidden rounded-t-lg">
                  <img
                    src={lead.imageURL}
                    alt={`${lead.name}'s post`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Replace with placeholder on error
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';
                    }}
                  />
                  <div className="absolute top-2 right-2">
                    <Badge variant="outline" className="bg-white/90">
                      Status: {lead.status}
                    </Badge>
                  </div>
                </div>
              )}
              
              {/* Lead Info */}
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-lg">{lead.name}</h3>
                  <p className="text-sm text-gray-600">@{lead.userName}</p>
                  {lead.handle && (
                    <p className="text-xs text-gray-500">{lead.handle}</p>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Badge className={getStatusColor(lead.status)}>
                    {getStatusLabel(lead.status)}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between pt-2">
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/sales/leads/${lead.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    {lead.postUrl && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={lead.postUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                  
                  <span className="text-xs text-gray-500">ID: {lead.id}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredLeads.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-500 mb-4">
              {searchTerm ? 'No leads found matching your search' : 'No leads found'}
            </p>
            <Button asChild>
              <Link href="/sales/leads/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Lead
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}