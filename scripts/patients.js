import db from './db.js';
import { scanBarcode } from './barcode.js';
import { setupHandwritingPad } from './handwriting.js';
import { startVoiceRecognition } from './speech.js';

const searchInput = document.getElementById('patient-search');
const patientList = document.getElementById('patient-list');
const scanBtn = document.getElementById('scan-barcode-btn');
const scannerContainer = document.getElementById('scanner-container');
const patientDetail = document.getElementById('patient-detail');
const treatmentNotes = document.getElementById('treatment-notes');
const voiceNotesBtn = document.getElementById('voice-notes-btn');
const handwritingNotesBtn = document.getElementById('handwriting-notes-btn');
const handwritingPad = document.getElementById('handwriting-pad');
const handwritingCanvas = document.getElementById('handwriting-canvas');
const saveHandwritingBtn = document.getElementById('save-handwriting-btn');
const clearHandwritingBtn = document.getElementById('clear-handwriting-btn');

let currentPatientId = null;
let handwritingInstance = null;

// Initial patient list rendering
async function renderPatientList(query = '') {
    let patients = [];
    if (query) {
        patients = await db.patients
            .where('name').startsWithIgnoreCase(query)
            .or('phone').startsWithIgnoreCase(query)
            .or('uniqueId').startsWithIgnoreCase(query)
            .toArray();
    } else {
        patients = await db.patients.toArray();
    }
    
    patientList.innerHTML = patients.map(p => `
        <div class="card" onclick="showPatientDetails(${p.id})">
            <h3>${p.name}</h3>
            <p>Phone: ${p.phone}</p>
        </div>
    `).join('');
}

window.showPatientDetails = async (id) => {
    const patient = await db.patients.get(id);
    if (patient) {
        document.getElementById('patient-name').textContent = patient.name;
        document.getElementById('patient-id').textContent = patient.uniqueId;
        // Load notes from a separate notes table if it existed
        treatmentNotes.value = 'Treatment notes go here...';
        currentPatientId = patient.id;
        patientDetail.style.display = 'block';
    }
};

searchInput.addEventListener('input', (e) => renderPatientList(e.target.value));
window.addEventListener('load', () => renderPatientList());

// Barcode scanner integration
scanBtn.addEventListener('click', async () => {
    scannerContainer.style.display = 'block';
    try {
        const barcodeValue = await scanBarcode('reader');
        if (barcodeValue) {
            scannerContainer.style.display = 'none';
            const patient = await db.patients.where({ uniqueId: barcodeValue }).first();
            if (patient) {
                showPatientDetails(patient.id);
            } else {
                alert('Patient not found with this barcode.');
            }
        }
    } catch (error) {
        console.error("Scanning failed:", error);
        alert('Failed to start the scanner.');
        scannerContainer.style.display = 'none';
    }
});

// Voice to text integration
voiceNotesBtn.addEventListener('click', () => {
    // Clear the textarea for new input
    treatmentNotes.value = '';
    
    startVoiceRecognition(
        // onResultCallback: Updates the textarea in real-time
        (interimAndFinalText) => {
            treatmentNotes.value = interimAndFinalText;
        },
        // onEndCallback: Handles final result or errors
        (finalText, error) => {
            if (finalText) {
                console.log('Final voice-to-text result:', finalText);
                // Here, you would save the final text to the patient's record
                // For example: await db.patientNotes.add({ patientId: currentPatientId, note: finalText });
            }
            if (error) {
                alert('Voice recognition failed: ' + error);
            }
        }
    );
});

// Handwriting pad integration
handwritingNotesBtn.addEventListener('click', () => {
    handwritingPad.style.display = 'block';
    if (!handwritingInstance) {
        handwritingCanvas.width = handwritingCanvas.offsetWidth;
        handwritingCanvas.height = 200;
        handwritingInstance = setupHandwritingPad('handwriting-canvas', 'treatment-notes');
    }
});

saveHandwritingBtn.addEventListener('click', () => {
    if (handwritingInstance) {
        const strokes = handwritingInstance.saveStrokes();
        // Here, you would save the strokes as a JSON string to the patient's record
        console.log('Handwriting strokes saved:', strokes);
        alert('Handwriting saved!');
    }
});

clearHandwritingBtn.addEventListener('click', () => {
    if (handwritingInstance) {
        handwritingInstance.clear();
    }
});