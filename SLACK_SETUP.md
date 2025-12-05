# Slack Integration Setup

## How to Set Up Slack Notifications

### Step 1: Create a Slack Webhook URL

1. Go to https://api.slack.com/apps
2. Click "Create New App" → "From scratch"
3. Name your app (e.g., "Cypress Test Notifications")
4. Select your workspace
5. Go to "Incoming Webhooks" → Turn it ON
6. Click "Add New Webhook to Workspace"
7. Select the channel where you want notifications
8. Copy the Webhook URL (looks like: `https://hooks.slack.com/services/XXXXX/XXXXX/XXXXX`)

### Step 2: Configure the Webhook URL

**Option 1: Environment Variable (Recommended)**
```bash
export SLACK_WEBHOOK_URL="https://hooks.slack.com/services/YOUR/WEBHOOK/URL"
```

**Option 2: Add to cypress.config.js**
```javascript
module.exports = defineConfig({
  e2e: {
    env: {
      SLACK_WEBHOOK_URL: 'https://hooks.slack.com/services/YOUR/WEBHOOK/URL'
    }
  }
});
```

### Step 3: Run Your Tests

The Slack notification will automatically send after each successful search verification with:
- ✅ Search term
- ✅ Source URL
- ✅ Date & Time (IST)
- ✅ Verification status

## Message Format

```
✅ Search Verification Successful

Search Term: Aloe Vera Juice
Source URL: https://staging.kapiva.in/search?q=Aloe%20Vera%20Juice
Date & Time: December 4, 2025, 04:30:15 PM
Status: ✅ Verified - Search results page displayed correctly with products
```

