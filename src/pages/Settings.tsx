import { users as usersApi, auth as authApi } from '../lib/api-client';
import { clearAuthToken } from '../lib/api';
import { Link } from 'react-router-dom';

export default function Settings() {
  const handleLogout = async () => {
    try {
      const rt = localStorage.getItem('refreshToken');
      if (rt) await authApi.logout({ refreshToken: rt });
    } catch (e) {}
    clearAuthToken();
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you absolutely sure you want to delete your account? This will erase all your posts, friends, messages, and profile data. THIS CANNOT BE UNDONE.')) return;
    try {
      await usersApi.deleteAccount();
      clearAuthToken();
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
    } catch (e) {
      alert('Failed to delete account');
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border flex flex-col gap-6">
      <div className="flex justify-between items-center border-b pb-4">
        <h1 className="text-2xl font-bold">Settings</h1>
        <Link to="/profile" className="text-blue-600 hover:text-blue-500 font-semibold">Go Back</Link>
      </div>
      <div className="flex flex-col gap-4">
        <div className="p-4 bg-gray-50 rounded border">
          <h2 className="font-bold mb-2">Session</h2>
          <p className="text-sm text-gray-500 mb-4">Log out of your current session on this device.</p>
          <button onClick={handleLogout} className="bg-gray-800 hover:bg-gray-900 text-white px-6 py-2 rounded font-bold transition-colors">Log Out</button>
        </div>
        
        <div className="p-4 bg-red-50 rounded border border-red-100">
          <h2 className="font-bold text-red-700 mb-2">Danger Zone</h2>
          <p className="text-sm text-red-600 mb-4">Permanently delete your account and all associated data.</p>
          <button onClick={handleDeleteAccount} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded font-bold transition-colors">Delete Account</button>
        </div>
      </div>
    </div>
  );
}