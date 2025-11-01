# ⚡ Quick Start - ConvoAI Pro

## 3-Minute Setup

### 1️⃣ Build (30 seconds)
```bash
npm run build
```

### 2️⃣ Install (1 minute)
1. Open `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `dist` folder

### 3️⃣ Enable Flags (1 minute)
Go to `chrome://flags` and enable:
- `#prompt-api-for-gemini-nano`
- `#writer-api-for-gemini-nano`
- `#rewriter-api-for-gemini-nano`
- `#proofreader-api-for-gemini-nano`

Click "Relaunch"

### 4️⃣ Test (30 seconds)
1. Visit Facebook, Instagram, or Tinder
2. Click in any text input
3. See the ConvoAI toolbar appear!
4. Click any button to trigger model download

---

## 🎯 How to Use

### Tool Buttons (Top Row)

1. **🎯 Icebreaker** - Generate SHORT opening message (1-2 sentences)
   - **Auto-detects** context from the page
   - Or select text from their profile for specific context
   - Click to get a natural opener

2. **💬 Reply** - Reply to their message (SHORT response)
   - **Auto-detects** the last message on the page
   - No need to select anything - it reads the conversation
   - Click to get a 1-2 sentence response

3. **✏️ Rewrite** - Improve YOUR message
   - Type your message in the input box first
   - Click Rewrite to make it better
   - Original text cleared, improved version appears

4. **✓ Review** - Check YOUR spelling/grammar
   - Type your message in the input box first
   - Click Review to check for errors
   - Get corrected version if issues found

### Using Responses

- **Copy button** - Copies text to clipboard
- **You paste it** - Manual paste gives you control
- All responses are SHORT (1-3 sentences) for real conversations

### Important Notes

- ✏️ Rewrite and ✓ Review work on what YOU type in the input box
- 🎯 Icebreaker and 💬 Reply **auto-detect** context from the page (no selection needed!)
- You can still select text for more specific context
- Responses are intentionally brief for natural conversations

---

## ⚠️ First-Time Setup

**Model Download Required:**
- Size: 22 GB
- Time: 5-10 minutes
- Only happens once
- Monitor at `chrome://on-device-internals`

**System Requirements:**
- Windows 10/11, macOS 13+, or Linux
- 22 GB free storage
- 16 GB RAM or 4+ GB VRAM
- Unmetered internet

---

## 🐛 Quick Fixes

**Extension not showing?**
→ Refresh page, click in text input

**"API not available"?**
→ Enable Chrome flags, restart browser

**"Model not available"?**
→ Check storage space, visit `chrome://on-device-internals`

**Input box not working?**
→ Click directly in the input field, check console (F12)

---

## 📝 What Got Fixed

✅ Facebook/Instagram loading block
✅ Input box typing issues
✅ API availability checks
✅ Download progress monitoring
✅ Language support
✅ Error messages
✅ Proofreader details
✅ Performance optimization

---

## 🚀 Ready to Go!

Your extension is fully functional. Build it, load it, enable the flags, and start using AI-powered conversation assistance!

**Need more help?** Check:
- `SETUP_GUIDE.md` - Complete setup instructions
- `TROUBLESHOOTING.md` - Detailed debugging
- `API_REVIEW.md` - Technical details
