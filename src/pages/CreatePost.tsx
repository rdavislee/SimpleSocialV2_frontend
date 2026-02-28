import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { media, posts as postsApi } from '../lib/api-client';

export default function CreatePost() {
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      return setError('An image is required to post.');
    }
    setLoading(true);
    setError('');
    try {
      const uploadRes = await media.upload(file);
      const res = await postsApi.create({ imageUrl: uploadRes.url, caption }) as any;
      navigate('/profile', { state: { newPost: res.post } });
    } catch (e) {
      setError('Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Create a New Post</h1>
      {error && <div className="text-red-500 bg-red-50 p-3 rounded text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative">
          <input 
            type="file" 
            accept="image/*" 
            onChange={e => setFile(e.target.files?.[0] || null)} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
            required 
          />
          {file ? (
            <span className="font-semibold text-blue-600">{file.name}</span>
          ) : (
            <span className="text-gray-500 font-medium">Click or drag an image here to upload</span>
          )}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">Caption (Optional)</label>
          <textarea 
            className="w-full border p-3 rounded" 
            placeholder="Write something about this photo..." 
            value={caption} 
            onChange={e => setCaption(e.target.value)} 
            rows={4} 
            maxLength={2200} 
          />
        </div>
        <div className="flex gap-4 mt-2">
          <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white px-4 py-3 rounded font-bold disabled:opacity-50">
            {loading ? 'Posting...' : 'Share Post'}
          </button>
          <button type="button" onClick={() => navigate('/feed')} className="flex-1 bg-gray-200 text-gray-800 px-4 py-3 rounded font-bold">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}