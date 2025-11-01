# How to Reset ConvoAI

## Reset Premium Subscription

If you accidentally upgraded to premium or want to reset your subscription:

### Method 1: Browser Console (Easiest)

1. Open any page where the extension is active
2. Press `F12` to open DevTools
3. Go to the **Console** tab
4. Paste this code and press Enter:

```javascript
chrome.storage.local.remove(['wingman_subscription', 'wingman_daily_usage', 'wingman_last_reset'], () => {
  console.log('✅ Subscription reset! Refresh the page.');
});
```

5. Refresh the page

### Method 2: Extension Storage

1. Go to `chrome://extensions`
2. Find **ConvoAI Pro**
3. Click **Details**
4. Scroll down and click **Clear storage**
5. Refresh any pages using the extension

### Method 3: Manual Storage Clear

1. Right-click the extension icon
2. Click **Inspect popup**
3. Go to **Application** tab
4. Click **Storage** → **Local Storage**
5. Find and delete these keys:
   - `wingman_subscription`
   - `wingman_daily_usage`
   - `wingman_last_reset`

## Reset Conversation History

To clear your chat history:

1. Open the ConvoAI toolbar
2. Click the 🗑️ (trash) icon in the header
3. Confirm the deletion

Or use console:

```javascript
chrome.storage.local.remove(['chatHistory'], () => {
  console.log('✅ Chat history cleared!');
});
```

## Complete Reset (Everything)

To reset everything including settings:

```javascript
chrome.storage.local.clear(() => {
  console.log('✅ All data cleared! Extension reset to defaults.');
});
```

Then refresh the page.

## Verify Reset

After resetting, check your status:

```javascript
chrome.storage.local.get(null, (data) => {
  console.log('Current storage:', data);
});
```

You should see minimal or no data.
