/**
 * scripts/speech.js
 *
 * This file provides a utility function for performing voice-to-text transcription
 * using the browser's native Web Speech API.
 *
 * It encapsulates the entire recognition process, including starting the listener
 * and handling results and errors.
 */

export function startVoiceRecognition(onResultCallback, onEndCallback) {
    // Check for browser compatibility
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        console.error('Web Speech API is not supported in this browser.');
        if (onEndCallback) {
            onEndCallback(null, 'Web Speech API not supported.');
        }
        return;
    }

    const recognition = new SpeechRecognition();

    // Set recognition properties
    recognition.interimResults = true; // Return interim results
    recognition.lang = 'en-IN'; // Set language to Indian English

    let finalTranscript = '';

    // Event handler for when a result is received from the recognition service
    recognition.onresult = (event) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }
        // Pass both final and interim results to the callback
        if (onResultCallback) {
            onResultCallback(finalTranscript + interimTranscript);
        }
    };

    // Event handler for when the recognition service ends
    recognition.onend = () => {
        console.log('Voice recognition ended.');
        if (onEndCallback) {
            onEndCallback(finalTranscript.trim(), null);
        }
    };

    // Event handler for errors
    recognition.onerror = (event) => {
        console.error('Voice recognition error:', event.error);
        if (onEndCallback) {
            onEndCallback(null, event.error);
        }
    };

    // Start the recognition process
    try {
        recognition.start();
        console.log('Voice recognition started...');
    } catch (e) {
        console.error('Error starting recognition:', e);
        if (onEndCallback) {
            onEndCallback(null, e.message);
        }
    }

    // Return the recognition instance so it can be stopped programmatically if needed
    return recognition;
}