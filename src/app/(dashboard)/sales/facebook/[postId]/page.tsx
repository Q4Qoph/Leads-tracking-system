'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useFacebook } from '@/hooks/use-facebook';
import { useLeads } from '@/hooks/use-leads';
import { FacebookComment, FacebookPost } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { toast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  MessageCircle, 
  Calendar, 
  User, 
  UserPlus, 
  RefreshCw,
  Facebook 
} from 'lucide-react';
import { format } from 'date-fns';
import { PostType } from '@/lib/types';

export default function FacebookPostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { posts, fetchComments, commentsLoading } = useFacebook();
  const { createLead } = useLeads();
  
  const [post, setPost] = useState<FacebookPost | null>(null);
  const [comments, setComments] = useState<FacebookComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [creatingLeads, setCreatingLeads] = useState<Set<string>>(new Set());
  
  const postId = decodeURIComponent(params.postId as string);

  useEffect(() => {
    loadPostAndComments();
  }, [postId, posts]);

  const loadPostAndComments = async () => {
    // Find the post from the cached posts
    const foundPost = posts.find(p => p.id === postId);
    
    if (foundPost) {
      setPost(foundPost);
      
      // Fetch comments for this post
      try {
        const commentsData = await fetchComments(postId);
        setComments(commentsData);
      } catch (error) {
        console.error('Failed to load comments:', error);
        toast({
          title: "Error",
          description: "Failed to load comments. Please try again.",
          variant: "destructive",
        });
      }
    }
    
    setLoading(false);
  };

  const handleCreateLead = async (comment: FacebookComment) => {
    if (creatingLeads.has(comment.id)) return;

    // Check if we have sufficient user data to create a lead
    if (!comment.from?.name) {
      toast({
        title: "Cannot Create Lead",
        description: "User information is not available for this comment.",
        variant: "destructive",
      });
      return;
    }

    setCreatingLeads(prev => new Set(prev).add(comment.id));

    try {
      const leadData = {
        name: comment.from.name,
        userName: comment.from.name.toLowerCase().replace(/\s+/g, ''),
        handle: `@${comment.from.name.toLowerCase().replace(/\s+/g, '')}`,
        postUrl: `https://facebook.com/${postId}`,
        imageURL: comment.from.id 
          ? `https://graph.facebook.com/${comment.from.id}/picture?width=200&height=200`
          : '',
        postType: PostType.FacebookPost,
        email: '',
        phone: '',
        notes: `Comment: "${comment.message}"\nCreated from Facebook post on ${formatDate(comment.created_time)}`,
      };

      await createLead(leadData);
      
      toast({
        title: "Lead Created",
        description: `Successfully created lead for ${comment.from.name}`,
      });
    } catch (error) {
      console.error('Failed to create lead:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create lead",
        variant: "destructive",
      });
    } finally {
      setCreatingLeads(prev => {
        const newSet = new Set(prev);
        newSet.delete(comment.id);
        return newSet;
      });
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
    } catch {
      return dateString;
    }
  };

  // Updated getInitials function with null safety
  const getInitials = (name?: string | null) => {
    if (!name || typeof name !== 'string') {
      return '?';
    }
    
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Helper function to get display name
  const getDisplayName = (comment: FacebookComment) => {
    return comment.from?.name || 'Facebook User';
  };

  // Helper function to check if lead creation is possible
  const canCreateLead = (comment: FacebookComment) => {
    return comment.from && comment.from.name;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading post details...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-8">
        <Facebook className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Post not found</h3>
        <p className="text-gray-500 mb-4">The requested Facebook post could not be found.</p>
        <Button onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold flex items-center">
            <Facebook className="mr-3 h-6 w-6 text-blue-600" />
            Facebook Post Details
          </h1>
          <p className="text-muted-foreground">View post content and manage comments</p>
        </div>
        <Button 
          variant="outline" 
          onClick={loadPostAndComments}
          disabled={commentsLoading}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${commentsLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Post Details */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="flex items-center">
              <MessageCircle className="mr-2 h-5 w-5" />
              Post Content
            </CardTitle>
            <Badge variant="outline">Facebook</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium text-lg mb-2">
              {post.message || (
                <span className="text-gray-400 italic">No message content</span>
              )}
            </h3>
          </div>
          
          <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              {formatDate(post.created_time)}
            </div>
            <div className="flex items-center">
              <MessageCircle className="h-4 w-4 mr-2" />
              {comments.length} comments
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comments Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <User className="mr-2 h-5 w-5" />
              Comments ({comments.length})
            </span>
            {commentsLoading && (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {comments.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No comments found for this post</p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="flex space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className={`text-white ${
                      comment.from ? 'bg-blue-500' : 'bg-gray-500'
                    }`}>
                      {getInitials(comment.from?.name)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className={`font-medium ${
                          !comment.from ? 'text-gray-500 italic' : ''
                        }`}>
                          {getDisplayName(comment)}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {formatDate(comment.created_time)}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCreateLead(comment)}
                        disabled={creatingLeads.has(comment.id) || !canCreateLead(comment)}
                        className="flex items-center"
                        title={!canCreateLead(comment) ? "Cannot create lead - user information unavailable" : "Create lead from this comment"}
                      >
                        {creatingLeads.has(comment.id) ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2" />
                        ) : (
                          <UserPlus className="mr-2 h-4 w-4" />
                        )}
                        Create Lead
                      </Button>
                    </div>
                    
                    <p className="text-gray-700">{comment.message}</p>
                    
                    {/* Show a note when user data is missing */}
                    {!comment.from && (
                      <p className="text-xs text-gray-400 italic">
                        User information not available
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <Button variant="outline" asChild>
              <Link href="/sales/leads">
                View All Leads
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/social/facebook">
                Back to Posts
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}