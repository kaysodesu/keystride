/* Firebase settings for the global leaderboard (see LEADERBOARD-SETUP.md).
 * These values are not secret: Firebase web configs are meant to be public.
 * The rules in firestore.rules protect the data.
 * While this is null, the leaderboard page says it isn't switched on yet. */
window.KS_FIREBASE_CONFIG = null;

/* Example:
window.KS_FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123"
};
*/
