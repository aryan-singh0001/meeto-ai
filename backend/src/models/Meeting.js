const mongoose = require('mongoose');

const MeetingSchema = new mongoose.Schema({
    title: {
        type: String,
        default: 'New Meeting'
    },
    transcript: {
        type: String,
        required: true
    },
    summary: {
        type: String
    },
    actionItems: [{
        type: String
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
})

module.exports = mongoose.model('Meeting', MeetingSchema);