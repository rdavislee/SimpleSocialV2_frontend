import { useState } from 'react';
import { Link } from 'react-router-dom';
import { auth } from '../lib/api-client';
import { setAuthToken } from '../lib/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await auth.login({ email, password }) as any;
      setAuthToken(res.accessToken);
      if (res.refreshToken) {
        localStorage.setItem('refreshToken', res.refreshToken);
      }
      window.location.href = '/';
    } catch (err: any) {
      setError('Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm flex flex-col gap-4">
        <h1 className="text-3xl font-bold mb-4 text-center">Log In</h1>
        {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">{error}</div>}
        <input className="border p-3 rounded" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="border p-3 rounded" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded font-bold transition-colors mt-2" type="submit">Log In</button>
        <Link to="/register" className="text-blue-500 text-sm text-center mt-2 hover:underline">Don't have an account? Register</Link>
      </form>
    </div>
  );
}