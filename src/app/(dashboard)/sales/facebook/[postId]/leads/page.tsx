//src/app/(dashboard)/social/facebook/[postId]/leads/page.tsx
'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useComments } from '@/hooks/use-comments';
import { useLeads } from '@/hooks/use-leads';
import { Comment, Post, GroupedLeads } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { toast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  Users, 
  UserCheck, 
  UserX, 
  UserPlus, 
  RefreshCw,
  Facebook,
  Clock,
  Code
} from 'lucide-react';
import { format } from 'date-fns';
import { PostType } from '@/lib/types';

export default function FacebookPostLeadsPage() {
  const params = useParams();
  const router = useRouter();
  const { loading, fetchComments, fetchPost, groupCommentsByCode } = useComments();
  const { createLead } = useLeads();
  
  const [post, setPost] = useState<Post | null>(null);
  const [groupedLeads, setGroupedLeads] = useState<GroupedLeads>({
    activeLeads: [],
    possibleLeads: [],
    otherLeads: []
  });
  const [creatingLeads, setCreatingLeads] = useState<Set<number>>(new Set());
  const [refreshing, setRefreshing] = useState(false);

  const postId = decodeURIComponent(params.postId as string);

  useEffect(() => {
    loadPostAndComments();
  }, [postId]);

  const loadPostAndComments = async () => {
    setRefreshing(true);
    try {
      // Fetch post details to get the code
      const postData = await fetchPost(postId);
      if (!postData) {
        toast({
          title: "Error",
          description: "Post not found or no code assigned to this post",
          variant: "destructive",
        });
        return;
      }
      setPost(postData);

      // Fetch comments
      const comments = await fetchComments(postId);
      
      // Group comments by code criteria
      const grouped = groupCommentsByCode(comments, postData.code);
      setGroupedLeads(grouped);

    } catch (error) {
      console.error('Failed to load data:', error);
      toast({
        title: "Error",
        description: "Failed to load post data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreateLead = async (comment: Comment) => {
    if (creatingLeads.has(comment.id)) return;

    setCreatingLeads(prev => new Set(prev).add(comment.id));

    try {
      const leadData = {
        name: comment.name,
        userName: comment.name.toLowerCase().replace(/\s+/g, ''),
        handle: `@${comment.name.toLowerCase().replace(/\s+/g, '')}`,
        postUrl: comment.postUrl,
        imageURL: `https://graph.facebook.com/${comment.userId}/picture?width=200&height=200`,
        postType: PostType.FacebookPost,
        email: '',
        phone: '',
        notes: `Comment: "${comment.message}"\nComment ID: ${comment.commentId}\nCreated from Facebook post on ${formatDate(comment.createdTime)}`,
      };

      await createLead(leadData);
      
      toast({
        title: "Lead Created",
        description: `Successfully created lead for ${comment.name}`,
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

  const formatDate = (timestamp: number) => {
    try {
      return format(new Date(timestamp * 1000), 'MMM dd, yyyy HH:mm');
    } catch {
      return 'Unknown date';
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const renderLeadGroup = (
    title: string, 
    leads: Comment[], 
    icon: React.ReactNode, 
    badgeColor: string,
    description: string
  ) => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            {icon}
            <span className="ml-2">{title}</span>
          </CardTitle>
          <Badge className={badgeColor}>
            {leads.length} {leads.length === 1 ? 'lead' : 'leads'}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>
        {leads.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            No leads in this category
          </div>
        ) : (
          <div className="space-y-4">
            {leads.map((comment) => (
              <div
                key={comment.id}
                className="flex space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-blue-500 text-white">
                    {getInitials(comment.name)}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{comment.name}</h4>
                      <p className="text-sm text-gray-500 flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {formatDate(comment.createdTime)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCreateLead(comment)}
                      disabled={creatingLeads.has(comment.id)}
                      className="flex items-center"
                    >
                      {creatingLeads.has(comment.id) ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2" />
                      ) : (
                        <UserPlus className="mr-2 h-4 w-4" />
                      )}
                      Create Lead
                    </Button>
                  </div>
                  
                  <div className="bg-white p-3 rounded border">
                    <p className="text-gray-700 text-sm">"{comment.message}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (loading && !post) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading post leads...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-8">
        <Facebook className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Post not found</h3>
        <p className="text-gray-500 mb-4">
          The requested post could not be found or has no code assigned.
        </p>
        <Button onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Go Back
        </Button>
      </div>
    );
  }

  const totalLeads = groupedLeads.activeLeads.length + groupedLeads.possibleLeads.length + groupedLeads.otherLeads.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold flex items-center">
            <Users className="mr-3 h-6 w-6 text-blue-600" />
            Post Leads Analysis
          </h1>
          <p className="text-muted-foreground">
            Comments grouped by code matching criteria
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={loadPostAndComments}
          disabled={refreshing}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Post Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Code className="mr-2 h-5 w-5" />
            Post Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Post ID</p>
              <p className="text-sm">{post.postId}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Code</p>
              <Badge variant="outline" className="bg-blue-50">
                {post.code}
              </Badge>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Comments</p>
              <p className="text-sm font-bold">{totalLeads}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lead Groups */}
      <div className="space-y-6">
        {renderLeadGroup(
          "Active Leads",
          groupedLeads.activeLeads,
          <UserCheck className="h-5 w-5 text-green-600" />,
          "bg-green-100 text-green-800",
          `Comments that exactly match the code "${post.code}"`
        )}

        {renderLeadGroup(
          "Possible Leads",
          groupedLeads.possibleLeads,
          <Users className="h-5 w-5 text-yellow-600" />,
          "bg-yellow-100 text-yellow-800",
          `Comments that include the code "${post.code}" in their message`
        )}

        {renderLeadGroup(
          "Other Leads",
          groupedLeads.otherLeads,
          <UserX className="h-5 w-5 text-gray-600" />,
          "bg-gray-100 text-gray-800",
          "Comments that don't match the code criteria"
        )}
      </div>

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
              <Link href={`/social/facebook/${encodeURIComponent(postId)}`}>
                View Comments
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