'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PostType, LeadStatus } from '@/lib/types';
import { useLeads } from '@/hooks/use-leads';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { Upload, Image as ImageIcon, X, Link as LinkIcon } from 'lucide-react';

export function LeadForm() {
  const [formData, setFormData] = useState({
    name: '',
    postUrl: '',
    userName: '',
    handle: '',
    imageURL: '',
    postType: PostType.InstagramPost,
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string>('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const { createLead } = useLeads();
  const router = useRouter();

  const handleImageUpload = async (file: File) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file (JPG, PNG, GIF, etc.)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      const formDataUpload = new FormData();
      formDataUpload.append('imageFiles', file);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SalesLead/images`, {
        method: 'POST',
        body: formDataUpload,
      });

      if (response.ok) {
        const imageUrls: string[] = await response.json();
        if (imageUrls.length > 0) {
          const imageUrl = imageUrls[0];
          setUploadedImage(imageUrl);
          setFormData(prev => ({ ...prev, imageURL: imageUrl }));
          toast({
            title: "Image uploaded successfully",
            description: "Your post image has been uploaded and is ready to use.",
          });
        }
      } else {
        const errorText = await response.text();
        throw new Error(errorText || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleUrlInput = (url: string) => {
    setFormData(prev => ({ ...prev, imageURL: url }));
    setUploadedImage(url);
    if (url) {
      // Test if the URL loads properly
      const img = new Image();
      img.onload = () => {
        toast({
          title: "Image URL verified",
          description: "The image URL is valid and ready to use.",
        });
      };
      img.onerror = () => {
        toast({
          title: "Invalid image URL",
          description: "The URL doesn't appear to be a valid image. Please check and try again.",
          variant: "destructive",
        });
      };
      img.src = url;
    }
  };

  const clearImage = () => {
    setUploadedImage('');
    setFormData(prev => ({ ...prev, imageURL: '' }));
    setShowUrlInput(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validate required fields
    if (!formData.imageURL) {
      toast({
        title: "Post image required",
        description: "Please upload an image or provide an image URL for the post.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    try {
      await createLead({
        ...formData,
        status: LeadStatus.Commented,
        isQualified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      
      toast({
        title: "Lead created successfully",
        description: "New lead has been added to your pipeline.",
      });
      
      router.push('/sales/leads');
    } catch (error) {
      toast({
        title: "Error creating lead",
        description: error instanceof Error ? error.message : "Failed to create lead. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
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
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Add New Lead</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Lead Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Lead Name *</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter lead name"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Username *</label>
              <Input
                value={formData.userName}
                onChange={(e) => setFormData(prev => ({ ...prev, userName: e.target.value }))}
                placeholder="@username"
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
                placeholder="Social media handle"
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
              placeholder="https://instagram.com/p/..."
              required
            />
          </div>

          {/* Image Upload Section */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Post Image *
              <span className="text-red-500 ml-1">Required</span>
            </label>
            
            {!uploadedImage ? (
              <div className="space-y-4">
                {/* Upload Area */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file);
                    }}
                    className="hidden"
                    id="image-upload"
                    disabled={uploading}
                  />
                  
                  {uploading ? (
                    <div className="space-y-4">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                      <p className="text-gray-600">Uploading your image...</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <ImageIcon className="h-12 w-12 text-gray-400 mx-auto" />
                      <div>
                        <Button
                          type="button"
                          onClick={() => document.getElementById('image-upload')?.click()}
                          className="mb-2"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Image
                        </Button>
                        <p className="text-sm text-gray-600">
                          Click to select or drag and drop an image file
                        </p>
                        <p className="text-xs text-gray-500">
                          Supports: JPG, PNG, GIF (Max 10MB)
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Alternative URL Input */}
                <div className="text-center">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="text-sm"
                  >
                    <LinkIcon className="h-4 w-4 mr-2" />
                    Or paste image URL instead
                  </Button>
                </div>

                {showUrlInput && (
                  <div className="space-y-2">
                    <Input
                      type="url"
                      placeholder="https://example.com/image.jpg"
                      value={formData.imageURL}
                      onChange={(e) => handleUrlInput(e.target.value)}
                    />
                    <p className="text-xs text-gray-500">
                      Paste a direct link to an image from the web
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* Image Preview */
              <div className="space-y-4">
                <div className="relative inline-block">
                  <img
                    src={uploadedImage}
                    alt="Uploaded post image"
                    className="w-full max-w-md h-64 object-cover rounded-lg border"
                    onError={() => {
                      toast({
                        title: "Image load error",
                        description: "There was an issue loading the image.",
                        variant: "destructive",
                      });
                    }}
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={clearImage}
                    className="absolute top-2 right-2"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center space-x-2 text-sm text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Image ready to use</span>
                </div>
              </div>
            )}
          </div>
          
          {/* Submit Buttons */}
          <div className="flex gap-4 pt-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !formData.imageURL}
              className="flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Creating Lead...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Create Lead
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
