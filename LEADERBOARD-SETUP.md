# Switching on the global leaderboard

The leaderboard uses **Firebase**, Google's free app database (the free *Spark* plan is plenty). Players never sign in or give an email: Firebase quietly gives each browser an anonymous ID, which the security rules use to stop anyone from changing someone else's scores or using their username.

Allow about 10 minutes. You only do this once.

## 1. Create a Firebase project
1. Go to https://console.firebase.google.com and sign in with a Google account.
2. Click **Create a project**. Any name works, such as `keystride`. You can turn Google Analytics off.
3. On the project's home page, click the **web icon `</>`** to add a web app. Use any nickname and leave *Firebase Hosting* unticked.
4. Firebase shows a block that starts `const firebaseConfig = {`. Keep this page open: you need it in step 4.

## 2. Turn on anonymous sign-in
1. In the left menu, open **Build → Authentication** and click **Get started**.
2. On the **Sign-in method** tab, click **Anonymous**, switch it on, and click **Save**.

## 3. Create the database and add the rules
1. In the left menu, open **Build → Firestore Database** and click **Create database**.
2. Pick a location near most of your players, and start in **production mode**.
3. Open the **Rules** tab. Delete what's there, paste in everything from [`firestore.rules`](firestore.rules), and click **Publish**.

## 4. Add your settings to the site
1. On GitHub, open `js/firebase-config.js` in your repository and click the ✏️ pencil to edit it.
2. Replace `null` with the settings from step 1, like this:
   ```js
   window.KS_FIREBASE_CONFIG = {
     apiKey: "AIza...",
     authDomain: "keystride-xxxx.firebaseapp.com",
     projectId: "keystride-xxxx",
     storageBucket: "keystride-xxxx.appspot.com",
     messagingSenderId: "...",
     appId: "..."
   };
   ```
3. Click **Commit changes**. The live site updates within a couple of minutes.

These settings are safe to publish. They only identify your project; the rules from step 3 control what anyone can do.

Or just paste the settings block to Claude and ask it to add them.

## 5. Check it works
Open https://kaysodesu.github.io/keystride/#/leaderboard. It should say "No scores yet" instead of "coming soon". Create a profile, finish a passage with 90%+ accuracy, and you'll see your rank.

---

## How scores get on the board
- Only **reading-level passages** and **random common words** count. Pasted text, your own prompts and course drills don't, because they could be made trivially easy.
- A score needs **90%+ accuracy** and **15+ seconds** of typing, and must be **1–250 WPM**.
- Each player appears once per board, with their best score. Boards: Overall, each reading level and Common words. Each board has **This week** (weeks start Monday, UTC) and **All time**.
- Only the username is shown. Players can opt out in their profile.
- The first browser to use a username on the leaderboard keeps it, so nobody else can post under that name.

### Honest limits
- Because there are no real accounts, a player's identity is tied to their browser. If they clear browser data, they get a new anonymous ID and lose their reserved username.
- The rules block impossible scores, but a determined person with programming skills could still submit a fake score within the allowed range. If that happens, delete the entry in the Firebase console under **Firestore Database → Data → leaderboards**.

### Troubleshooting
| What you see | Fix |
|---|---|
| "The leaderboard is coming soon" | `js/firebase-config.js` is still `null` (step 4), or the site hasn't updated yet. Wait a few minutes and hard-refresh (Ctrl+F5) |
| "Anonymous sign-in is not turned on" | Step 2 |
| "The leaderboard refused this score" | Step 3: make sure the rules were published |
| "Leaderboard settings … look wrong" | Recopy the settings block in step 4 |
