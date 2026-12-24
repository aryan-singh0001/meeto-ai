# 🎙️ Meeto.ai: AI Meeting Assistant

A Chrome extension that transcribes your speech during a Google Meet call, summarises it with AI and lets you download the summary as a PDF.

## Features

- **Live transcription** using the Web Speech API (English, `en-US`).
- **Auto-restart** of speech recognition after silence or interruptions.
- **AI summaries** generated with Hugging Face's `facebook/bart-large-cnn` model.
- **Action item detection** for sentences containing "need to" (returned by the API and saved).
- **PDF export** of the meeting summary.
- **Meeting storage** in MongoDB.

## Tech Stack

| Part | Technologies |
| --- | --- |
| Extension | React 19, Vite 7, Chrome Manifest V3, Web Speech API, jsPDF |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| AI | Hugging Face Inference API |

## How It Works

1. The content script runs on the Google Meet page and converts microphone speech to text.
2. The extension popup shows the transcript as it arrives.
3. On **Summarize**, the transcript is sent to the backend.
4. The backend summarises it, extracts action items and saves the meeting to MongoDB.
5. You download the summary as a PDF.

## Project Structure

```
meeto-ai/
├── backend/
│   ├── server.js
│   └── src/
│       ├── controllers/    # Request handling
│       ├── models/         # Meeting schema
│       ├── routes/         # API routes
│       └── services/       # Hugging Face summarisation
└── frontend/               # Chrome extension
    ├── public/manifest.json
    └── src/
        ├── background/     # Service worker
        ├── components/     # Popup UI
        └── content/        # Speech recognition
```

## Getting Started

### Prerequisites

- Node.js 22.12 or later
- Google Chrome
- A MongoDB database (local or Atlas)
- A [Hugging Face access token](https://huggingface.co/settings/tokens)

### 1. Clone the repository

```bash
git clone https://github.com/aryan-singh0001/meeto-ai.git
cd meeto-ai
```

### 2. Run the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
HUGGINGFACE_API_KEY=your_hugging_face_token
# Optional: restrict access to your extension (ID is shown in chrome://extensions)
# ALLOWED_ORIGINS=chrome-extension://your_extension_id
```

```bash
npm start
```

Keep the port at `5000`, because the extension calls `http://localhost:5000`.

### 3. Build the extension

In a new terminal, from the project root:

```bash
cd frontend
npm install
npm run build
```

### 4. Load it in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select the `frontend/dist` folder.

## Usage

1. Join a Google Meet call. Refresh the tab if it was open before you loaded the extension.
2. Open Meeto.ai, click **Start Recording** and allow microphone access if asked.
3. Keep the popup open while you speak.
4. Click **Stop Recording**, then **Summarize**, then **Download PDF**.

## API Reference

**POST** `/api/summarize`

Request:

```json
{ "transcript": "We need to finish the report by Friday." }
```

The response is the saved meeting, with `title`, `transcript`, `summary`, `actionItems` and `createdAt`.

## Current Limitations

- Only your own microphone is transcribed, not the other participants.
- The transcript updates only while the popup is open.
- Long meetings can exceed the summarisation model's input limit.
- Action item detection is a simple keyword match and depends on punctuation.
- The summary is not previewed in the popup, and action items are not included in the PDF.

## Privacy

Chrome's speech recognition may send audio to Google for processing. Transcripts are sent to Hugging Face and stored in your MongoDB database. Tell participants before transcribing a meeting.

## Roadmap

- [ ] Keep the transcript when the popup closes
- [ ] Split long transcripts before summarising
- [ ] Show summary and action items in the popup and PDF
- [ ] Capture all participants' audio

## Author

[Aryan Singh](https://github.com/aryan-singh0001)
