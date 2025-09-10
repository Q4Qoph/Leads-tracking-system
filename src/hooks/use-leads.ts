//src/hooks/use-leads.ts
'use client';
import { useState, useEffect } from 'react';
import { SalesLead, AddSalesLead, LeadStatus } from '@/lib/types';
import { useAuth } from './use-auth';

export function useLeads() {
  const [leads, setLeads] = useState<SalesLead[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  const fetchLeads = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SalesLead`, {
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        const data: SalesLead[] = await response.json();
        // API now includes status field (0-7), no need to override it
        setLeads(data);
      } else {
        console.error('Failed to fetch leads:', response.statusText);
      }
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const createLead = async (leadData: Omit<SalesLead, 'id'>) => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    
    // Validate required fields before API call
    if (!leadData.imageURL || leadData.imageURL.trim() === '') {
      throw new Error('Image URL is required');
    }

    try {
      const apiData: AddSalesLead = {
        name: leadData.name.trim(),
        postUrl: leadData.postUrl.trim(),
        userName: leadData.userName.trim(),
        handle: leadData.handle.trim(),
        imageURL: leadData.imageURL.trim(),
        status: leadData.status ?? LeadStatus.Commented, // Use provided status or default to 0
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SalesLead`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      if (response.ok) {
        // Refresh the leads list
        await fetchLeads();
        return true;
      } else {
        // Parse error response
        const errorData = await response.json();
        console.error('API Error Response:', errorData);
        
        if (errorData.errors) {
          // Handle validation errors
          const errorMessages = Object.entries(errorData.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ');
          throw new Error(`Validation Error: ${errorMessages}`);
        } else {
          throw new Error(errorData.title || errorData.detail || 'Failed to create lead');
        }
      }
    } catch (error) {
      console.error('Failed to create lead:', error);
      throw error;
    }
  };

  const updateLead = async (id: number, updates: Partial<SalesLead>) => {
    if (!isAuthenticated) throw new Error('Not authenticated');
    
    try {
      // Get current lead data
      const currentLead = leads.find(l => l.id === id);
      if (!currentLead) throw new Error('Lead not found');

      const apiData: AddSalesLead = {
        name: (updates.name || currentLead.name).trim(),
        postUrl: (updates.postUrl || currentLead.postUrl).trim(),
        userName: (updates.userName || currentLead.userName).trim(),
        handle: (updates.handle || currentLead.handle).trim(),
        imageURL: (updates.imageURL || currentLead.imageURL || '').trim(),
        status: updates.status ?? currentLead.status,
      };

      // Ensure imageURL is not empty
      if (!apiData.imageURL) {
        throw new Error('Image URL is required');
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SalesLead/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      if (response.ok) {
        const updatedLead: SalesLead = await response.json();
        
        // Update local state with API response
        setLeads(prev => prev.map(lead => 
          lead.id === id ? updatedLead : lead
        ));
        
        return updatedLead;
      } else {
        const errorData = await response.json();
        console.error('Update API Error:', errorData);
        
        if (errorData.errors) {
          const errorMessages = Object.entries(errorData.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ');
          throw new Error(`Validation Error: ${errorMessages}`);
        } else {
          throw new Error(errorData.title || errorData.detail || 'Failed to update lead');
        }
      }
    } catch (error) {
      console.error('Failed to update lead:', error);
      throw error;
    }
  };

  // Updated to use the new dedicated status endpoint
  const moveLeadToStatus = async (leadId: number, newStatus: LeadStatus) => {
    const originalLead = leads.find(l => l.id === leadId);
    if (!originalLead) {
      console.error('Lead not found:', leadId);
      return false;
    }

    console.log('Moving lead:', { 
      leadId, 
      originalStatus: originalLead.status, 
      newStatus, 
      shouldUpdate: originalLead.status !== newStatus 
    });

    // Check against the ORIGINAL status, not current state
    if (originalLead.status === newStatus) {
      console.log('Status already matches original, skipping update');
      return true;
    }

    try {
      // STEP 1: Optimistic update - immediately move the card visually
      setLeads(current => {
        const updated = current.map(lead => 
          lead.id === leadId ? { ...lead, status: newStatus } : lead
        );
        console.log('State updated optimistically:', updated.find(l => l.id === leadId));
        return updated;
      });

      console.log('Optimistic update completed, calling API...');

      // STEP 2: Call API to persist the change
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SalesLead/status/${leadId}?newStatus=${newStatus}`, {
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        throw new Error(`Failed to update lead status: ${errorData.title || response.statusText}`);
      }

      const updatedLead = await response.json();
      console.log('API Response:', updatedLead);
      
      // STEP 3: Force another state update with server response
      setLeads(current => {
        const updated = current.map(lead => 
          lead.id === leadId ? { ...updatedLead } : lead
        );
        console.log('State updated with server response:', updated.find(l => l.id === leadId));
        return updated;
      });

      console.log('Lead status updated successfully');
      return true;

    } catch (error) {
      console.error('Error updating lead status:', error);
      
      // STEP 4: Revert optimistic update on error - move card back
      setLeads(current => {
        const reverted = current.map(lead => 
          lead.id === leadId ? { ...originalLead } : lead
        );
        console.log('State reverted on error:', reverted.find(l => l.id === leadId));
        return reverted;
      });
      
      // Show error to user
      alert(`Failed to update lead status: ${error.message}`);
      
      return false;
    }
  };

  const getLead = async (id: number): Promise<SalesLead | null> => {
    if (!isAuthenticated) return null;
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/SalesLead/${id}`, {
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        const data: SalesLead = await response.json();
        // API now includes status, return as-is
        return data;
      }
    } catch (error) {
      console.error('Failed to fetch lead:', error);
    }
    
    return null;
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchLeads();
    }
  }, [isAuthenticated]);

  return {
    leads,
    loading,
    createLead,
    updateLead,
    moveLeadToStatus,
    getLead,
    refetch: fetchLeads,
  };
}