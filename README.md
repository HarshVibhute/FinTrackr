# FinTrackr

A React + Firebase personal finance tracker.

## Requirements
- Node.js 20.19+ (or a compatible current LTS release)
- npm
- A Firebase project

## Run locally
1. Extract the ZIP.
2. Open the `fintrackr` folder in VS Code.
3. Open the terminal in that folder.
4. Run `npm install`.
5. Copy `.env.example` to a new file named `.env`.
6. Add your Firebase web-app configuration values to `.env`.
7. In Firebase Console, enable **Authentication > Email/Password** and **Google**.
8. Create a **Cloud Firestore** database.
9. Run `npm run dev`.
10. Open the local URL printed in the terminal (usually http://localhost:5173).

## Firestore security rules
For a personal project, use these rules so each signed-in user can access only their own transactions. Publish them in Firestore > Rules:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/transactions/{transactionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Deploy to Firebase Hosting
1. Install the Firebase CLI: `npm install -g firebase-tools`
2. Run `firebase login`.
3. Run `npm run build`.
4. Run `firebase init hosting` in this folder.
   - Select your Firebase project.
   - Set public directory to `dist`.
   - Configure as a single-page app: **Yes**.
   - Do not overwrite `index.html`.
5. Run `firebase deploy`.

## Notes
- Firebase credentials belong in `.env`; do not commit that file.
- The app uses Firestore for per-user transactions.
- CSV import expects columns: `title`, `amount`, `type`, `category`, `date`, `note`.
- You can explore the interface in demo mode before Firebase is configured. Demo transactions are stored in browser local storage.
