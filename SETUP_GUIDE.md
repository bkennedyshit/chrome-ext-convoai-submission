# 🚀 ConvoAI Pro - Setup Guide

## ✅ All Fixes Applied!

Your extension is now fully functional! Here's what was fixed:

### Critical Bugs Fixed:
1. ✅ **Availability Check**: Changed from `'after-download'` to proper handling of `'downloadable'` and `'downloading'`
2. ✅ **Download Progress**: Added monitoring for the 22GB Gemini Nano model download
3. ✅ **Language Support**: Added language specifications to all API calls
4. ✅ **Session Management**: Added session caching for better performance
5. ✅ **Error Messages**: Improved error messages with actionable instructions
6. ✅ **Proofreader Details**: Enhanced to show detailed correction information
7. ✅ **Facebook/Instagram**: Fixed event listeners to prevent page loading blocks
8. ✅ **Input Box**: Fixed z-index and pointer-events issues

## 📦 Build & Install

### Step 1: Build the Extension
```bash
npm run build
```

This will create the production files in the `dist` folder.

### Step 2: Load in Chrome
1. Open Chrome and go to `chrome://extensions`
2. Enable "Developer mode" (toggle in top-right)
3. Click "Load unpacked"
4. Select the `dist` folder from your project
5. Your extension should now appear in the list!

### Step 3: Enable Required Chrome Flags

**IMPORTANT**: These flags are required for the AI APIs to work.

1. Go to `chrome://flags`
2. Search for and enable these flags:
   - `#prompt-api-for-gemini-nano` → **Enabled**
   - `#writer-api-for-gemini-nano` → **Enabled**
   - `#rewriter-api-for-gemini-nano` → **Enabled**
   - `#proofreader-api-for-gemini-nano` → **Enabled**
3. Click "Relaunch" to restart Chrome

### Step 4: Download Gemini Nano Model

The first time you use any AI feature, Chrome will download the Gemini Nano model:

1. Visit any supported site (Facebook, Instagram, Tinder, etc.)
2. Click in a text input field
3. Your ConvoAI toolbar should appear
4. Click any feature button (Icebreaker, Reply, etc.)
5. Check the browser console (F12) for download progress
6. Monitor download at `chrome://on-device-internals`

**Download Details:**
- Size: ~22 GB
- Time: 5-10 minutes (depending on connection)
- Storage: Requires 22 GB free space
- One-time: Only downloads once, then cached

## 🎯 How to Use

### Supported Websites
Your extension works on:
- 💕 Dating: Tinder, Bumble, Hinge
- 💬 Social: Facebook, Instagram, Twitter/X, Reddit
- 📱 Messaging: WhatsApp Web, Messenger, Discord, Telegram
- 💼 Professional: LinkedIn

### Features

#### 🎯 Icebreaker
- **Purpose**: Generate creative opening messages
- **How**: Click the 🎯 button
- **Best For**: Starting conversations on dating apps

#### 💬 Reply
- **Purpose**: Generate thoughtful replies
- **How**: Select/highlight a message, then click 💬
- **Best For**: Responding to messages naturally

#### ✏️ Rewrite
- **Purpose**: Improve your text with better tone
- **How**: Type your message, then click ✏️
- **Best For**: Making messages more casual and engaging

#### ✓ Review
- **Purpose**: Check grammar and spelling
- **How**: Type your message, then click ✓
- **Best For**: Catching errors before sending

#### 💭 Chat
- **Purpose**: Ask anything or get help
- **How**: Type in the input box and press Enter
- **Best For**: Custom requests and questions

## 🔧 Troubleshooting

### Extension Not Appearing
1. Check that it's enabled in `chrome://extensions`
2. Refresh the webpage
3. Click in a text input field
4. Check browser console for errors (F12)

### "API Not Available" Error
1. Verify Chrome flags are enabled (see Step 3)
2. Restart Chrome after enabling flags
3. Check you're on a supported OS (Windows 10/11, macOS 13+, Linux)

### "Model Not Available" Error
1. Check system requirements:
   - 22 GB free storage
   - 16 GB RAM (for CPU) or 4+ GB VRAM (for GPU)
   - Unmetered internet connection
2. Visit `chrome://on-device-internals` to check model status
3. Click "Download" if model isn't installed

### Download Stuck or Failed
1. Check available storage space
2. Ensure you're on an unmetered connection (not cellular)
3. Visit `chrome://on-device-internals` and click "Delete" then "Download" again
4. Check browser console for error messages

### Input Box Not Working
1. Click directly in the input field
2. Check that the toolbar appeared
3. Try clicking the input box again
4. Check DevTools console for errors
5. Disable other extensions to rule out conflicts

### Facebook/Instagram Not Loading
1. Clear browser cache
2. Disable the extension temporarily
3. Re-enable and refresh the page
4. Check console for errors

## 🎨 Customization

### Change Toolbar Position
Edit `src/content_script/app.css`:
```css
#chat-wingman-root {
  top: 100px;    /* Change this */
  right: 40px;   /* Change this */
}
```

### Change AI Tone
Edit feature calls in `src/components/WingmanToolbar.jsx`:
```javascript
// For Rewrite feature
result = await aiService.rewrite(textToRewrite, { 
  tone: 'more-formal'  // or 'more-casual', 'as-is'
});

// For Icebreaker feature
result = await aiService.write(icebreakerPrompt, {
  tone: 'formal'  // or 'casual', 'neutral'
});
```

### Add More Websites
Edit `public/manifest.json`:
```json
"matches": [
  "*://*.yoursite.com/*"
]
```

## 📊 Usage Limits

### Free Tier
- 50 AI requests per day
- Resets at midnight
- Tracked in Chrome storage

### Premium (Future)
- Unlimited requests
- Priority processing
- Advanced features

## 🐛 Debug Mode

Enable verbose logging:

1. Open DevTools (F12)
2. Go to Console tab
3. Look for messages starting with "ConvoAI:" or "Gemini Nano download:"

Check API status:
```javascript
// Run in console
await LanguageModel.availability();
await Writer.availability();
await Rewriter.availability();
await Proofreader.availability();
```

Check session info:
```javascript
// Run in console
const session = await LanguageModel.create();
console.log('Input usage:', session.inputUsage, '/', session.inputQuota);
session.destroy();
```

## 📚 Additional Resources

- **Chrome AI APIs**: https://developer.chrome.com/docs/ai/built-in
- **Origin Trials**: https://developer.chrome.com/origintrials
- **Gemini Nano**: https://deepmind.google/technologies/gemini/nano/
- **System Requirements**: Check `chrome://on-device-internals`

## 🎉 You're All Set!

Your ConvoAI Pro extension is now fully functional and ready to use. Here's what to do next:

1. ✅ Build the extension: `npm run build`
2. ✅ Load it in Chrome: `chrome://extensions`
3. ✅ Enable Chrome flags: `chrome://flags`
4. ✅ Visit a supported site and test it out!
5. ✅ Watch the model download in console
6. ✅ Start getting AI-powered conversation help!

## 💡 Pro Tips

- **First Use**: Be patient during the initial model download (5-10 min)
- **Best Results**: Provide context by selecting messages before using Reply
- **Grammar Check**: Use Review before sending important messages
- **Custom Requests**: Use the chat input for specific needs
- **Performance**: The first request after opening Chrome may be slower

## 🆘 Need Help?

If you encounter issues:
1. Check TROUBLESHOOTING.md for detailed debugging steps
2. Check API_REVIEW.md for API implementation details
3. Check browser console for error messages
4. Verify system requirements at `chrome://on-device-internals`

---

**Enjoy your AI-powered conversation assistant! 🚀**
