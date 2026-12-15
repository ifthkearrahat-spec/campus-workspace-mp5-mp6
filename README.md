# Campus Workspace (CSE-2340 Mini Project 5-6)

Campus Workspace is a React Single Page Application built for Software Development I (CSE-2340). It extends the earlier Secure Login Portal and Notes application with institutional email authentication (`ac.bd`), mandatory email verification, protected workspace routes, a dashboard summary, and cloud-persisted personal notes using Cloud Firestore.

## Live Links

- **GitHub Repository:** https://github.com/ifthkearrahat-spec/campus-workspace-mp5-mp6
- **Live Deployed App:** https://campus-workspace-mp5-mp6.vercel.app

## Features

- **Public & Protected Routing (React Router v6):**
  - `/` - Campus Workspace landing page with sign-in and registration links
  - `/login` - Institutional sign-in page with verification check and resend option
  - `/register` - Institutional registration page that sends a verification email
  - `/dashboard` - Protected student overview showing total note count and recent notes
  - `/notes` - Protected personal notes page with create, view, edit, and delete operations
  - `*` - Fallback 404 page
- **Institutional Access Rules:**
  - Accepts only email addresses ending in `ac.bd` (including subdomains such as `student@iiuc.ac.bd`).
  - Requires email verification before allowing access to `/dashboard` and `/notes`.
  - Tracks authentication state with `onAuthStateChanged` so refreshing the browser keeps signed-in users authenticated.
- **UI & Components:**
  - Built with React, Vite, Tailwind CSS, and ShadCN/ui components (`Button`, `Card`, `Input`, `Textarea`, `Alert`, `Dialog`).
  - Responsive header navigation displaying the active route, current user's email, and a working Sign Out button.

## Project Structure

```text
campus-workspace/
  src/
    components/
      ui/               # ShadCN/ui primitives (alert, button, card, dialog, input, textarea)
      Layout.jsx
      Navbar.jsx
      NoteForm.jsx
      NoteItem.jsx
      PageHeader.jsx
      ProtectedRoute.jsx
      SummaryCard.jsx
    context/
      AuthContext.jsx   # Firebase auth state listener and logout helper
    lib/
      utils.js
      validation.js     # Institutional email check, date formatting, error messages
    pages/
      Dashboard.jsx
      Home.jsx
      Login.jsx
      NotFound.jsx
      Notes.jsx
      Register.jsx
    App.jsx
    firebase.js
    index.css
    main.jsx
  .env.example
  .gitignore
  CHANGELOG.md
  AI_DEVELOPMENT_LOG.md
  firestore.rules
  package.json
  vercel.json
```

## Local Installation

1. Clone the repository and move into the project directory:
   ```bash
   git clone <repository-url>
   cd campus-workspace
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory by copying `.env.example` and filling in your Firebase Web App credentials:
   ```bash
   cp .env.example .env
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```

## Environment Variables

Store Firebase configuration values in `.env` locally (never commit `.env` to GitHub or include it in the submission ZIP). Use the keys listed in `.env.example`:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

## Firebase Setup

1. Create a Firebase project in the Firebase Console.
2. Go to **Authentication -> Sign-in method** and enable **Email/Password**.
3. Go to **Cloud Firestore**, create a database in **Production mode**, and use a single collection named `notes` where each document stores:
   - `title` (string)
   - `content` (string)
   - `userId` (string, Firebase Auth UID)
   - `createdAt` (Firestore Timestamp)
4. Go to **Project Settings -> Your apps**, register a Web App, and copy the configuration keys into `.env` (for local use) and your deployment host environment variables.
5. Under **Authentication -> Settings -> Authorized domains**, add your deployed domain (for example, your `.vercel.app` domain).

## Firestore Security Rules

The rules in `firestore.rules` enforce authentication, verified email status, the `ac.bd` email domain, required document fields, and per-user document ownership on the `notes` collection only:

```text
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function isVerifiedInstitutionalUser() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email is string
        && request.auth.token.email.lower().matches('^[^@ ]+@([a-z0-9-]+\\.)*ac\\.bd$');
    }

    match /notes/{noteId} {
      allow read: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid;

      allow create: if isVerifiedInstitutionalUser()
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.keys().hasOnly(['title', 'content', 'userId', 'createdAt'])
        && request.resource.data.title is string
        && request.resource.data.title.size() > 0
        && request.resource.data.content is string
        && request.resource.data.content.size() > 0;

      allow update: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid
        && request.resource.data.userId == resource.data.userId
        && request.resource.data.createdAt == resource.data.createdAt
        && request.resource.data.keys().hasOnly(['title', 'content', 'userId', 'createdAt'])
        && request.resource.data.title is string
        && request.resource.data.title.size() > 0
        && request.resource.data.content is string
        && request.resource.data.content.size() > 0;

      allow delete: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid;
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## Deployment Steps (Vercel)

1. Push the project repository to GitHub (confirm `.env` is ignored by `.gitignore`).
2. Import the repository in Vercel with the **Vite** framework preset (`npm run build`, output directory `dist`).
3. Add all six `VITE_FIREBASE_*` environment variables in Vercel Project Settings.
4. Keep `vercel.json` in the project root so client-side routes like `/dashboard` and `/notes` rewrite to `/index.html` on direct visits or page refreshes.
5. Deploy and verify routing, institutional email validation, email verification, note CRUD, and sign-out on the live URL.
