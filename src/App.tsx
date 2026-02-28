import { Routes, Route } from 'react-router-dom';
import Root from './pages/Root';
import Login from './pages/Login';
import Register from './pages/Register';
import SetupProfile from './pages/SetupProfile';
import HomeFeed from './pages/HomeFeed';
import MyProfile from './pages/MyProfile';
import EditProfile from './pages/EditProfile';
import UserProfile from './pages/UserProfile';
import CreatePost from './pages/CreatePost';
import EditPost from './pages/EditPost';
import PostDetail from './pages/PostDetail';
import Friends from './pages/Friends';
import MessagesList from './pages/MessagesList';
import Conversation from './pages/Conversation';
import Settings from './pages/Settings';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Root />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Protected routes that do NOT require a completed profile to view (onboarding) */}
      <Route path="/setup-profile" element={
        <ProtectedRoute requireProfile={false}>
          <SetupProfile />
        </ProtectedRoute>
      } />
      
      {/* Main App Routes - Require authentication AND a completed profile */}
      <Route element={<ProtectedRoute requireProfile={true}><Layout /></ProtectedRoute>}>
        <Route path="/feed" element={<HomeFeed />} />
        <Route path="/profile" element={<MyProfile />} />
        <Route path="/profile/edit" element={<EditProfile />} />
        <Route path="/profiles/:userId" element={<UserProfile />} />
        <Route path="/posts/new" element={<CreatePost />} />
        <Route path="/posts/:postId/edit" element={<EditPost />} />
        <Route path="/posts/:postId" element={<PostDetail />} />
        <Route path="/friends" element={<Friends />} />
        <Route path="/messages" element={<MessagesList />} />
        <Route path="/messages/:userId" element={<Conversation />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;