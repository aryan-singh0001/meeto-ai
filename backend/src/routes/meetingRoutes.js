const express = require('express')
const router = express.Router();
const { processMeeting } = require('../controllers/meetingController');

router.post('/summarize', processMeeting);
module.exports = router;