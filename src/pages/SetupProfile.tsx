import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { users as usersApi, media } from '../lib/api-client';
import { useAuth } from '../contexts/AuthContext';

export default function SetupProfile() {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { updateProfile } = useAuth();
  const navigate = useNavigate();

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
      const res = await usersApi.createProfile({ username, name, bio, profilePictureUrl }) as any;
      updateProfile(res.profile);
      navigate('/feed');
    } catch (err: any) {
      setError('Failed to create profile. Ensure username is unique and valid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md w-full max-w-md flex flex-col gap-4">
        <h1 className="text-2xl font-bold mb-2 text-center">Set Up Your Profile</h1>
        <p className="text-sm text-gray-500 text-center mb-4">You need a profile to start sharing with friends.</p>
        {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded">{error}</div>}
        
        <label className="text-sm font-semibold">Profile Picture (Optional)</label>
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="border p-2 rounded" />

        <input className="border p-3 rounded" type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required minLength={3} maxLength={30} pattern="^[a-zA-Z0-9_]+$" />
        <input className="border p-3 rounded" type="text" placeholder="Display Name" value={name} onChange={e => setName(e.target.value)} required maxLength={50} />
        <textarea className="border p-3 rounded" placeholder="Bio (Optional)" value={bio} onChange={e => setBio(e.target.value)} rows={3} maxLength={160} />
        
        <button className="bg-blue-600 text-white p-3 rounded font-bold disabled:opacity-50 mt-2" type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}