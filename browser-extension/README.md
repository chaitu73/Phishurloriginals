# PhishURLOriginals Chrome Extension

The extension analyzes only the active tab's HTTP(S) URL. It does not read page content, passwords, cookies, form values, authorization headers, or unrelated browsing history.

## Install

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose this `browser-extension` directory.

## Connect

1. Start the Spring Boot backend at `http://localhost:8081`.
2. Sign in to the PhishURLOriginals web application.
3. Open the extension popup and expand **Backend connection**.
4. Enter the backend URL and the JWT from the signed-in web session.
5. Select **Save connection**, then **Analyze active page**.

The extension sends only the active page URL to `/api/scans`. Local and private-network URLs are analyzed for URL characteristics by the backend; the backend does not fetch those addresses. For deployed installations, change `host_permissions` in `manifest.json` and set the backend URL in the popup.
