const Meeting = require('../models/Meeting');
const { summarizeText } = require('../services/aiService');

exports.processMeeting = async (req, res) => {
    try {

        if (!req.body) {
            return res.status(400).json({ error: 'No data provided' });
        }
        const { transcript } = req.body;

        if (!transcript) {
            return res.status(400).json({ error: 'Transcript is required' });
        }
        const summary = await summarizeText(transcript);

        const actionItems = transcript.split('.').filter(s => s.toLowerCase().includes("need to"));

        const newMeeting = new Meeting({ transcript, summary, actionItems });
        await newMeeting.save();
        res.json(newMeeting);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}