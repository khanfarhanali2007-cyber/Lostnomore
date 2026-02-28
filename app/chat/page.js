'use client';

import { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { getDemoUser } from '@/lib/demoAuth';

export default function Chat() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Check auth state and load messages
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      const demo = getDemoUser();
      const activeUser = currentUser || demo || null;
      setUser(activeUser);

      if (!activeUser) {
        setMessages([]);
        setLoading(false);
        return;
      }

      const uid = activeUser.uid || `demo:${(activeUser.email || 'unknown').replace(/@/g, '_')}`;

      // Subscribe to messages where current user is sender or recipient
      const qFrom = query(
        collection(db, 'messages'),
        where('fromUserId', '==', uid)
      );
      const qTo = query(
        collection(db, 'messages'),
        where('toUserId', '==', uid)
      );

      const unsubFrom = onSnapshot(qFrom, (snap) => {
        const msgs = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setMessages((prev) => {
          // merge keeping unique ids
          const map = new Map(prev.map(m => [m.id, m]));
          msgs.forEach(m => map.set(m.id, m));
          const merged = Array.from(map.values()).sort((a,b)=> {
            const ta = a.createdAt && a.createdAt.seconds ? a.createdAt.seconds : 0;
            const tb = b.createdAt && b.createdAt.seconds ? b.createdAt.seconds : 0;
            return tb - ta;
          });
          return merged;
        });
        setLoading(false);
      });

      const unsubTo = onSnapshot(qTo, (snap) => {
        const msgs = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setMessages((prev) => {
          const map = new Map(prev.map(m => [m.id, m]));
          msgs.forEach(m => map.set(m.id, m));
          const merged = Array.from(map.values()).sort((a,b)=> {
            const ta = a.createdAt && a.createdAt.seconds ? a.createdAt.seconds : 0;
            const tb = b.createdAt && b.createdAt.seconds ? b.createdAt.seconds : 0;
            return tb - ta;
          });
          return merged;
        });
        setLoading(false);
      });

      return () => { unsubFrom(); unsubTo(); };
    });

    return () => unsubscribe();
  }, []);

  if (!user) {
    return (
      <div className="p-10 max-w-2xl mx-auto card">
        <h2 className="text-2xl mb-4 text-black">Messages</h2>
        <p className="text-red-600 font-semibold">
          Please log in to view your messages.
        </p>
        <a href="/login" className="text-blue-600 underline mt-2 inline-block">
          Go to Login
        </a>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-10 max-w-2xl mx-auto card">
        <p className="text-gray-600">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="p-10 max-w-2xl mx-auto card">
      <h2 className="text-2xl mb-2 text-black font-semibold">Messages</h2>
      <p className="text-sm text-gray-600 mb-4">
        Logged in as: {user.displayName}
      </p>

      {messages.length === 0 ? (
        <div className="text-center text-gray-600 py-8">
          <p>No messages yet. Search for documents to contact other users!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-gray-100 p-4 rounded-lg border-l-4 border-blue-500"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold text-black">
                    To: {msg.toUserName || msg.toUserEmail}
                  </p>
                  <p className="text-xs text-gray-600">
                    Document ID: {msg.documentId}
                  </p>
                </div>
                {msg.createdAt && (
                  <p className="text-xs text-gray-500">
                    {new Date(msg.createdAt.seconds * 1000).toLocaleDateString()}
                  </p>
                )}
              </div>
              <p className="text-gray-800 bg-white p-3 rounded border">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 text-center">
        <a
          href="/search"
          className="inline-block bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
        >
          Search Documents
        </a>
      </div>
    </div>
  );
}