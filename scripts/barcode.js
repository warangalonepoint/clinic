/**
 * scripts/barcode.js
 * * This file provides a utility function for scanning barcodes and QR codes
 * using a dedicated library. It encapsulates the camera access and scanning logic
 * to be reused across different modules.
 * * Prerequisites:
 * - You need to include the html5-qrcode library in your HTML file via a <script> tag.
 * Example: <script src="https://unpkg.com/html5-qrcode"></script>
 * - The calling HTML page must have a container for the scanner, e.g., <div id="scanner-container"></div>
 */

// Function to start the QR code/barcode scanner
export async function scanBarcode(scannerContainerId) {
    return new Promise((resolve, reject) => {
        const html5QrCode = new Html5Qrcode(scannerContainerId);

        const qrCodeSuccessCallback = (decodedText, decodedResult) => {
            // Stop scanning and resolve the promise with the result
            html5QrCode.stop().then(() => {
                console.log("QR Code scanning stopped.");
                resolve(decodedText);
            }).catch(err => {
                console.error("Failed to stop scanning.", err);
                resolve(decodedText); // Resolve anyway, even if stopping fails
            });
        };

        const config = {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            formatsToSupport: [
                Html5QrcodeSupportedFormats.QR_CODE,
                Html5QrcodeSupportedFormats.CODE_128,
                Html5QrcodeSupportedFormats.EAN_13,
                Html5QrcodeSupportedFormats.UPC_A
            ]
        };

        // Get the list of cameras and start the scanner
        Html5Qrcode.getCameras().then(devices => {
            if (devices && devices.length) {
                const cameraId = devices[0].id;
                html5QrCode.start(
                    cameraId,
                    config,
                    qrCodeSuccessCallback,
                    (errorMessage) => {
                        // Error handling is optional and can be ignored for continuous scanning
                        console.warn(`QR code no match: ${errorMessage}`);
                    }
                ).catch(err => {
                    console.error("Failed to start scanner:", err);
                    reject(err);
                });
            } else {
                reject('No cameras found on this device.');
            }
        }).catch(err => {
            reject('Error getting camera permissions: ' + err);
        });
    });
}