import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { messaging as messagingApi } from '../lib/api-client';
import { Profile } from '../lib/types';
import { getMediaUrl } from '../lib/api';

export default function MessagesList() {
  const [conversations, setConversations] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    messagingApi.getConversations().then((res: any) => {
      setConversations(res.conversations || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-4 text-center">Loading conversations...</div>;

  return (
    <div className="bg-white border rounded-lg shadow-sm p-0 flex flex-col min-h-[50vh]">
      <div className="p-4 border-b">
        <h1 className="text-2xl font-bold">Messages</h1>
      </div>
      <div className="flex flex-col">
        {conversations.map(p => (
          <Link key={p._id} to={`/messages/${p.userId}`} className="flex items-center gap-4 p-4 hover:bg-gray-50 border-b last:border-0 transition-colors">
            <img src={p.profilePictureUrl ? getMediaUrl(p.profilePictureUrl) : 'https://via.placeholder.com/50'} className="w-14 h-14 rounded-full object-cover border" />
            <div className="flex flex-col">
              <span className="font-bold text-lg">{p.name}</span>
              <span className="text-sm text-gray-500">@{p.username}</span>
            </div>
            <span className="ml-auto text-blue-500 font-bold text-xl">›</span>
          </Link>
        ))}
        {conversations.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <p className="text-lg">No active conversations.</p>
            <p className="text-sm mt-2">Go to a friend's profile to send them a message.</p>
            <Link to="/feed" className="mt-4 inline-block text-blue-600 font-semibold hover:underline">
              Go to Home Feed
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}