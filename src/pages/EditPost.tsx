import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { posts as postsApi } from '../lib/api-client';

export default function EditPost() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (postId) {
      postsApi.getPost(postId).then((res: any) => {
        setCaption(res.post.content.caption || '');
        setLoading(false);
      }).catch(() => {
        navigate('/profile');
      });
    }
  }, [postId, navigate]);

  const handleSave = async () => {
    if (!postId) return;
    setSaving(true);
    try {
      await postsApi.update(postId, { caption });
      navigate(`/posts/${postId}`);
    } catch (e) {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!postId) return;
    if (!confirm('Are you absolutely sure you want to delete this post?')) return;
    try {
      await postsApi.delete(postId);
      navigate('/profile');
    } catch (e) {}
  };

  if (loading) return <div className="p-4 text-center">Loading post...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Edit Post</h1>
      <div>
        <label className="block text-sm font-semibold mb-2">Caption</label>
        <textarea className="w-full border p-3 rounded" value={caption} onChange={e => setCaption(e.target.value)} rows={4} maxLength={2200} />
      </div>
      <div className="flex gap-2 mt-2">
        <button onClick={handleSave} disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded font-bold disabled:opacity-50">Save</button>
        <button onClick={handleDelete} className="bg-red-100 text-red-700 hover:bg-red-200 px-6 py-2 rounded font-bold ml-auto">Delete Post</button>
        <button onClick={() => navigate('/profile')} className="bg-gray-200 text-gray-800 px-6 py-2 rounded font-bold">Cancel</button>
      </div>
    </div>
  );
}