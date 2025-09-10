//src/app/(dashboard)/sales/kanban/page.tsx
'use client';
import { useLeads } from '@/hooks/use-leads';
import { useSidebar } from '@/app/(dashboard)/layout';
import { KanbanBoard } from '@/components/leads/kanban-board';
import { Button } from '@/components/ui/button';
import { Plus, Maximize2, Minimize2 } from 'lucide-react';
import Link from 'next/link';

export default function KanbanPage() {
  const { leads, loading, moveLeadToStatus } = useLeads();
  const { isCollapsed, toggleSidebar } = useSidebar();

  console.log('KanbanPage - moveLeadToStatus type:', typeof moveLeadToStatus);
  console.log('KanbanPage - leads:', leads.length);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Kanban Board</h1>
          <p className="text-muted-foreground">
            Drag and drop leads through your sales pipeline
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={toggleSidebar}
            className="flex items-center gap-2"
          >
            {isCollapsed ? (
              <>
                <Minimize2 className="h-4 w-4" />
                <span className="hidden sm:inline">Show Sidebar</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4" />
                <span className="hidden sm:inline">More Space</span>
              </>
            )}
          </Button>
          <Button asChild>
            <Link href="/sales/leads/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Lead
            </Link>
          </Button>
        </div>
      </div>
      
      {/* Kanban Board */}
      <KanbanBoard leads={leads} moveLeadToStatus={moveLeadToStatus} />
    </div>
  );
}