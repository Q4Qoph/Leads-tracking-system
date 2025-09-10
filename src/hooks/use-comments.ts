//src/hooks/use-comments.ts
'use client';
import { useState } from 'react';
import { Comment, Post, GroupedLeads } from '@/lib/types';
import { useAuth } from './use-auth';

export function useComments() {
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchComments = async (postId: string): Promise<Comment[]> => {
    if (!isAuthenticated) return [];

    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Comment/${encodeURIComponent(postId)}`, {
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        const data: Comment[] = await response.json();
        return data;
      } else {
        console.error('Failed to fetch comments:', response.statusText);
        return [];
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const fetchPost = async (postId: string): Promise<Post | null> => {
    if (!isAuthenticated) return null;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Post/${encodeURIComponent(postId)}`, {
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        const data: Post = await response.json();
        return data;
      } else {
        console.error('Failed to fetch post:', response.statusText);
        return null;
      }
    } catch (error) {
      console.error('Failed to fetch post:', error);
      return null;
    }
  };

  const groupCommentsByCode = (comments: Comment[], code: string): GroupedLeads => {
    const activeLeads: Comment[] = [];
    const possibleLeads: Comment[] = [];
    const otherLeads: Comment[] = [];

    comments.forEach(comment => {
      const message = comment.message.toLowerCase().trim();
      const codeToCheck = code.toLowerCase().trim();

      if (message === codeToCheck) {
        // Exact match - Active leads
        activeLeads.push(comment);
      } else if (message.includes(codeToCheck)) {
        // Code is included - Possible leads
        possibleLeads.push(comment);
      } else {
        // No match - Other leads
        otherLeads.push(comment);
      }
    });

    return {
      activeLeads,
      possibleLeads,
      otherLeads,
    };
  };

  return {
    loading,
    fetchComments,
    fetchPost,
    groupCommentsByCode,
  };
}