chrome.runtime.onInstalled.addListener(() => {
    console.log("Meeto.ai Extension Intsalled");
})

chrome.alarms.onAlarm.addListener((alarm) => {
    if(alarm.name === "keepAlive") {
        console.log("[Meeto] Service worker keep-alive ping")
    }
})

// Central Hub for Messages
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    
    // Example: Handle a request to save the transcript to storage
    if (message.type === "SAVE_TRANSCRIPT") {
        chrome.storage.local.set({ lastTranscript: message.text }, () => {
            sendResponse({ status: "Saved to storage" });
        });
        return true; // Keep the channel open for the async storage callback
    }

    if (message.type === "SAVE_TO_BACKEND") {
        fetch('https://meeto-ai-backend.onrender.com/api/save-transcript', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcript: message.transcript })
        })
        .then(response => response.json())
        .then(data => sendResponse({ status: "Saved to backend", data }))
        .catch(error => sendResponse({ status: "Error saving to backend", error }));
        return true;
    }

    // Example: Forwarding data or handling specific background tasks
    if (message.type === "GET_STATUS") {
        sendResponse({ status: "Background active" });
    }
});