import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { posts as postsApi } from '../lib/api-client';
import { Post } from '../lib/types';
import PostCard from '../components/PostCard';

export default function HomeFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const navigate = useNavigate();

  const fetchFeed = async () => {
    try {
      const res = await postsApi.getFeed() as any;
      const items = res.posts || [];
      items.sort((a: Post, b: Post) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setPosts(items);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePostUpdate = (postId: string, data: any) => {
    setPosts(prev => prev.map(p => p._id === postId ? { ...p, ...data } : p));
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border">
        <h1 className="text-2xl font-bold">Your Feed</h1>
        <button onClick={() => navigate('/posts/new')} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold text-sm">
          + Create Post
        </button>
      </div>
      <div className="flex flex-col gap-6">
        {posts.map(post => (
          <PostCard key={post._id} post={post} onUpdate={(data) => data ? handlePostUpdate(post._id, data) : fetchFeed()} />
        ))}
        {posts.length === 0 && (
          <div className="bg-white p-8 rounded border text-center text-gray-500 shadow-sm">
            <p className="text-lg">No posts to show.</p>
            <p className="text-sm mt-2">Add some friends or create your own post!</p>
          </div>
        )}
      </div>
    </div>
  );
}