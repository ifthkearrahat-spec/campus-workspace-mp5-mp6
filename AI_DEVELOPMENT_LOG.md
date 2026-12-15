# AI-Assisted Development Log

**Course:** CSE-2340 Software Development I  
**Project:** Mini Project 5-6 - Campus Workspace (React SPA, Authentication and Cloud Notes)

## 1. Task Understanding

The goal of this assignment was to extend the earlier Secure Login Portal and Notes work into a full React Single Page Application using Vite, React Router, ShadCN/ui components, Firebase Authentication, and Cloud Firestore. Key requirements included restricting access to verified `ac.bd` institutional email addresses, keeping auth state across browser reloads, using a single `notes` collection with strict Firestore security rules, keeping Firebase credentials in environment variables, and deploying the app online.

## 2. AI Assistance Used

AI assistance was used during planning and implementation to:
- Organize the folder structure for Vite, React Router, and ShadCN/ui component wrappers.
- Draft the institutional email regular expression (`ac.bd` domain and subdomains like `@iiuc.ac.bd`) and matching Firestore security rules.
- Set up the SPA rewrite configuration (`vercel.json`) so protected routes do not return 404 errors on page refresh.
- Review documentation completeness (`README.md` and `.env.example`).

All generated files, rules, and components were reviewed and tested manually before finalizing the build.

## 3. Implementation Decisions

- **Plain JSX with Tailwind + ShadCN/ui:** Kept the codebase in readable JavaScript/JSX rather than TypeScript so component state, props, and Firebase calls stay straightforward to maintain and explain.
- **AuthContext with `onAuthStateChanged`:** Wrapped the app in `AuthContext` with a `loading` flag so `ProtectedRoute` waits for Firebase to restore the session on page refresh before redirecting.
- **Single `notes` Collection & Client-Side Sorting:** Stored `title`, `content`, `userId`, and `createdAt` in `notes`, queried with `where('userId', '==', user.uid)`, and sorted by `createdAt` in JavaScript to keep queries reliable without extra composite index setup.
- **Verification Gate on Register and Login:** After registration sends `sendEmailVerification`, the user is immediately signed out until they verify their inbox link and sign in again.

## 4. Testing Performed

- Built the production bundle with `npm run build` to verify imports, routing setup, and Tailwind compilation.
- Checked client-side form validation by testing non-`ac.bd` emails (such as `@gmail.com`), short passwords, and mismatched password confirmation.
- Verified route behavior on the live Vercel deployment (`https://campus-workspace-mp5-mp6.vercel.app`) across `/`, `/login`, `/register`, `/dashboard`, `/notes`, and unknown paths (`*`), including direct loads and page refreshes.

## 5. Error Investigated and Fixed

**Issue:** Combining `where("userId", "==", user.uid)` with `orderBy("createdAt", "desc")` in a Firestore query requires creating a custom composite index in Firebase Console, which causes Firestore queries to fail with `failed-precondition` before that index is built. Meanwhile, refreshing `/dashboard` or `/notes` on static hosts returns a 404 unless URL rewrites are configured.

**Fix:** Query notes using only `where("userId", "==", user.uid)` and sort the fetched array by `createdAt` timestamp on the client (`sortNotesByDateDesc`), and added `vercel.json` with a catch-all rewrite to `/index.html` so SPA routes work cleanly on direct load and refresh.

## 6. Personal Reflection

Working through MP5 and MP6 showed why client-side checks alone are not enough for security. Even though React checks `@ac.bd` and `emailVerified` in the UI and `ProtectedRoute`, enforcing the same conditions inside `firestore.rules` guarantees that unauthorized requests cannot read or modify another student's notes directly through the Firebase SDK. Managing Firebase keys through environment variables and `.env.example` also highlighted how production apps separate public source code from deployment secrets.
