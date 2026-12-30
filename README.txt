ANY JOB — READY-TO-UPLOAD COMMUNITY WEBSITE
===========================================

This package includes all website files and your supplied Firebase web configuration.

INSTALL
1. Extract this ZIP.
2. Open your existing GitHub repository: https://github.com/infoanyjobbd/any-job
3. Upload all files from this folder to the repository ROOT.
4. Replace files with matching names when prompted.
5. Commit the upload.
6. Wait for GitHub Pages to publish, then open:
   https://infoanyjobbd.github.io/any-job/

FILES
index.html, home.js
profile.html, profile.js
members.html, members.js
jobs.html, jobs.js
timeline.html, timeline.js
updates.html, updates.js
styles.css, common.js, firebase-config.js

IMPORTANT
- Firebase configuration is included.
- This does NOT change your Firestore security rules.
- Keep the existing published Firestore rules.
- New members are registered as role=member and status=pending.
- Pending members can manage their own profile, but private community pages require approval.
- Admin approval and admin publishing tools are not included in this package yet.
- Your Firebase web API key is included in client-side code, as is standard for Firebase web apps. Access must be protected by Firebase Authentication and Firestore Security Rules.
- Google sign-in requires infoanyjobbd.github.io to remain in Firebase Authentication > Authorized domains.
- This package has not been deployed/tested against your live Firebase project. After upload, test sign-in, profile saving, approved-member access, and post creation before inviting the public.
