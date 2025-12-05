const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // Task to send Slack notification
      on('task', {
        sendSlackMessage({ message, url, timestamp }) {
          // Get Slack webhook URL from environment variable or config
          const slackWebhookUrl = process.env.SLACK_WEBHOOK_URL || config.env.SLACK_WEBHOOK_URL;
          
          if (!slackWebhookUrl) {
            console.warn('SLACK_WEBHOOK_URL not configured. Skipping Slack notification.');
            return null;
          }

          const https = require('https');
          const data = JSON.stringify({
            text: message,
            blocks: [
              {
                type: 'section',
                text: {
                  type: 'mrkdwn',
                  text: message
                }
              }
            ]
          });

          return new Promise((resolve, reject) => {
            const urlObj = new URL(slackWebhookUrl);
            const options = {
              hostname: urlObj.hostname,
              port: 443,
              path: urlObj.pathname,
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
              }
            };

            const req = https.request(options, (res) => {
              let responseData = '';
              res.on('data', (chunk) => {
                responseData += chunk;
              });
              res.on('end', () => {
                resolve({ statusCode: res.statusCode, body: responseData });
              });
            });

            req.on('error', (error) => {
              reject(error);
            });

            req.write(data);
            req.end();
          });
        }
      });
    },
    // Default viewport for test execution
    viewportWidth: 1280,
    viewportHeight: 720,

    baseUrl: 'https://staging.kapiva.in',
  },
});
