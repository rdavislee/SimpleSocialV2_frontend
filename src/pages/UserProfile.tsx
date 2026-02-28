import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { users as usersApi, posts as postsApi, friends as friendsApi } from '../lib/api-client';
import { Profile, Post } from '../lib/types';
import PostCard from '../components/PostCard';
import { getMediaUrl } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { profile: myProfile } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [friendshipStatus, setFriendshipStatus] = useState<'none'|'pending_incoming'|'pending_outgoing'|'accepted'>('none');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    if (!userId) return;
    if (myProfile?.userId === userId) {
      navigate('/profile', { replace: true });
      return;
    }
    try {
      const pRes = await usersApi.getUserProfile(userId) as any;
      setProfile(pRes.profile);
      setFriendshipStatus(pRes.friendshipStatus);
      const ptRes = await postsApi.getUserPosts(userId) as any;
      const items = ptRes.posts || [];
      items.sort((a: Post, b: Post) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setPosts(items);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchProfile();
  }, [userId]);

  if (loading) return <div className="p-4 text-center">Loading user profile...</div>;
  if (!profile) return <div className="p-4 text-center text-red-500">User not found</div>;

  const handleFriendAction = async () => {
    if (!userId) return;
    try {
      if (friendshipStatus === 'none') await friendsApi.sendRequest(userId);
      else if (friendshipStatus === 'pending_outgoing') await friendsApi.cancelRequest(userId);
      else if (friendshipStatus === 'accepted') await friendsApi.unfriend(userId);
      await fetchProfile();
    } catch (e) {}
  };

  const handleAccept = async () => {
    if (!userId) return;
    try {
      await friendsApi.acceptRequest(userId);
      await fetchProfile();
    } catch (e) {}
  };

  const handleDecline = async () => {
    if (!userId) return;
    try {
      await friendsApi.declineRequest(userId);
      await fetchProfile();
    } catch (e) {}
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border flex flex-col md:flex-row items-center md:items-start gap-6">
        <img 
          src={profile.profilePictureUrl ? getMediaUrl(profile.profilePictureUrl) : 'https://via.placeholder.com/120'} 
          className="w-24 h-24 rounded-full object-cover border" 
          alt="Avatar"
        />
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-bold">{profile.name}</h1>
          <p className="text-gray-500 font-medium text-lg">@{profile.username}</p>
          {profile.bio && <p className="mt-4 text-sm whitespace-pre-wrap">{profile.bio}</p>}
        </div>
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <button onClick={() => navigate('/feed')} className="w-full bg-gray-200 text-gray-800 px-6 py-2 rounded text-sm font-semibold">Go to Home</button>
          {friendshipStatus === 'none' && <button onClick={handleFriendAction} className="w-full bg-blue-600 text-white px-6 py-2 rounded text-sm font-semibold">Add Friend</button>}
          {friendshipStatus === 'pending_outgoing' && <button onClick={handleFriendAction} className="w-full bg-gray-200 text-gray-800 px-6 py-2 rounded text-sm font-semibold">Cancel Request</button>}
          {friendshipStatus === 'accepted' && (
            <>
              <button onClick={() => navigate(`/messages/${userId}`)} className="w-full bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded text-sm font-semibold">Message</button>
              <button onClick={handleFriendAction} className="w-full bg-red-100 text-red-700 hover:bg-red-200 px-6 py-2 rounded text-sm font-semibold">Unfriend</button>
            </>
          )}
          {friendshipStatus === 'pending_incoming' && (
            <>
              <button onClick={handleAccept} className="w-full bg-blue-600 text-white px-6 py-2 rounded text-sm font-semibold">Accept Request</button>
              <button onClick={handleDecline} className="w-full bg-gray-200 text-gray-800 px-6 py-2 rounded text-sm font-semibold">Decline Request</button>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <h2 className="text-xl font-bold px-2">{profile.name}'s Posts</h2>
        {posts.map(post => <PostCard key={post._id} post={post} onUpdate={fetchProfile} hideNavigation={true} />)}
        {posts.length === 0 && <p className="text-gray-500 px-2 text-center">No posts to show.</p>}
      </div>
    </div>
  );
}