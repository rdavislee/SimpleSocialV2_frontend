import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { users as usersApi, media } from '../lib/api-client';
import { useAuth } from '../contexts/AuthContext';

export default function EditProfile() {
  const { profile, updateProfile } = useAuth();
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (profile) {
      setUsername(profile.username);
      setName(profile.name);
      setBio(profile.bio || '');
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      let profilePictureUrl = undefined;
      if (file) {
        const uploadRes = await media.upload(file) as any;
        profilePictureUrl = uploadRes.url;
      }
      const res = await usersApi.updateProfile({ username, name, bio, profilePictureUrl }) as any;
      updateProfile(res.profile);
      navigate('/profile');
    } catch (err: any) {
      setError('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border flex flex-col gap-4">
      <h1 className="text-2xl font-bold mb-2">Edit Profile</h1>
      {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded">{error}</div>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Username</label>
          <input className="w-full border p-2 rounded" type="text" value={username} onChange={e => setUsername(e.target.value)} required minLength={3} maxLength={30} pattern="^[a-zA-Z0-9_]+$" />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Display Name</label>
          <input className="w-full border p-2 rounded" type="text" value={name} onChange={e => setName(e.target.value)} required maxLength={50} />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Bio</label>
          <textarea className="w-full border p-2 rounded" value={bio} onChange={e => setBio(e.target.value)} rows={4} maxLength={160} />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Update Profile Picture</label>
          <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full border p-2 rounded" />
        </div>
        <div className="flex gap-2 mt-4">
          <button className="flex-1 bg-blue-600 text-white p-2 rounded font-bold disabled:opacity-50" type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => navigate('/profile')} className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded font-bold hover:bg-gray-300">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}