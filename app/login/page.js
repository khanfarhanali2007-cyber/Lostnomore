'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { setDemoUser, clearDemoUser } from '@/lib/demoAuth';

export default function Login() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      // Redirect to home after successful login
      setTimeout(() => router.push('/'), 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      // try firebase sign out if available
      try { await signOut(auth); } catch (e) {}
      clearDemoUser();
      setUser(null);
    } catch (err) {
      setError(err.message);
    }
  };

  if (user) {
    return (
      <div className="p-10 max-w-md mx-auto white-card card">
        <h2 className="text-2xl mb-4 text-black">Welcome, {user.displayName}!</h2>
        <p className="text-sm text-gray-600 mb-4">Email: {user.email}</p>
        {user.photoURL && (
          <img src={user.photoURL} alt={user.displayName} className="w-16 h-16 rounded-full mb-4" />
        )}
        <button
          onClick={handleLogout}
          className="w-full bg-red-500 px-4 py-2 rounded text-white hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="p-10 max-w-md mx-auto white-card card">
      <h2 className="text-2xl mb-4 text-black">Login</h2>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full bg-blue-500 px-4 py-2 rounded text-white hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? 'Signing in...' : '🔐 Sign in with Google'}
      </button>

      <div className="my-4 text-center">or</div>

      <div className="space-y-2">
        <p className="text-sm text-gray-700">Use demo login (no external auth)</p>
        <DemoLoginForm setUser={setUser} />
      </div>

      <p className="text-xs text-gray-600 mt-4 text-center">
        By logging in, you agree to our platform terms and community guidelines.
      </p>
    </div>
  );
}

function DemoLoginForm({ setUser }) {
  const [email, setEmail] = useState('khanfarhanali2007@gmail.com');
  const [name, setName] = useState('Demo User');
  const [note, setNote] = useState('');

  const handleDemo = () => {
    // Do NOT use or store any real password here. This is a local demo mode only.
    const user = { displayName: name, email };
    try {
      setDemoUser(user);
      setUser(user);
      setNote('Logged in locally as demo user');
      setTimeout(() => setNote(''), 3000);
    } catch (e) {
      setNote('Could not set demo user');
    }
  };

  return (
    <div>
      <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2 mb-2" />
      <input value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 mb-2" />
      <button onClick={handleDemo} className="w-full bg-gray-700 text-white px-4 py-2 rounded">Login as demo</button>
      {note && <div className="text-sm text-green-600 mt-2">{note}</div>}
    </div>
  );
}