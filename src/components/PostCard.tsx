import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Post } from '../lib/types';
import { getMediaUrl } from '../lib/api';
import { posts as postsApi } from '../lib/api-client';

export default function PostCard({ post, onUpdate, hideNavigation = false }: { post: Post, onUpdate: (data?: any) => void, hideNavigation?: boolean }) {
  const [isLiked, setIsLiked] = useState(post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount);

  useEffect(() => {
    setIsLiked(post.isLiked);
    setLikeCount(post.likeCount);
  }, [post.isLiked, post.likeCount]);

  const handleLike = async () => {
    const originalLiked = isLiked;
    const originalCount = likeCount;
    const newLiked = !originalLiked;
    const newCount = originalLiked ? originalCount - 1 : originalCount + 1;

    setIsLiked(newLiked);
    setLikeCount(newCount);
    onUpdate({ isLiked: newLiked, likeCount: newCount });

    try {
      if (originalLiked) {
        await postsApi.unlike(post._id);
      } else {
        await postsApi.like(post._id);
      }
    } catch (e) {
      setIsLiked(originalLiked);
      setLikeCount(originalCount);
      onUpdate({ isLiked: originalLiked, likeCount: originalCount });
    }
  };

  return (
    <div className="bg-white border rounded-lg overflow-hidden shadow-sm">
      <div className="p-3 flex items-center gap-2">
        <img 
          src={post.author?.profilePictureUrl ? getMediaUrl(post.author.profilePictureUrl) : 'https://via.placeholder.com/40'} 
          alt="Avatar" 
          className="w-8 h-8 rounded-full object-cover" 
        />
        <span className="font-semibold text-sm">
          {post.author?.username || 'Unknown User'}
        </span>
      </div>
      {!hideNavigation ? (
        <Link to={`/posts/${post._id}`}>
          <img 
            src={getMediaUrl(post.content.imageUrl)} 
            alt="Post content" 
            className="w-full h-auto max-h-[600px] object-cover bg-gray-100" 
          />
        </Link>
      ) : (
        <img 
          src={getMediaUrl(post.content.imageUrl)} 
          alt="Post content" 
          className="w-full h-auto max-h-[600px] object-cover bg-gray-100" 
        />
      )}
      <div className="p-3 flex flex-col gap-2">
        <div className="flex gap-4">
          <button onClick={handleLike} className={`text-xl font-bold ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-300'}`}>
            {isLiked ? '♥' : '♡'} <span className="text-sm font-normal">{likeCount}</span>
          </button>
          {!hideNavigation ? (
            <Link to={`/posts/${post._id}`} className="text-gray-500 text-xl font-bold hover:text-gray-700">
              💬 <span className="text-sm font-normal">{post.commentCount}</span>
            </Link>
          ) : (
            <span className="text-gray-500 text-xl font-bold">
              💬 <span className="text-sm font-normal">{post.commentCount}</span>
            </span>
          )}
        </div>
        {post.content.caption && (
          <p className="text-sm break-words">
            <span className="font-semibold mr-2">{post.author?.username}</span>
            {post.content.caption}
          </p>
        )}
      </div>
    </div>
  );
}