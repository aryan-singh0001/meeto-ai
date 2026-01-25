let recognition;
let isTranscribing = false;
let fullTranscript = ""; // Keep track of the history here

function setupSpeechRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.error("Speech Recognition not supported in this browser.");
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";

  recognition.onresult = (event) => {
    let interimTranscript = "";
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const text = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        fullTranscript += text + " "; // Add to permanent history
      } else {
        interimTranscript += text; // Temporary text currently being spoken
      }
    }
    // Send transcript to the popup or background
    chrome.runtime.sendMessage({
      type: "TRANSCRIPT_UPDATE",
      text: fullTranscript + interimTranscript,
    });
    console.log("Current Transcript:", fullTranscript + interimTranscript);
  };

  // Auto-restart if it crashes or times out while we are supposed to be recording
  recognition.onend = () => {
    if (isTranscribing) {
      setTimeout(() => {
        try {
          recognition.start();
        } catch (e) {
          console.error(e);
        }
      }, 100);
    }
  };

  recognition.onerror = (event) => console.error("Speech Error:", event.error);
}

// Listen for messages from the Popup UI
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "START_TRANSCRIPTION") {
    if (!recognition) setupSpeechRecognition();
    fullTranscript = "";
    recognition.start();
    isTranscribing = true;
    sendResponse({ status: "Started" });
  } else if (request.action === "STOP_TRANSCRIPTION") {
    recognition.stop();
    isTranscribing = false;
    sendResponse({ status: "Stopped" });
  }
  return true;
});
