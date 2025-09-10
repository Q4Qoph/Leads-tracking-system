//src/components/leads/kanban-board.tsx
'use client';
import { useState, useEffect } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SalesLead, LeadStatus } from '@/lib/types';
import { KanbanColumn } from './kanban-column';
import { LeadCard } from './lead-card';

// Updated to use numeric values
const STAGES: LeadStatus[] = [
  LeadStatus.Commented,     // 0
  LeadStatus.Contacted,     // 1
  LeadStatus.VSLViewed,     // 2
  LeadStatus.FormSubmitted, // 3
  LeadStatus.CallScheduled, // 4
  LeadStatus.CallDone,      // 5
  LeadStatus.ClosedWon,     // 6
  LeadStatus.ClosedLost,    // 7
];

// Helper function to get stage display names
const getStageDisplayName = (stage: LeadStatus): string => {
  switch (stage) {
    case LeadStatus.Commented: return 'Commented';
    case LeadStatus.Contacted: return 'Contacted';
    case LeadStatus.VSLViewed: return 'VSL Viewed';
    case LeadStatus.FormSubmitted: return 'Form Submitted';
    case LeadStatus.CallScheduled: return 'Call Scheduled';
    case LeadStatus.CallDone: return 'Call Done';
    case LeadStatus.ClosedWon: return 'Closed Won';
    case LeadStatus.ClosedLost: return 'Closed Lost';
    default: return 'Unknown';
  }
};

interface KanbanBoardProps {
  leads: SalesLead[];
  moveLeadToStatus: (leadId: number, newStatus: LeadStatus) => Promise<boolean>;
}

export function KanbanBoard({ leads, moveLeadToStatus }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState<number | null>(null);
  
  // Debug: Log when leads change
  useEffect(() => {
    console.log('🔄 KanbanBoard leads updated:', leads.map(l => ({ id: l.id, status: l.status })));
  }, [leads]);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveId(null);
      return;
    }

    const leadId = parseInt(active.id as string);
    const newStatus = parseInt(over.id as string) as LeadStatus;
    const lead = leads.find(l => l.id === leadId);
    
    // Debug logs
    console.log('=== DRAG END DEBUG ===');
    console.log('Lead ID:', leadId);
    console.log('New Status (over.id):', newStatus);
    console.log('Current lead status:', lead?.status);
    console.log('moveLeadToStatus function:', typeof moveLeadToStatus, moveLeadToStatus);
    
    // Validate newStatus is within valid range (0-7)
    if (newStatus < 0 || newStatus > 7) {
      console.error('Invalid status value:', newStatus);
      setActiveId(null);
      return;
    }
    
    if (lead && lead.status !== newStatus) {
      console.log('Status change needed, updating...');
      setIsUpdating(leadId);
      
      try {
        const success = await moveLeadToStatus(leadId, newStatus);
        console.log('Update result:', success);
        
        if (!success) {
          console.error('Failed to move lead');
        }
      } catch (error) {
        console.error('Error during move:', error);
      } finally {
        setIsUpdating(null);
      }
    } else {
      console.log('No status change needed or lead not found');
    }
    
    setActiveId(null);
  };

  const activeLead = activeId ? leads.find(l => l.id === parseInt(activeId)) : null;

  return (
    <div className="w-full">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Horizontal scrollable container */}
        <div className="overflow-x-auto pb-4">
          <div 
            className="grid gap-4 w-max min-w-full"
            style={{
              gridTemplateColumns: `repeat(${STAGES.length}, minmax(280px, 1fr))`,
            }}
          >
            {STAGES.map((stage) => {
              const stageLeads = leads.filter(lead => lead.status === stage);
              
              return (
                <KanbanColumn 
                  key={stage}
                  stage={stage} 
                  stageName={getStageDisplayName(stage)}
                  leads={stageLeads}
                  isUpdating={isUpdating}
                />
              );
            })}
          </div>
        </div>
        
        <DragOverlay>
          {activeLead ? <LeadCard lead={activeLead} isDragging /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

export { getStageDisplayName };