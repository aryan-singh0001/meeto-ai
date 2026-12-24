import { jsPDF } from "jspdf";
import "./popup.css";
import { useState, useEffect } from "react";

const isExtension = typeof chrome !== "undefined" && typeof chrome?.runtime?.id === "string";

const Popup = () => {
  const [transcript, setTranscript] = useState("");
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    if (!isExtension) {
      console.warn("Chrome API not detected. Are you running as an extension?");
      return;
    }
    const listener = (message) => {
      if (message.type === "TRANSCRIPT_UPDATE") {
        setTranscript(message.text);
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
    

    chrome?.runtime?.onMessage?.addListener((message, sender, sendResponse) => {
      if (message.type === "TRANSCRIPT_UPDATE") {
        const displayElement = document.getElementById("transcript-container");
        if (displayElement) {
          // Update the UI with the combined full and interim text
          displayElement.innerText = message.text;

          // Optional: Auto-scroll to the bottom as new text arrives
          displayElement.scrollTop = displayElement.scrollHeight;
        }
      }
    });
  }, []);

  const toggleRecording = () => {
    if(isExtension) {
      console.warn("Chrome API unavailable. Cannot toggle recording."); 
    }

    const newRecordingState = !isRecording;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];

      if(!activeTab?.id) return;

      if (activeTab.url?.startsWith("chrome://")) {
        console.warn("Cannot record on internal chrome:// pages.");
        return
      }
    

      // setIsRecording(newRecordingState);

      const action = newRecordingState ? "START_TRANSCRIPTION" : "STOP_TRANSCRIPTION";

      chrome.tabs.sendMessage(activeTab.id, { action }, (response)  => {
        if (chrome.runtime.lastError) {
          // This catches the "Could not establish connection"  error gracefully
          console.warn(
            "Content script not loaded yet. Please refresh the  page.",
          );
          setIsRecording(false); // Reset UI state since message  failed
        } else {
          setIsRecording(newRecordingState);
        }
      });
    });
  };

  const handleFinishMeeting = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await response.json();
      setSummaryData(data); //Store summary and action items
    } catch (err) {
      console.error("Backend Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!summaryData || !summaryData.summary) {
      alert("No summary data available to download");
      return;
    }
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 10;
    const maxLineWidth = pageWidth - margin * 2;

    doc.setFontSize(16);
    doc.text("Meeto.ai Summary", margin, 10);

    doc.setFontSize(12);
    // 1. Convert to String and 2. Wrap the text to fit the page
    const textLines = doc.splitTextToSize(
      String(summaryData.summary),
      maxLineWidth,
    );
    doc.text(textLines, margin, 20);
    doc.save("meeting.pdf"); //Generates Pdf as per requirements
  };

  return (
    <div className="popup-container">
      <div className="header">
        <div className="logo-container">
          <div className="logo">🎙️</div>
        </div>
        <h1>Meeto.ai</h1>
      </div>
      <button
        className="toggle-btn"
        onClick={toggleRecording}
        style={{ backgroundColor: isRecording ? "#ea4335" : "#4285f4" }}
      >
        {isRecording ? "Stop Recording" : "Start Recording"}
      </button>

      <div className="transcript-area">
        <p>{transcript || "No transcript yet..."}</p>
      </div>

      {!summaryData ? (
        <button
          className="summarize-btn"
          onClick={handleFinishMeeting}
          disabled={loading || isRecording}
        >
          {loading ? "Processing..." : "Summarize"}
        </button>
      ) : (
        <button className="download-btn" onClick={downloadPDF}>
          Download PDF
        </button>
      )}
    </div>
  );
};

export default Popup;
