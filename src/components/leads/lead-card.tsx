//src/components/leads/lead-card.tsx
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SalesLead } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LeadCardProps {
  lead: SalesLead;
  isDragging?: boolean;
  isUpdating?: boolean; // New prop for loading state
}

export function LeadCard({ lead, isDragging = false, isUpdating = false }: LeadCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: sortableIsDragging,
  } = useSortable({ 
    id: lead.id,
    disabled: isUpdating, // Disable dragging while updating
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (isDragging) {
    return (
      <Card className="drag-overlay opacity-90 w-[240px]">
        <CardContent className="p-4">
          <div className="space-y-2">
            <h4 className="font-semibold text-sm break-words">{lead.name}</h4>
            <p className="text-xs text-gray-500 break-words">@{lead.userName}</p>
            <Badge variant="outline" className="text-xs">
              ID: {lead.id}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "cursor-grab active:cursor-grabbing transition-all duration-200 hover:shadow-md w-full relative",
        sortableIsDragging && "opacity-50",
        isUpdating && "opacity-75 cursor-wait" // Show loading state
      )}
    >
      {/* Loading overlay */}
      {isUpdating && (
        <div className="absolute inset-0 bg-white/50 rounded-lg flex items-center justify-center z-10">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
        </div>
      )}
      
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Post Image */}
          {lead.imageURL && (
            <div className="w-full h-20 rounded-md overflow-hidden bg-gray-100">
              <img
                src={lead.imageURL}
                alt="Post image"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
          
          <div className="space-y-2">
            <h4 className="font-semibold text-sm break-words leading-tight">
              {lead.name}
            </h4>
            <p className="text-xs text-gray-500 break-words">
              @{lead.userName}
            </p>
            {lead.handle && (
              <p className="text-xs text-gray-400 break-words">
                Handle: {lead.handle}
              </p>
            )}
            {lead.postUrl && (
              <a 
                href={lead.postUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-blue-500 hover:underline truncate block"
                onClick={(e) => e.stopPropagation()} // Prevent drag when clicking link
              >
                View Post
              </a>
            )}
            
            {/* Status indicator for debugging */}
            <Badge variant="secondary" className="text-xs">
              Status: {lead.status}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}