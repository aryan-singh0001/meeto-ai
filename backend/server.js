const path = require('path');
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');


const meetingRoutes = require('./src/routes/meetingRoutes'); // Import your routes

const app = express();

app.use(cors());
app.use(express.json());

// Use the routes you created
app.use('/api', meetingRoutes);

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('Connection Error:', err)
    process.exit(1);
});