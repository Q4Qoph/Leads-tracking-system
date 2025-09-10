//src/components/leads/kanban-column.tsx
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SalesLead, LeadStatus } from '@/lib/types';
import { LeadCard } from './lead-card';
import { cn } from '@/lib/utils';
import { memo } from 'react';

interface KanbanColumnProps {
  stage: LeadStatus;
  stageName: string; // Display name for the stage
  leads: SalesLead[];
  isUpdating?: number | null; // ID of lead being updated
}

function KanbanColumnComponent({ stage, stageName, leads, isUpdating }: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: stage.toString(), // Ensure this is the status enum value (0-7)
  });

  // Removed debug log that was causing re-render loop

  const getStageColor = (stage: LeadStatus) => {
    switch (stage) {
      case LeadStatus.Commented: return 'bg-gray-50 border-gray-200';
      case LeadStatus.Contacted: return 'bg-blue-50 border-blue-200';
      case LeadStatus.VSLViewed: return 'bg-purple-50 border-purple-200';
      case LeadStatus.FormSubmitted: return 'bg-orange-50 border-orange-200';
      case LeadStatus.CallScheduled: return 'bg-yellow-50 border-yellow-200';
      case LeadStatus.CallDone: return 'bg-indigo-50 border-indigo-200';
      case LeadStatus.ClosedWon: return 'bg-green-50 border-green-200';
      case LeadStatus.ClosedLost: return 'bg-red-50 border-red-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "rounded-lg border-2 border-dashed p-4 min-h-[400px] transition-colors w-[280px]",
        getStageColor(stage),
        isOver && "border-primary bg-primary/5"
      )}
    >
      <div className="mb-4">
        <h3 className="font-semibold text-sm text-gray-700 uppercase tracking-wide break-words">
          {stageName}
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          {leads.length} lead{leads.length !== 1 ? 's' : ''}
        </p>
      </div>
      
              <SortableContext items={leads.map(lead => lead.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {leads.map(lead => (
            <LeadCard 
              key={`${lead.id}-${lead.status}`} // Include status in key to force re-render
              lead={lead} 
              isUpdating={isUpdating === lead.id}
            />
          ))}
          {leads.length === 0 && (
            <div className="text-center py-8 text-gray-500 text-sm">
              <p className="break-words">No leads yet</p>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

// Export memoized component to prevent unnecessary re-renders
export const KanbanColumn = memo(KanbanColumnComponent);