import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { posts as postsApi } from '../lib/api-client';
import { Post } from '../lib/types';
import PostCard from '../components/PostCard';
import { getMediaUrl } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function MyProfile() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);

  const fetchPosts = async () => {
    try {
      const res = await postsApi.getMyPosts() as any;
      const items = res.posts || [];
      items.sort((a: Post, b: Post) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setPosts(items);
    } catch (e) {}
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  if (!profile) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border flex flex-col md:flex-row items-center md:items-start gap-6">
        <img 
          src={profile.profilePictureUrl ? getMediaUrl(profile.profilePictureUrl) : 'https://via.placeholder.com/120'} 
          className="w-24 h-24 rounded-full object-cover border" 
          alt="Profile Avatar"
        />
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-bold">{profile.name}</h1>
          <p className="text-gray-500 font-medium text-lg">@{profile.username}</p>
          {profile.bio && <p className="mt-4 text-sm whitespace-pre-wrap">{profile.bio}</p>}
        </div>
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <button onClick={() => navigate('/profile/edit')} className="w-full border border-gray-300 bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded text-sm font-semibold">Edit Profile</button>
          <button onClick={() => navigate('/settings')} className="w-full border border-gray-300 bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded text-sm font-semibold">Settings</button>
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <h2 className="text-xl font-bold px-2">My Posts</h2>
        {posts.map(post => (
          <div key={post._id} className="relative">
            <PostCard post={post} onUpdate={fetchPosts} />
            <button 
              onClick={() => navigate(`/posts/${post._id}/edit`)} 
              className="absolute top-3 right-3 bg-gray-50 hover:bg-gray-100 border border-gray-300 px-3 py-1 rounded text-xs font-bold shadow-sm z-10"
            >
              Edit Post
            </button>
          </div>
        ))}
        {posts.length === 0 && <p className="text-gray-500 px-2 text-center">You haven't posted anything yet.</p>}
      </div>
    </div>
  );
}