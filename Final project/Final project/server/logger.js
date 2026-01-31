const fs = require('fs');
const path = require('path');

const dirPath = path.join(__dirname, 'logs');

// Create logs folder if it doesn't exist
if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
}

const logger = (req, res, next) => {
    const method = req.method;
    const url = req.url;
    const timestamp = new Date().toISOString(); // Full date and time
    const logMessage = `[${timestamp}] ${method} ${url}\n`;

    console.log(logMessage.trim());

    // All logs in one file
    const logFile = path.join(dirPath, 'logs.txt');

    // APPEND log to file (don't overwrite)
    fs.appendFileSync(logFile, logMessage, 'utf-8');

    next();
};

module.exports = logger;