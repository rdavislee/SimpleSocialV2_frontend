import { useEffect, useState } from 'react';
import { friends as friendsApi, users as usersApi } from '../lib/api-client';
import { Profile } from '../lib/types';
import { Link, useNavigate } from 'react-router-dom';
import { getMediaUrl } from '../lib/api';

export default function Friends() {
  const [friendsList, setFriendsList] = useState<Profile[]>([]);
  const [incoming, setIncoming] = useState<Profile[]>([]);
  const [outgoing, setOutgoing] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Profile[]>([]);
  const navigate = useNavigate();

  const fetchAll = async () => {
    try {
      const [fRes, iRes, oRes] = await Promise.all([
        friendsApi.getFriends() as any,
        friendsApi.getIncoming() as any,
        friendsApi.getOutgoing() as any
      ]);
      setFriendsList(fRes.friends || []);
      setIncoming(iRes.requests || []);
      setOutgoing(oRes.requests || []);
    } catch (e) {}
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    try {
      const res = await usersApi.searchProfiles(searchQuery) as any;
      setSearchResults(res.profiles || []);
    } catch (e) {}
  };

  const acceptRequest = async (userId: string) => {
    await friendsApi.acceptRequest(userId);
    fetchAll();
  };

  const declineRequest = async (userId: string) => {
    await friendsApi.declineRequest(userId);
    fetchAll();
  };

  const ProfileRow = ({ profile, action }: { profile: Profile, action?: React.ReactNode }) => (
    <div className="flex justify-between items-center p-3 border-b last:border-0 hover:bg-gray-50 transition-colors">
      <Link to={`/profiles/${profile.userId}`} className="flex items-center gap-3 flex-1 overflow-hidden">
        <img src={profile.profilePictureUrl ? getMediaUrl(profile.profilePictureUrl) : 'https://via.placeholder.com/40'} className="w-12 h-12 rounded-full object-cover border" />
        <div className="flex flex-col truncate">
          <span className="font-bold text-[15px] truncate">{profile.name}</span>
          <span className="text-gray-500 text-sm truncate">@{profile.username}</span>
        </div>
      </Link>
      <div className="ml-4 shrink-0">{action}</div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center px-1">
        <button onClick={() => navigate('/feed')} className="text-blue-600 hover:underline text-sm font-semibold">← Go to Home</button>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="font-bold text-xl mb-4">Find Friends</h2>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input type="text" className="flex-1 border p-3 rounded" placeholder="Search by name or username..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded font-bold transition-colors">Search</button>
        </form>
        {searchResults.length > 0 && (
          <div className="flex flex-col mt-4 border-t pt-2">
            {searchResults.map(p => <ProfileRow key={p._id} profile={p} action={<button onClick={() => navigate(`/profiles/${p.userId}`)} className="text-blue-600 font-semibold text-sm bg-blue-50 px-3 py-1 rounded">View Profile</button>} />)}
          </div>
        )}
      </div>

      {incoming.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="font-bold text-xl mb-4 text-blue-600">Friend Requests</h2>
          <div className="flex flex-col">
            {incoming.map(p => (
              <ProfileRow key={p._id} profile={p} action={
                <div className="flex gap-2">
                  <button onClick={() => acceptRequest(p.userId)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-bold rounded">Accept</button>
                  <button onClick={() => declineRequest(p.userId)} className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 text-sm font-bold rounded">Decline</button>
                </div>
              } />
            ))}
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="font-bold text-xl mb-4">My Friends</h2>
        <div className="flex flex-col">
          {friendsList.map(p => <ProfileRow key={p._id} profile={p} />)}
          {friendsList.length === 0 && <p className="text-gray-500 italic mt-2">You haven't added any friends yet.</p>}
        </div>
      </div>

      {outgoing.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border opacity-75">
          <h2 className="font-bold text-lg mb-4">Sent Requests</h2>
          <div className="flex flex-col">
            {outgoing.map(p => <ProfileRow key={p._id} profile={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}