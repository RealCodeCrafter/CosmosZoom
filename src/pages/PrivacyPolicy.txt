export function PrivacyPolicy() {
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px", lineHeight: 1.6 }}>
      <h1>Privacy Policy for CosmosZoom</h1>
      <p><strong>Last updated:</strong> December 24, 2026</p>

      <p>
        CosmosZoom (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) provides a 3D space
        exploration web and Android Trusted Web Activity (TWA) experience. This Privacy Policy
        explains how information is handled when you use CosmosZoom.
      </p>

      <h2>1. Information We Collect</h2>
      <p>
        CosmosZoom does not require account registration, and we do not directly collect names,
        passwords, or payment card numbers inside the app. Basic technical data (such as IP
        address, browser/device type, and request timestamps) may be processed automatically by our
        hosting infrastructure to deliver the app and maintain security.
      </p>

      <h2>2. Local Storage and Device State</h2>
      <p>
        UI preferences or temporary 3D viewing states may be stored locally on your device via
        browser storage.
      </p>

      <h2>3. Third-Party Services</h2>
      <ul>
        <li>
          <strong>Hosting &amp; Delivery:</strong> Deployed on Vercel, which serves web assets and
          <code>/.well-known/assetlinks.json</code> over HTTPS.
        </li>
        <li>
          <strong>Distribution:</strong> Distributed via Google Play; Google may collect diagnostic,
          installation, and crash metrics under its own policies.
        </li>
      </ul>

      <h2>4. Advertising and Subscriptions</h2>
      <p>
        The initial release does not run active in-app ads or paid subscriptions. If advertising
        (such as AdMob) or in-app billing is introduced in a future update, this policy and the
        Google Play Data Safety section will be updated beforehand.
      </p>

      <h2>5. Children&apos;s Privacy</h2>
      <p>
        CosmosZoom is not designed to knowingly collect personal information from children. If you
        believe a child has shared personal data with us, contact us so we can address it.
      </p>

      <h2>6. Contact</h2>
      <p>
        For privacy questions or deletion requests, contact:{" "}
        <a href="mailto:support@example.com">support@example.com</a>
      </p>
    </main>
  );
}
