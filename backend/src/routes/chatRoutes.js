const express = require('express');
const router = express.Router();
const path = require('path');
const { SessionsClient } = require('@google-cloud/dialogflow-cx');

// Use environment variable for credentials path
const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || 
                        path.resolve(__dirname, '..', 'config', 'credentials.json');

console.log('Credentials path:', credentialsPath);

// IMPORTANT: Specify the regional API endpoint for us-central1
const client = new SessionsClient({
  keyFilename: credentialsPath,
  apiEndpoint: `${process.env.DF_LOCATION}-dialogflow.googleapis.com`, // e.g., us-central1-dialogflow.googleapis.com
});

router.post('/', async (req, res, next) => {
  try {
    const { message, sessionId } = req.body;

    // Validate input
    if (!message || !sessionId) {
      return res.status(400).json({ 
        error: 'Message and sessionId are required' 
      });
    }

    const sessionPath = client.projectLocationAgentSessionPath(
      process.env.DF_PROJECT_ID,
      process.env.DF_LOCATION,      // e.g. 'us-central1'
      process.env.DF_AGENT_ID,
      sessionId
    );

    const request = {
      session: sessionPath,
      queryInput: {
        text: { text: message },
        languageCode: 'en',
      },
    };

    const [response] = await client.detectIntent(request);

    // Return the response messages from Dialogflow
    res.json(response.queryResult.responseMessages);
  } catch (error) {
    console.error('Dialogflow error:', error);
    next(error);
  }
});

module.exports = router;