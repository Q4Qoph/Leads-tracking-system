'use client';

import { useState } from 'react';
import { SalesLead, PostType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DragDropUpload } from './drag-drop-upload';
import { toast } from '@/hooks/use-toast';

interface LeadEditFormProps {
  lead: SalesLead;
  onSave: (updates: Partial<SalesLead>) => Promise<void>;
  onCancel: () => void;
}

export function LeadEditForm({ lead, onSave, onCancel }: LeadEditFormProps) {
  const [formData, setFormData] = useState({
    name: lead.name,
    postUrl: lead.postUrl,
    userName: lead.userName,
    handle: lead.handle,
    imageURL: lead.imageURL || '',
    postType: lead.postType,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.imageURL) {
      toast({
        title: "Image required",
        description: "Please upload an image for the post.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      await onSave(formData);
    } catch (error) {
      // Error handling is done in parent component
    } finally {
      setSaving(false);
    }
  };

  const postTypeOptions = [
    { value: PostType.InstagramPost, label: 'Instagram Post' },
    { value: PostType.InstagramStory, label: 'Instagram Story' },
    { value: PostType.FacebookPost, label: 'Facebook Post' },
    { value: PostType.TwitterPost, label: 'Twitter Post' },
    { value: PostType.LinkedInPost, label: 'LinkedIn Post' },
    { value: PostType.TikTokVideo, label: 'TikTok Video' },
    { value: PostType.YouTubeVideo, label: 'YouTube Video' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Lead Name *</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Username *</label>
          <Input
            value={formData.userName}
            onChange={(e) => setFormData(prev => ({ ...prev, userName: e.target.value }))}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Handle *</label>
          <Input
            value={formData.handle}
            onChange={(e) => setFormData(prev => ({ ...prev, handle: e.target.value }))}
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Post Type *</label>
          <Select 
            value={formData.postType.toString()} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, postType: parseInt(value) as PostType }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {postTypeOptions.map(option => (
                <SelectItem key={option.value} value={option.value.toString()}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-1">Post URL *</label>
        <Input
          type="url"
          value={formData.postUrl}
          onChange={(e) => setFormData(prev => ({ ...prev, postUrl: e.target.value }))}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Post Image *</label>
        <DragDropUpload
          currentImage={formData.imageURL}
          onImageUploaded={(imageUrl) => setFormData(prev => ({ ...prev, imageURL: imageUrl }))}
        />
      </div>
      
      <div className="flex gap-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={saving || !formData.imageURL}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
}