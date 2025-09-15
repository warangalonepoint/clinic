# Dr. Charan Child Clinic PWA

This is a local-first Progressive Web App (PWA) for managing a child clinic, built with pure HTML, CSS, and JavaScript.

## Features
- **Local-first**: Data is stored entirely on the device using IndexedDB.
- **PWA**: Installable on desktop and mobile devices, with offline functionality.
- **Peer-to-Peer Sync**: Secure, end-to-end-encrypted data synchronization over WebRTC data channels.
- **Role-Based Access**: PIN-based authentication for Doctor, Supervisor, and Front Office roles.
- **Integrated Features**: Includes a barcode/QR scanner, voice-to-text, and a handwriting pad.

## How to Run Locally
1.  **Clone or Download**: Get all the files and folders from this repository.
2.  **Install a Web Server**: You need a local server to run the PWA. A simple option is `http-server`.
    ```bash
    npm install -g http-server
    ```
3.  **Serve the App**: Navigate to the root of the project directory in your terminal and run the server.
    ```bash
    http-server
    ```
4.  **Open in Browser**: Open your browser and go to `http://localhost:8080/login.html` to start the application.

## How to Pair Devices for Sync
The app uses WebRTC for peer-to-peer sync. This requires a signaling server to connect devices. For a local setup:
1.  Run a simple WebSocket signaling server (not included).
2.  In `scripts/sync.js`, update the `PEER_SERVER` variable to point to your signaling server's address.
3.  On two devices on the same network, navigate to the Settings page and follow the pairing instructions (this feature is a high-level concept in this build).
