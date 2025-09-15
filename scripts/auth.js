import db from './db.js';

const PINS = {
    '1111': 'doctor',
    '2222': 'supervisor',
    '3333': 'frontoffice',
    '9999': 'doctor', // Master PIN
    '0000': 'dr_mrs_charan' // Dr. Mrs. Charan's PIN
};

// Simple hashing function for demo. In production, use WebCrypto.subtle.
const hashPin = async (pin) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(pin);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const setupPins = async () => {
    await db.pins.clear();
    for (const pin in PINS) {
        const pinHash = await hashPin(pin);
        await db.pins.add({ pinHash, role: PINS[pin] });
    }
};

const authenticate = async (pin) => {
    const pinHash = await hashPin(pin);
    const record = await db.pins.where('pinHash').equals(pinHash).first();
    return record ? record.role : null;
};

const redirectToDashboard = (role) => {
    switch (role) {
        case 'doctor':
            window.location.href = '/dashboard.html';
            break;
        case 'supervisor':
            window.location.href = '/supervisor.html';
            break;
        case 'frontoffice':
            window.location.href = '/frontoffice.html';
            break;
        case 'dr_mrs_charan':
            window.location.href = '/dashboard.html?user=mrs_charan';
            break;
        default:
            alert('Invalid PIN.');
    }
};

// Export for use in login.html
export { authenticate, redirectToDashboard, setupPins };