import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { messaging as messagingApi, media } from '../lib/api-client';
import { Message, Profile } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';
import { getMediaUrl } from '../lib/api';

export default function Conversation() {
  const { userId } = useParams();
  const { profile: myProfile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    if (!userId) return;
    try {
      const res = await messagingApi.getMessages(userId) as any;
      const items = res.messages || [];
      items.sort((a: Message, b: Message) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      setMessages(items);
    } catch (e) {}
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [userId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || (!text.trim() && !file)) return;
    setSending(true);
    try {
      let photoUrl;
      if (file) {
        const upRes = await media.upload(file);
        photoUrl = upRes.url;
      }
      await messagingApi.send(userId, { text, photoUrl });
      setText('');
      setFile(null);
      await fetchMessages();
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (messageId: string) => {
    if(!confirm("Delete this message?")) return;
    try {
      await messagingApi.delete(messageId);
      await fetchMessages();
    } catch (e) {}
  };

  return (
    <div className="bg-white border rounded-lg shadow-sm flex flex-col" style={{ height: 'calc(100vh - 120px)' }}>
      <div className="p-4 border-b flex items-center gap-4 font-bold bg-white rounded-t-lg z-10 shrink-0 shadow-sm">
        <Link to="/messages" className="text-blue-600 hover:text-blue-800 text-lg flex items-center justify-center w-8 h-8 rounded-full bg-blue-50">←</Link>
        <span className="text-lg">Chat</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-gray-50" ref={scrollRef}>
        {messages.map(m => {
          const isMe = m.sender?.userId === myProfile?.userId;
          return (
            <div key={m._id} className={`flex flex-col max-w-[80%] md:max-w-[70%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}>
              <div className={`p-3 rounded-2xl ${isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white border text-gray-800 rounded-tl-none shadow-sm'}`}>
                {m.content.photoUrl && <img src={getMediaUrl(m.content.photoUrl)} className="max-w-full rounded mb-2 max-h-60 object-cover" />}
                {m.content.text && <p className="whitespace-pre-wrap break-words text-[15px]">{m.content.text}</p>}
              </div>
              <div className="flex gap-2 text-[11px] text-gray-400 mt-1 font-medium px-1">
                <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {isMe && <button onClick={() => handleDelete(m._id)} className="text-red-400 hover:text-red-600">Delete</button>}
              </div>
            </div>
          );
        })}
        {messages.length === 0 && <p className="text-center text-gray-400 my-auto pb-10">Start the conversation!</p>}
      </div>
      <form onSubmit={handleSend} className="p-3 border-t bg-white flex items-end gap-2 shrink-0 rounded-b-lg">
        <div className="relative shrink-0 flex items-center justify-center mb-1">
          <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" title="Upload Image" onChange={e => setFile(e.target.files?.[0] || null)} />
          <div className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${file ? 'bg-green-100 text-green-600' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}>
            📷
          </div>
        </div>
        <textarea className="flex-1 border rounded-xl px-4 py-3 text-sm max-h-32 min-h-[44px] resize-none bg-gray-50 focus:bg-white transition-colors" placeholder={file ? "Add a message (optional)..." : "Type a message..."} value={text} onChange={e => setText(e.target.value)} rows={1} maxLength={2000} onKeyDown={e => { if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); handleSend(e); } }} />
        <button type="submit" disabled={sending || (!text.trim() && !file)} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-3 text-sm font-bold transition-colors disabled:opacity-50 shrink-0 mb-0.5">
          {sending ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
}