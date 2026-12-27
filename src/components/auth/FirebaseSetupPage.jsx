import React from 'react';

// Shown when the build has no Firebase config, which only a developer sees.
export default function FirebaseSetupPage() {
  return (
    <main className="page setup">
      <h1>Connect Firebase to continue</h1>
      <p>Garage Log stores its data in Firebase, and this copy has no project configured.</p>
      <ol>
        <li>Copy the example file: <code>cp .env.example .env</code></li>
        <li>In the <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer">Firebase console</a>, register a web app under Project settings.</li>
        <li>Copy its six config values into <code>.env</code>.</li>
        <li>Restart the server: <code>npm run dev</code></li>
      </ol>
    </main>
  );
}
