let recognition = null;
let isRecording = false;
let fullTranscript = "";

function createRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.error("SpeechRecognition not supported.");
    return null;
  }

  const rec = new SpeechRecognition();
  rec.continuous = true;       // ← Don't stop after silence
  rec.interimResults = true;
  rec.lang = "en-US";

  rec.onresult = (event) => {
    let interimTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) {
        fullTranscript += result[0].transcript + " ";
      } else {
        interimTranscript += result[0].transcript;
      }
    }

    // Send combined transcript to background → popup
    chrome.runtime.sendMessage({
      type: "TRANSCRIPT_UPDATE",
      text: fullTranscript + interimTranscript,
    });
  };

  rec.onerror = (event) => {
    console.warn("[Meeto] Recognition error:", event.error);

    // "aborted" fires when tab is hidden — restart automatically
    if (
      isRecording &&
      (event.error === "aborted" || event.error === "no-speech")
    ) {
      restartRecognition();
    }
  };

  // KEY FIX: onend fires when minimized/backgrounded — restart if still recording
  rec.onend = () => {
    console.log("[Meeto] Recognition ended. isRecording:", isRecording);
    if (isRecording) {
      restartRecognition();
    }
  };

  return rec;
}

function restartRecognition() {
  // Small delay prevents rapid restart loops
  setTimeout(() => {
    if (isRecording) {
      console.log("[Meeto] Restarting recognition...");
      try {
        recognition = createRecognition();
        recognition?.start();
      } catch (err) {
        console.warn("[Meeto] Restart failed:", err);
      }
    }
  }, 300);
}

function startTranscription() {
  if (isRecording) return;
  isRecording = true;
  fullTranscript = "";
  recognition = createRecognition();
  recognition?.start();
  console.log("[Meeto] Transcription started.");
}

function stopTranscription() {
  isRecording = false;
  recognition?.stop();
  recognition = null;
  console.log("[Meeto] Transcription stopped.");
}

// Handle page visibility changes (tab minimize, window switch)
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    console.log("[Meeto] Tab hidden — recognition will auto-restart via onend.");
    // recognition.onend will handle the restart automatically
  } else if (document.visibilityState === "visible" && isRecording) {
    console.log("[Meeto] Tab visible again — ensuring recognition is running.");
    // If somehow recognition died while hidden, restart it
    if (!recognition) {
      restartRecognition();
    }
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "START_TRANSCRIPTION") {
    startTranscription();
    sendResponse({ ok: true });
  } else if (message.action === "STOP_TRANSCRIPTION") {
    stopTranscription();
    sendResponse({ ok: true, transcript: fullTranscript });
  }
  return true;
});