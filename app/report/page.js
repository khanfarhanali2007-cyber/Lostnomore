'use client';

import { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { getDemoUser } from '@/lib/demoAuth';

export default function Report() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    type: 'Lost',
    documentType: '',
    location: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Check auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        const demo = getDemoUser();
        if (demo) setUser(demo);
        else setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setError('Please log in to submit a report.');
      return;
    }

    if (!formData.documentType || !formData.location) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Add document to Firestore
      const reporterId = user.uid || `demo:${(user.email || 'unknown').replace(/@/g, '_')}`;
      const reporterName = user.displayName || user.name || 'Demo User';
      const reportedBy = user.email || 'demo@local';

      const docRef = await addDoc(collection(db, 'documents'), {
        type: formData.type,
        documentType: formData.documentType,
        location: formData.location,
        description: formData.description,
        reportedBy,
        reporterName,
        reporterId,
        createdAt: serverTimestamp(),
      });

      setSuccess(`Report submitted successfully! Report ID: ${docRef.id}`);
      setFormData({
        type: 'Lost',
        documentType: '',
        location: '',
        description: '',
      });
    } catch (err) {
      setError(`Error submitting report: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-10 max-w-lg mx-auto report-hero">
        <h2 className="text-2xl mb-4">Report Document</h2>
        <p className="text-red-600 font-semibold">
          Please log in first to submit a report.
        </p>
        <a href="/login" className="text-blue-600 underline mt-2 inline-block">
          Go to Login
        </a>
      </div>
    );
  }

  return (
    <div className="p-10 max-w-lg mx-auto report-hero">
      <h2 className="text-2xl mb-4">Report Document</h2>
      <p className="text-sm text-gray-700 mb-4">
        Logged in as: <span className="font-semibold">{user.displayName}</span>
      </p>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 text-green-700 p-3 rounded mb-4 text-sm">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
          className="w-full p-2 mb-2"
        >
          <option>Lost</option>
          <option>Found</option>
        </select>

        <input
          type="text"
          name="documentType"
          placeholder="Document type (e.g., Aadhaar, PAN, Driving License)"
          value={formData.documentType}
          onChange={handleChange}
          className="w-full p-2 mb-2"
          required
        />

        <input
          type="text"
          name="location"
          placeholder="Location where lost/found"
          value={formData.location}
          onChange={handleChange}
          className="w-full p-2 mb-2"
          required
        />

        <textarea
          name="description"
          placeholder="Description (any identifying details, date, etc.)"
          value={formData.description}
          onChange={handleChange}
          className="w-full p-2 mb-4"
          rows="4"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-500 px-4 py-2 rounded text-white hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Report'}
        </button>
      </form>
    </div>
  );
}