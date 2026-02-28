import { Link, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-14">
      <nav className="fixed top-0 left-0 right-0 h-14 bg-white border-b flex items-center justify-between px-4 z-50">
        <Link to="/feed" className="font-bold text-xl text-blue-600">SimpleSocial</Link>
        <div className="flex gap-4 items-center text-sm font-semibold">
          <Link to="/feed" className="hover:text-blue-500">Feed</Link>
          <Link to="/friends" className="hover:text-blue-500">Friends</Link>
          <Link to="/messages" className="hover:text-blue-500">Messages</Link>
          <Link to="/profile" className="hover:text-blue-500">Profile</Link>
        </div>
      </nav>
      <main className="flex-1 w-full max-w-2xl mx-auto p-4 flex flex-col gap-4">
        <Outlet />
      </main>
    </div>
  );
}