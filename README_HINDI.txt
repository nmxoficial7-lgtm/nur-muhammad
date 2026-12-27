NUR MUHAMMAD OFFICIAL — PROFESSIONAL WEBSITE 3.0
Theme: Black & Gold | Frontend: HTML/CSS/JavaScript | Backend: Firebase

IMPORTANT:
- Firebase config is intentionally blank. Do not share passwords or private keys.
- GitHub Pages only hosts static files. Firebase Authentication + Firestore provide backend.
- Do not publish until Firebase config and Firestore rules are correctly configured and tested.
- This package is a starter build; it does not claim that security is active until setup is completed.

SETUP:
1) Extract ZIP. Upload all files/folders to your GitHub repository root.
2) Firebase Console > Create/select project > Add Web App. Copy Firebase config into firebase-config.js.
3) Firebase Console > Authentication > Get started > Sign-in method > Email/Password > Enable > Save.
4) Authentication > Users > Add user. Create your one admin email/password. Never put password in website files.
5) Open the created admin user and copy its UID.
6) Firestore Database > Create database. Open Rules and paste firestore.rules. Replace REPLACE_WITH_ADMIN_UID with your exact admin UID. Publish rules.
7) Enable GitHub Pages from repository Settings > Pages > Deploy from branch > main > /(root).
8) Open your website URL. Admin URL is /admin.html.
9) Test: visitor can submit forms; visitor cannot read requests; admin can log in and read requests.
10) If you change admin account, update UID in Firestore rules and publish again.

LICENSE CERTIFICATE:
- The website form only collects requests. It does NOT automatically grant permission.
- Review each song's rights first. Issue certificates only for rights you own or are authorized to license.
- Open LICENSE_CERTIFICATE_TEMPLATE.html, replace every [PLACEHOLDER], assign a unique certificate ID, state scope/duration/platform clearly, then Print > Save as PDF.
- Never certify a song, beat, sample, composition, recording or artwork owned by someone else without authorization.
- Consider having a qualified legal professional review your final license terms.

CURRENT INCLUDED:
Homepage, responsive mobile menu, about, music library, latest video placeholder, contact form,
license request form, privacy/terms pages, Firebase email/password admin login, basic admin song publishing,
admin-only Firestore rules template, printable license certificate template.

NOT YET INCLUDED:
Automatic PDF generation and certificate verification portal, image/video uploads, analytics,
advanced CMS, custom domain, email notifications, automated moderation. These require further setup/services.
