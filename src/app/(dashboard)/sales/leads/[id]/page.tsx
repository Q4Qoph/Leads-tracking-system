//src/app/(dashboard)/sales/leads/[id]/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { SalesLead, LeadStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { ArrowLeft, Edit, Save, X, ExternalLink } from 'lucide-react';
import { useLeads } from '@/hooks/use-leads';

export default function LeadDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { getLead, updateLead } = useLeads();
  const [lead, setLead] = useState<SalesLead | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<SalesLead>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLead();
  }, [params.id]);

  const fetchLead = async () => {
    try {
      const data = await getLead(Number(params.id));
      if (data) {
        setLead(data);
        setEditForm(data);
      }
    } catch (error) {
      console.error('Failed to fetch lead:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!lead) return;

    // Validate required imageURL
    if (!editForm.imageURL?.trim()) {
      toast({
        title: "Image URL Required",
        description: "Please provide an image URL for the post.",
        variant: "destructive",
      });
      return;
    }

    try {
      const updatedLead = await updateLead(lead.id, editForm);
      if (updatedLead) {
        setLead(updatedLead);
        setIsEditing(false);
        toast({
          title: "Lead updated",
          description: "Lead information has been updated successfully.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update lead. Please try again.",
        variant: "destructive",
      });
    }
  };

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

  if (!lead) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Lead not found</p>
        <Button onClick={() => router.push('/sales/leads')} className="mt-4">
          Back to Leads
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{lead.name}</h1>
          <p className="text-muted-foreground">Lead Details</p>
        </div>
        <div className="flex space-x-2">
          {isEditing ? (
            <>
              <Button onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Save
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Post Image */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Post Image</CardTitle>
          </CardHeader>
          <CardContent>
            {lead.imageURL && (
              <div className="space-y-4">
                <div className="relative max-w-md">
                  <img
                    src={lead.imageURL}
                    alt="Lead post"
                    className="w-full h-64 object-cover rounded-lg border"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
                {lead.postUrl && (
                  <div className="flex items-center space-x-2">
                    <a
                      href={lead.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm flex items-center"
                    >
                      <ExternalLink className="h-4 w-4 mr-1" />
                      View Original Post
                    </a>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lead Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              {isEditing ? (
                <Input
                  value={editForm.name || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                />
              ) : (
                <p className="text-sm text-gray-600">{lead.name}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Username</label>
              {isEditing ? (
                <Input
                  value={editForm.userName || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, userName: e.target.value }))}
                />
              ) : (
                <p className="text-sm text-gray-600">@{lead.userName}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Handle</label>
              {isEditing ? (
                <Input
                  value={editForm.handle || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, handle: e.target.value }))}
                />
              ) : (
                <p className="text-sm text-gray-600">{lead.handle || 'Not provided'}</p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Post URL</label>
              {isEditing ? (
                <Input
                  value={editForm.postUrl || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, postUrl: e.target.value }))}
                />
              ) : (
                lead.postUrl ? (
                  <a 
                    href={lead.postUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline break-all"
                  >
                    {lead.postUrl}
                  </a>
                ) : (
                  <p className="text-sm text-gray-600">Not provided</p>
                )
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Image URL 
                <span className="text-red-500 ml-1">*</span>
              </label>
              {isEditing ? (
                <Input
                  type="url"
                  value={editForm.imageURL || ''}
                  onChange={(e) => setEditForm(prev => ({ ...prev, imageURL: e.target.value }))}
                  required
                  className={!editForm.imageURL ? 'border-red-300 focus:border-red-500' : ''}
                />
              ) : (
                <a 
                  href={lead.imageURL} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline break-all"
                >
                  {lead.imageURL}
                </a>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Lead ID</label>
              <p className="text-sm text-gray-600">{lead.id}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Current Status</label>
              {isEditing ? (
                <Select 
                  value={editForm.status?.toString() || lead.status.toString()} 
                  onValueChange={(value) => setEditForm(prev => ({ ...prev, status: parseInt(value) as LeadStatus }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 8 }, (_, i) => (
                      <SelectItem key={i} value={i.toString()}>
                        {i} - {getStatusLabel(i as LeadStatus)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Badge className={getStatusColor(lead.status)}>
                  {getStatusLabel(lead.status)}
                </Badge>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Status Code</label>
              <p className="text-sm text-gray-600">{lead.status}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}