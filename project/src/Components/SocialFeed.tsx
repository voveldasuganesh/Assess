import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Send, Smile } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '../contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface Post {
  id: string;
  user_id: string;
  content: string;
  action_name: string | null;
  points_earned: number | null;
  image_url: string | null;
  created_at: string;
  profile?: { display_name: string | null };
  likes_count: number;
  comments_count: number;
  user_liked: boolean;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profile?: { display_name: string | null };
}

const SocialFeed = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [newComment, setNewComment] = useState<Record<string, string>>({});

  const fetchPosts = async () => {
    const { data: postsData } = await supabase
      .from('social_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (!postsData) return;

    const enrichedPosts: Post[] = await Promise.all(
      postsData.map(async (post) => {
        const [{ data: profile }, { count: likesCount }, { count: commentsCount }, { data: userLike }] = await Promise.all([
          supabase.from('profiles').select('display_name').eq('user_id', post.user_id).single(),
          supabase.from('social_likes').select('*', { count: 'exact', head: true }).eq('post_id', post.id),
          supabase.from('social_comments').select('*', { count: 'exact', head: true }).eq('post_id', post.id),
          user ? supabase.from('social_likes').select('id').eq('post_id', post.id).eq('user_id', user.id).maybeSingle() : Promise.resolve({ data: null }),
        ]);
        return {
          ...post,
          profile: profile || undefined,
          likes_count: likesCount || 0,
          comments_count: commentsCount || 0,
          user_liked: !!userLike,
        };
      })
    );
    setPosts(enrichedPosts);
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, [user]);

  const handleCreatePost = async () => {
    if (!newPost.trim() || !user) return;
    const { error } = await supabase.from('social_posts').insert({
      user_id: user.id,
      content: newPost.trim(),
    });
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      setNewPost('');
      toast({ title: 'Posted! 🌿', description: 'Your update is live on the feed.' });
      fetchPosts();
    }
  };

  const handleLike = async (postId: string, liked: boolean) => {
    if (!user) return;
    if (liked) {
      await supabase.from('social_likes').delete().eq('post_id', postId).eq('user_id', user.id);
    } else {
      await supabase.from('social_likes').insert({ post_id: postId, user_id: user.id });
    }
    fetchPosts();
  };

  const fetchComments = async (postId: string) => {
    const { data } = await supabase
      .from('social_comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (!data) return;

    const enriched = await Promise.all(
      data.map(async (c) => {
        const { data: profile } = await supabase.from('profiles').select('display_name').eq('user_id', c.user_id).single();
        return { ...c, profile: profile || undefined };
      })
    );
    setComments((prev) => ({ ...prev, [postId]: enriched }));
  };

  const toggleComments = (postId: string) => {
    const next = new Set(expandedComments);
    if (next.has(postId)) {
      next.delete(postId);
    } else {
      next.add(postId);
      fetchComments(postId);
    }
    setExpandedComments(next);
  };

  const handleAddComment = async (postId: string) => {
    const text = newComment[postId]?.trim();
    if (!text || !user) return;
    await supabase.from('social_comments').insert({ post_id: postId, user_id: user.id, content: text });
    setNewComment((prev) => ({ ...prev, [postId]: '' }));
    fetchComments(postId);
    fetchPosts();
  };

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">Community Feed 🌍</h2>
        <p className="text-muted-foreground mt-1">Share your eco journey and cheer others on</p>
      </div>

      {/* Create Post */}
      {user && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl p-5 shadow-card border border-border"
        >
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full gradient-eco flex items-center justify-center text-primary-foreground font-bold shrink-0">
              {user.email?.[0].toUpperCase()}
            </div>
            <div className="flex-1">
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Share your eco win today... 🌱"
                className="w-full p-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                rows={3}
              />
              <div className="flex justify-between items-center mt-2">
                <Smile className="w-5 h-5 text-muted-foreground" />
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCreatePost}
                  disabled={!newPost.trim()}
                  className="px-5 py-2 rounded-xl font-bold text-sm text-primary-foreground gradient-eco shadow-eco hover:opacity-90 transition-all disabled:opacity-40"
                >
                  Post
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Posts */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading feed...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">🌱</div>
          <p className="text-muted-foreground">No posts yet. Be the first to share!</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {posts.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card rounded-2xl p-5 shadow-card border border-border"
              >
                {/* Header */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full gradient-eco flex items-center justify-center text-primary-foreground text-sm font-bold">
                    {(post.profile?.display_name || 'U')[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">{post.profile?.display_name || 'Anonymous'}</p>
                    <p className="text-xs text-muted-foreground">{timeAgo(post.created_at)}</p>
                  </div>
                  {post.action_name && (
                    <span className="ml-auto px-2.5 py-1 rounded-full text-xs font-bold bg-eco-green-light text-primary">
                      +{post.points_earned} pts
                    </span>
                  )}
                </div>

                {/* Content */}
                <p className="text-foreground mb-2">{post.content}</p>

                {/* Photo proof */}
                {post.image_url && (
                  <div className="mb-4 rounded-xl overflow-hidden border border-border">
                    <img src={post.image_url} alt="Action proof" className="w-full h-48 object-cover" />
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-4 pt-3 border-t border-border">
                  <button
                    onClick={() => handleLike(post.id, post.user_liked)}
                    className={`flex items-center gap-1.5 text-sm transition-colors ${
                      post.user_liked ? 'text-destructive' : 'text-muted-foreground hover:text-destructive'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${post.user_liked ? 'fill-current' : ''}`} />
                    {post.likes_count}
                  </button>
                  <button
                    onClick={() => toggleComments(post.id)}
                    className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {post.comments_count}
                  </button>
                </div>

                {/* Comments Section */}
                <AnimatePresence>
                  {expandedComments.has(post.id) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-3 pt-3 border-t border-border space-y-3 overflow-hidden"
                    >
                      {(comments[post.id] || []).map((c) => (
                        <div key={c.id} className="flex gap-2">
                          <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
                            {(c.profile?.display_name || 'U')[0].toUpperCase()}
                          </div>
                          <div className="bg-muted/50 rounded-xl px-3 py-2 flex-1">
                            <p className="text-xs font-bold text-foreground">{c.profile?.display_name || 'Anonymous'}</p>
                            <p className="text-sm text-foreground">{c.content}</p>
                          </div>
                        </div>
                      ))}
                      {user && (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newComment[post.id] || ''}
                            onChange={(e) => setNewComment((prev) => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                            placeholder="Write a comment..."
                            className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleAddComment(post.id)}
                            className="p-2 rounded-xl gradient-eco text-primary-foreground"
                          >
                            <Send className="w-4 h-4" />
                          </motion.button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default SocialFeed;
