NUR MUHAMMAD OFFICIAL — PRO WEBSITE
Black/gold theme · Firebase Auth · Firestore · Single admin

IMPORTANT: Firebase setup is required before login, live songs/videos and contact messages work.

1) FIREBASE
- Open https://console.firebase.google.com/ and create a project.
- Add a Web app and copy its Firebase config.
- Paste the values into firebase-config.js (replace PASTE_ placeholders).
- Authentication > Get started > Sign-in method > enable Email/Password.
- Authentication > Users > Add user. Create ONE admin email and strong password.
- Copy that user's UID.
- Firestore Database > Create database.
- Firestore > Rules: paste firestore.rules. Replace REPLACE_WITH_ADMIN_UID with the admin UID. Publish.

2) GITHUB PAGES
- Extract this ZIP.
- Upload ALL files in this folder to the ROOT of your existing repository:
  https://github.com/nmxoficial7-lgtm/nur-muhammad
- Keep index.html in repository root. Commit changes.
- Settings > Pages > Deploy from branch > main > /(root) > Save.
- Public: https://nmxoficial7-lgtm.github.io/nur-muhammad/
- Admin: https://nmxoficial7-lgtm.github.io/nur-muhammad/admin.html

3) ADMIN
- Sign in at /admin.html with the Firebase admin email/password.
- Add latest YouTube video title, URL and description.
- Add songs with links.
- Read visitor contact messages.
- Do not put passwords in website code or share them.

NOTES
- Video management uses YouTube links; this does not upload video files.
- Gallery is currently a designed section, not an admin-uploadable photo gallery.
- Visitor analytics are not included.
- Firebase config's web API key is intended to be present in client code; security comes from published Firestore rules and Authentication.
- Never leave REPLACE_WITH_ADMIN_UID in live Firestore rules.