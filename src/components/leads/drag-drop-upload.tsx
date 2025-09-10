'use client';

import { useState, useRef, DragEvent } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DragDropUploadProps {
  onImageUploaded: (imageUrl: string) => void;
  currentImage?: string;
  className?: string;
}

export function DragDropUpload({ 
  onImageUploaded, 
  currentImage,
  className 
}: DragDropUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadImage = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('imageFiles', file);

      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            if (Array.isArray(response) && response.length > 0) {
              onImageUploaded(response[0]);
              toast({
                title: "Image uploaded",
                description: "Your image has been uploaded successfully.",
              });
            }
          } catch (error) {
            toast({
              title: "Upload error",
              description: "Failed to process the uploaded image.",
              variant: "destructive",
            });
          }
        } else {
          toast({
            title: "Upload failed",
            description: `Server error: ${xhr.status}`,
            variant: "destructive",
          });
        }
        setUploading(false);
        setUploadProgress(0);
      });

      xhr.addEventListener('error', () => {
        toast({
          title: "Upload failed",
          description: "Network error during upload.",
          variant: "destructive",
        });
        setUploading(false);
        setUploadProgress(0);
      });

      xhr.open('POST', `${process.env.NEXT_PUBLIC_API_URL}/api/SalesLead/images`);
      xhr.send(formData);
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      toast({
        title: "No image files",
        description: "Please drop an image file.",
        variant: "destructive",
      });
      return;
    }

    if (imageFiles.length > 1) {
      toast({
        title: "Multiple files",
        description: "Please drop only one image file.",
        variant: "destructive",
      });
      return;
    }

    uploadImage(imageFiles[0]);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadImage(file);
    }
  };

  if (currentImage) {
    return (
      <div className={cn("relative inline-block", className)}>
        <img
          src={currentImage}
          alt="Uploaded image"
          className="w-full max-w-md h-64 object-cover rounded-lg border"
        />
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => onImageUploaded('')}
          className="absolute top-2 right-2"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer",
        isDragging ? "border-primary bg-primary/5" : "border-gray-300 hover:border-gray-400",
        uploading && "pointer-events-none opacity-75",
        className
      )}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={uploading}
      />
      
      {uploading ? (
        <div className="space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <div className="space-y-2">
            <p className="text-gray-600">Uploading image...</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-500">{uploadProgress}% complete</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <ImageIcon className="h-12 w-12 text-gray-400 mx-auto" />
          <div>
            <p className="text-lg font-medium text-gray-900 mb-2">
              {isDragging ? "Drop your image here" : "Upload post image"}
            </p>
            <p className="text-sm text-gray-600 mb-4">
              Drag and drop an image file, or click to select
            </p>
            <Button type="button" variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Choose File
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            Supports: JPG, PNG, GIF (Max 10MB)
          </p>
        </div>
      )}
    </div>
  );
}