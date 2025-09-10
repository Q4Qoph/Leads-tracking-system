'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { Upload, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  onImageUrl: (url: string) => void;
  currentUrl?: string;
}

export function ImageUpload({ onImageUrl, currentUrl = '' }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState(currentUrl);
  const [preview, setPreview] = useState(currentUrl);

  const handleFileUpload = useCallback(async (file: File) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      // Create FormData for the API call
      const formData = new FormData();
      formData.append('imageFiles', file);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SalesLead/images`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const imageUrls: string[] = await response.json();
        if (imageUrls.length > 0) {
          const imageUrl = imageUrls[0];
          setUrlInput(imageUrl);
          setPreview(imageUrl);
          onImageUrl(imageUrl);
          toast({
            title: "Image uploaded",
            description: "Your image has been uploaded successfully.",
          });
        }
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again or use a direct URL.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  }, [onImageUrl]);

  const handleUrlChange = (url: string) => {
    setUrlInput(url);
    setPreview(url);
    onImageUrl(url);
  };

  const handleImageError = () => {
    setPreview('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <div className="flex-1">
          <Input
            type="url"
            placeholder="Paste image URL here..."
            value={urlInput}
            onChange={(e) => handleUrlChange(e.target.value)}
            className="w-full"
          />
        </div>
        <span className="text-gray-400">or</span>
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
            }}
            className="hidden"
            id="image-upload"
            disabled={uploading}
          />
          <Button
            variant="outline"
            onClick={() => document.getElementById('image-upload')?.click()}
            disabled={uploading}
            className="flex items-center space-x-2"
          >
            {uploading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            ) : (
              <Upload className="h-4 w-4" />
            )}
            <span>{uploading ? 'Uploading...' : 'Upload'}</span>
          </Button>
        </div>
      </div>

      {/* Image Preview */}
      {preview && (
        <div className="mt-3">
          <p className="text-sm text-gray-600 mb-2">Preview:</p>
          <div className="relative w-full max-w-md">
            <img
              src={preview}
              alt="Image preview"
              className="w-full h-48 object-cover rounded-lg border"
              onError={handleImageError}
            />
          </div>
        </div>
      )}

      {/* Helper Text */}
      <div className="text-sm text-gray-500">
        <p>💡 You can either:</p>
        <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
          <li>Upload an image file (max 5MB)</li>
          <li>Paste a direct URL to an image</li>
          <li>Right-click on any web image → "Copy image address"</li>
        </ul>
      </div>
    </div>
  );
}