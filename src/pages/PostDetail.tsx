import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { posts as postsApi, comments as commentsApi } from '../lib/api-client';
import { Post, Comment } from '../lib/types';
import { getMediaUrl } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function PostDetail() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const fetchData = async () => {
    if (!postId) return;
    try {
      const pRes = await postsApi.getPost(postId) as any;
      setPost(pRes.post);
      const cRes = await commentsApi.getForPost(postId) as any;
      const cmts = cRes.comments || [];
      cmts.sort((a: Comment, b: Comment) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      setCommentsList(cmts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [postId]);

  const handleLike = async () => {
    if (!post) return;
    const originalPost = { ...post };
    const newIsLiked = !post.isLiked;
    const newLikeCount = newIsLiked ? post.likeCount + 1 : post.likeCount - 1;
    setPost({ ...post, isLiked: newIsLiked, likeCount: newLikeCount });
    try {
      if (originalPost.isLiked) {
        await postsApi.unlike(post._id);
      } else {
        await postsApi.like(post._id);
      }
    } catch (e) {
      setPost(originalPost);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !postId) return;
    try {
      await commentsApi.create(postId, { content: commentText });
      setCommentText('');
      await fetchData();
    } catch (e) {}
  };

  const handleEditComment = async (commentId: string) => {
    if (!editingText.trim()) return;
    try {
      await commentsApi.update(commentId, { content: editingText });
      setEditingCommentId(null);
      await fetchData();
    } catch (e) {}
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await commentsApi.delete(commentId);
      await fetchData();
    } catch (e) {}
  };

  if (loading) return <div className="p-4 text-center">Loading post...</div>;
  if (!post) return <div className="p-4 text-center text-red-500">Post not found</div>;

  const isMyPost = profile && post.author?.userId === profile.userId;

  return (
    <div className="bg-white border rounded-lg overflow-hidden shadow-sm flex flex-col gap-0">
      <div className="p-4 flex items-center justify-between border-b bg-gray-50">
        <div className="flex items-center gap-3">
          <Link to={`/profiles/${post.author?.userId}`}>
            <img src={post.author?.profilePictureUrl ? getMediaUrl(post.author.profilePictureUrl) : 'https://via.placeholder.com/40'} alt="Avatar" className="w-10 h-10 rounded-full object-cover border" />
          </Link>
          <Link to={`/profiles/${post.author?.userId}`} className="font-bold text-lg hover:underline">{post.author?.username}</Link>
        </div>
        <button onClick={() => navigate('/feed')} className="text-sm bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded font-semibold text-gray-800">Go to Home</button>
      </div>
      <img src={getMediaUrl(post.content.imageUrl)} alt="Post" className="w-full h-auto object-contain max-h-[70vh] bg-black" />
      <div className="p-4 flex flex-col gap-3 border-b">
        <button onClick={handleLike} className={`self-start text-2xl font-bold flex items-center gap-2 ${post.isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-300'}`}>
          {post.isLiked ? '♥' : '♡'} <span className="text-lg font-normal">{post.likeCount} Likes</span>
        </button>
        {post.content.caption && (
          <p className="text-[15px]"><span className="font-bold mr-2">{post.author?.username}</span> {post.content.caption}</p>
        )}
        <p className="text-xs text-gray-400 mt-1">{new Date(post.createdAt).toLocaleString()}</p>
      </div>
      <div className="p-4 flex flex-col gap-4 bg-gray-50 max-h-80 overflow-y-auto">
        {commentsList.map(c => (
          <div key={c._id} className="flex flex-col text-sm border-b pb-2 last:border-0 last:pb-0">
            <div className="flex justify-between items-start">
              {editingCommentId === c._id ? (
                <div className="flex-1 mr-4">
                  <textarea className="w-full border rounded p-2 text-sm" value={editingText} onChange={e => setEditingText(e.target.value)} maxLength={500} />
                  <div className="flex gap-2 mt-1">
                    <button onClick={() => handleEditComment(c._id)} className="text-blue-600 font-bold text-xs">Save</button>
                    <button onClick={() => setEditingCommentId(null)} className="text-gray-500 font-bold text-xs">Cancel</button>
                  </div>
                </div>
              ) : (
                <p className="break-words mr-4"><span className="font-bold mr-2">{c.author?.username}</span> {c.content}</p>
              )}
              {profile && c.author?.userId === profile.userId && !editingCommentId && (
                <div className="flex gap-2">
                  <button onClick={() => { setEditingCommentId(c._id); setEditingText(c.content); }} className="text-blue-400 hover:text-blue-600 text-xs font-semibold shrink-0">Edit</button>
                  <button onClick={() => handleDeleteComment(c._id)} className="text-red-400 hover:text-red-600 text-xs font-semibold shrink-0">Delete</button>
                </div>
              )}
            </div>
            <span className="text-xs text-gray-400 mt-1">{new Date(c.createdAt).toLocaleDateString()}</span>
          </div>
        ))}
        {commentsList.length === 0 && <p className="text-gray-400 text-sm italic">No comments yet. Be the first to comment!</p>}
      </div>
      <form onSubmit={handleAddComment} className="p-3 border-t flex gap-2 bg-white">
        <input type="text" className="flex-1 border rounded-full px-4 py-2 text-sm bg-gray-50 focus:bg-white transition-colors" placeholder="Add a comment..." value={commentText} onChange={e => setCommentText(e.target.value)} maxLength={500} />
        <button type="submit" className="text-blue-600 font-bold px-4 py-2 rounded-full hover:bg-blue-50 transition-colors disabled:opacity-50" disabled={!commentText.trim()}>Post</button>
      </form>
    </div>
  );
}