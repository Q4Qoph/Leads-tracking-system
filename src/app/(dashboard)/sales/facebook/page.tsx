//src/app/(dashboard)/social/facebook/page.tsx
'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useFacebook } from '@/hooks/use-facebook';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { RefreshCw, Search, MessageCircle, Calendar, Facebook, Code, Plus, Users } from 'lucide-react';
import { format } from 'date-fns';

export default function FacebookPostsPage() {
  const { posts, loading, addingCode, refetch, addCodeToPost } = useFacebook();
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [codes, setCodes] = useState<Record<string, string>>({});

  const filteredPosts = posts.filter(post =>
    post.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleAddCode = async (postId: string) => {
    const code = codes[postId];
    
    if (!code?.trim()) {
      toast({
        title: "Error",
        description: "Please enter a code before adding",
        variant: "destructive",
      });
      return;
    }

    try {
      await addCodeToPost(postId, code);
      toast({
        title: "Success",
        description: "Code added to post successfully",
      });
      // Clear the input after successful addition
      setCodes(prev => ({ ...prev, [postId]: '' }));
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add code",
        variant: "destructive",
      });
    }
  };

  const handleCodeChange = (postId: string, value: string) => {
    setCodes(prev => ({ ...prev, [postId]: value }));
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Facebook posts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Facebook className="mr-3 h-8 w-8 text-blue-600" />
            Facebook Posts
          </h1>
          <p className="text-muted-foreground">
            View and manage Facebook posts and their comments
          </p>
        </div>
        <Button 
          onClick={handleRefresh} 
          disabled={refreshing}
          variant="outline"
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search posts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Badge variant="outline" className="bg-blue-50">
          {filteredPosts.length} posts
        </Badge>
      </div>

      {/* Posts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPosts.map((post) => (
          <Card key={post.id} className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-sm font-medium text-gray-600 truncate">
                  Post ID: {post.id.split('_')[1] || post.id}
                </CardTitle>
                <Badge variant="outline" className="text-xs">
                  Facebook
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Post Message */}
              <div>
                <h3 className="font-medium text-lg mb-2">
                  {post.message ? (
                    <span className="line-clamp-3">{post.message}</span>
                  ) : (
                    <span className="text-gray-400 italic">No message content</span>
                  )}
                </h3>
              </div>

              {/* Post Date */}
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="h-4 w-4 mr-2" />
                {formatDate(post.created_time)}
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-3 border-t">
                {/* Code Input Section */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Add Code:</label>
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Enter code..."
                      value={codes[post.id] || ''}
                      onChange={(e) => handleCodeChange(post.id, e.target.value)}
                      className="flex-1"
                      disabled={addingCode.has(post.id)}
                    />
                    <Button 
                      size="sm"
                      onClick={() => handleAddCode(post.id)}
                      disabled={addingCode.has(post.id) || !codes[post.id]?.trim()}
                      className="shrink-0"
                    >
                      {addingCode.has(post.id) ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-1" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* View Comments and View Leads Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    asChild
                    className="flex items-center justify-center"
                  >
                    <Link href={`/sales/facebook/${encodeURIComponent(post.id)}`}>
                      <MessageCircle className="h-4 w-4 mr-1" />
                      Comments
                    </Link>
                  </Button>
                  
                  
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    asChild
                    className="flex items-center justify-center"
                  >
                    <Link href={`/sales/facebook/${encodeURIComponent(post.id)}/leads`}>
                      <Users className="h-4 w-4 mr-1" />
                      Leads
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPosts.length === 0 && !loading && (
        <Card>
          <CardContent className="text-center py-12">
            <Facebook className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No posts found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm 
                ? "No posts match your search criteria" 
                : "No Facebook posts available at the moment"
              }
            </p>
            {searchTerm && (
              <Button variant="outline" onClick={() => setSearchTerm('')}>
                Clear Search
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}