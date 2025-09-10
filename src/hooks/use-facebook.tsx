//src/hooks/use-facebook.ts
'use client';
import { useState, useEffect } from 'react';
import { FacebookPost, FacebookComment } from '@/lib/types';
import { useAuth } from './use-auth';

export function useFacebook() {
  const [posts, setPosts] = useState<FacebookPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [addingCode, setAddingCode] = useState<Set<string>>(new Set());
  const { isAuthenticated } = useAuth();

  const fetchPosts = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Facebook/posts`, {
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        const data: FacebookPost[] = await response.json();
        setPosts(data);
      } else {
        console.error('Failed to fetch Facebook posts:', response.statusText);
      }
    } catch (error) {
      console.error('Failed to fetch Facebook posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (postId: string): Promise<FacebookComment[]> => {
    if (!isAuthenticated) return [];

    setCommentsLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Facebook/posts/${encodeURIComponent(postId)}/comments`, {
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (response.ok) {
        const data: FacebookComment[] = await response.json();
        return data;
      } else {
        console.error('Failed to fetch comments:', response.statusText);
        return [];
      }
    } catch (error) {
      console.error('Failed to fetch comments:', error);
      return [];
    } finally {
      setCommentsLoading(false);
    }
  };

  const addCodeToPost = async (postId: string, code: string): Promise<boolean> => {
    if (!isAuthenticated) {
      throw new Error('Not authenticated');
    }

    if (!code.trim()) {
      throw new Error('Code cannot be empty');
    }

    setAddingCode(prev => new Set(prev).add(postId));

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/Post/addCode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          postId: postId,
          code: code.trim(),
        }),
      });
      
      if (response.ok) {
        return true;
      } else {
        const errorData = await response.text();
        throw new Error(errorData || 'Failed to add code to post');
      }
    } catch (error) {
      console.error('Failed to add code to post:', error);
      throw error;
    } finally {
      setAddingCode(prev => {
        const newSet = new Set(prev);
        newSet.delete(postId);
        return newSet;
      });
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchPosts();
    }
  }, [isAuthenticated]);

  return {
    posts,
    loading,
    commentsLoading,
    addingCode,
    fetchPosts,
    fetchComments,
    addCodeToPost,
    refetch: fetchPosts,
  };
}