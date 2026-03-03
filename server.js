require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from uploads directory
app.use('/files', express.static(path.join(__dirname, 'uploads')));

app.listen(PORT, () => {
  console.log(`File server running at http://localhost:${PORT}`);
});
