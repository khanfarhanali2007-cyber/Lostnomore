# LostNoMore - Full-Stack Setup Guide

This document explains how to set up and run the full-fledged LostNoMore application with real authentication and database functionality.

## Features Implemented

✅ **Google OAuth Login** - Users can sign in with their Gmail account  
✅ **Document Reporting** - Users can report lost/found documents to a real database  
✅ **Real Search** - Search for documents across the database  
✅ **Real Messaging** - Contact other users about documents  
✅ **User Dashboard** - View your reports and messages  
✅ **Responsive Design** - Works on desktop and mobile  

## Prerequisites

- Node.js 18+ installed
- A Google account for testing
- A Firebase project (free tier)

## Setup Steps

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create Project" and name it "LostNoMore"
3. Disable Google Analytics (optional)
4. Wait for the project to be created

### 2. Enable Authentication

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Click **Google** and enable it
3. Add your email as a test user (for local development)
4. Save changes

### 3. Create a Firestore Database

1. Go to **Firestore Database**
2. Click **Create Database**
3. Start in **Test Mode** (for development)
4. Choose the nearest region (e.g., us-central1)
5. Wait for database to be created

### 4. Get Your Firebase Config

1. Go to **Project Settings** (gear icon)
2. Under "Your apps" section, click **Web** if not already added
3. Copy your Firebase config object (the one with apiKey, projectId, etc.)

### 5. Update Environment Variables

Edit `.env.local` in the project root and replace the values:

```
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

Example:
```
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDxYMfRjaDMEeA8X9M3K_z5Lz3jK1Z5m2o
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=lostnomore-abc123.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=lostnomore-abc123
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=lostnomore-abc123.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

### 6. Install Dependencies

```powershell
npm install
```

### 7. Run the Development Server

```powershell
npm run dev
```

Visit `http://localhost:3000` and test the application.

## Using the Application

### First Time Setup

1. **Go to Login** (`/login`)
   - Click "Sign in with Google"
   - Authorize the app with your Google account

2. **Report a Document** (`/report`)
   - Fill in the form (Type, Document Type, Location, Description)
   - Click "Submit Report"
   - Your report is now in the database

3. **Search Documents** (`/search`)
   - Type a document type (e.g., "Aadhaar", "PAN") in the search box
   - View all matching reports
   - Click "Contact" to send a message to the reporter

4. **View Messages** (`/chat`)
   - See all messages you've sent
   - Each message shows the recipient and document ID
   - Messages are sorted by date

## Database Schema

### `documents` Collection
```javascript
{
  type: string,              // "Lost" or "Found"
  documentType: string,      // e.g., "Aadhaar Card"
  location: string,          // Where lost/found
  description: string,       // Additional details
  reportedBy: string,        // User email
  reporterName: string,      // User display name
  reporterId: string,        // User UID
  createdAt: timestamp       // Date reported
}
```

### `messages` Collection
```javascript
{
  fromUserId: string,        // Sender UID
  fromUserEmail: string,     // Sender email
  fromUserName: string,      // Sender display name
  toUserId: string,          // Recipient UID
  toUserEmail: string,       // Recipient email
  documentId: string,        // Reference to document
  message: string,           // Message content
  createdAt: timestamp       // Date sent
}
```

## Troubleshooting

### "Firebase is not initialized"
- Make sure `.env.local` has all correct Firebase credentials
- Restart the dev server after adding credentials

### "Access denied" when submitting forms
- Switch Firestore rules from "Test Mode" to "Production Mode"
- Or add custom rules allowing authenticated users:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### "Sign-in with Google failed"
- Ensure Google OAuth is enabled in Firebase Console
- Check that your domain is whitelisted (localhost:3000 is allowed by default)

## Next Steps

- Customize styling and branding
- Add email notifications
- Implement document verification system
- Add user profiles and reputation system
- Deploy to Vercel or Firebase Hosting

## Support

For Firebase documentation: https://firebase.google.com/docs
