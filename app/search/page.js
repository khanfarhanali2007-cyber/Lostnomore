'use client';

import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { getDemoUser } from '@/lib/demoAuth';

export default function Search() {
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [message, setMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  // Check auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) setUser(currentUser);
      else {
        const demo = getDemoUser();
        if (demo) setUser(demo);
        else setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchTerm.trim()) {
      setDocuments([]);
      return;
    }

    setLoading(true);
    try {
      // Firestore string range queries are finicky for substring matching
      // For small datasets we fetch all documents and filter client-side
      const querySnapshot = await getDocs(collection(db, 'documents'));
      const results = querySnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((d) => {
          const q = searchTerm.trim().toLowerCase();
          const docType = (d.documentType || d.document || '').toLowerCase();
          const location = (d.location || '').toLowerCase();
          const desc = (d.description || '').toLowerCase();
          return (
            docType.includes(q) ||
            location.includes(q) ||
            desc.includes(q)
          );
        });

      setDocuments(results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContact = async () => {
    if (!user) {
      alert('Please log in to contact.');
      return;
    }

    if (!selectedDoc || !message.trim()) {
      alert('Please select a document and enter a message.');
      return;
    }

    setSendingMessage(true);
    try {
      const fromUserId = user.uid || `demo:${(user.email || 'unknown').replace(/@/g, '_')}`;
      const fromUserEmail = user.email || 'demo@local';
      const fromUserName = user.displayName || user.name || 'Demo User';
      const toUserId = selectedDoc.reporterId || `unknown_reporter`;
      const toUserEmail = selectedDoc.reportedBy || 'unknown@local';

      await addDoc(collection(db, 'messages'), {
        fromUserId,
        fromUserEmail,
        fromUserName,
        toUserId,
        toUserEmail,
        documentId: selectedDoc.id,
        message: message,
        createdAt: serverTimestamp(),
      });

      setMessage('');
      setSelectedDoc(null);
      alert('Message sent successfully!');
    } catch (error) {
      alert('Error sending message: ' + error.message);
    } finally {
      setSendingMessage(false);
    }
  };

  return (
    <div className="p-10 card bg-documents">
      <h2 className="text-2xl mb-4 text-white font-semibold">Search Documents</h2>

      {user && (
        <p className="text-sm text-white mb-4">
          Logged in as: <span className="font-semibold">{user.displayName}</span>
        </p>
      )}

      <form onSubmit={handleSearch} className="mb-4">
        <div className="search mb-4">
          <div className="search-icon" />
          <input
            type="search"
            placeholder=""
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn">
            Search
          </button>
        </div>
      </form>

      {loading && <p className="text-white">Searching...</p>}

      {documents.length > 0 ? (
        <>
          <h3 className="text-xl mb-2 text-white font-semibold">Results ({documents.length})</h3>
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-idcard id-card mb-3 flex justify-between items-center cursor-pointer hover:opacity-80"
              onClick={() => setSelectedDoc(doc)}
            >
              <div>
                <div className="font-semibold text-white">
                  {doc.type}: {doc.documentType}
                </div>
                <div className="text-sm text-white opacity-90">
                  📍 {doc.location}
                </div>
                <div className="text-sm text-white opacity-75">
                  Reported by: {doc.reporterName}
                </div>
                {doc.description && (
                  <div className="text-xs text-white opacity-80 mt-1">
                    {doc.description.substring(0, 60)}...
                  </div>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDoc(doc);
                }}
                className="btn text-sm"
              >
                Contact
              </button>
            </div>
          ))}
        </>
      ) : searchTerm && !loading ? (
        <p className="text-white text-center">No documents found. Try a different search.</p>
      ) : null}

      {selectedDoc && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-2 text-black">
              {selectedDoc.type}: {selectedDoc.documentType}
            </h3>
            <p className="text-gray-700 mb-2">
              <strong>Location:</strong> {selectedDoc.location}
            </p>
            <p className="text-gray-700 mb-2">
              <strong>Description:</strong> {selectedDoc.description}
            </p>
            <p className="text-gray-700 mb-4">
              <strong>Reported by:</strong> {selectedDoc.reporterName} ({selectedDoc.reportedBy})
            </p>

            {user && user.uid !== selectedDoc.reporterId ? (
              <>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter your message..."
                  className="w-full p-2 border rounded mb-2 text-black"
                  rows="3"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleContact}
                    disabled={sendingMessage}
                    className="flex-1 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
                  >
                    {sendingMessage ? 'Sending...' : 'Send Message'}
                  </button>
                  <button
                    onClick={() => setSelectedDoc(null)}
                    className="flex-1 bg-gray-300 text-black px-4 py-2 rounded hover:bg-gray-400"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center text-gray-600 text-sm mb-2">
                This is your report
              </div>
            )}

            {!user && (
              <p className="text-center text-red-600 text-sm mb-2">
                <a href="/login" className="underline">
                  Log in
                </a>{' '}
                to contact
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}