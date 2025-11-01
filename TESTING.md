# ConvoAI Pro - Testing Guide

## Quick Test Setup

### 1. Enable Chrome AI (Required)
1. Open `chrome://flags/#optimization-guide-on-device-model`
2. Set to "Enabled"
3. Restart Chrome
4. Wait 5-10 minutes for AI model to download

### 2. Load Extension
1. Open `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `dist` folder

### 3. Test Sites
Visit any of these sites to see the toolbar:
- **Dating**: tinder.com, bumble.com
- **Professional**: linkedin.com
- **Social**: discord.com, twitter.com, reddit.com
- **Messaging**: web.whatsapp.com

### 4. Test Features

#### Free Tier Testing
1. Look for text input fields
2. ConvoAI toolbar should appear
3. Try each button:
   - ✨ **Icebreaker** (generates opening lines)
   - 💬 **Reply** (suggests responses)
   - ✏️ **Rewrite** (changes tone)
   - ✓ **Review** (grammar check)

#### Usage Limits
- Free users get 15 suggestions per day
- Usage bar shows remaining suggestions
- After 15 uses, upgrade prompt appears

#### Premium Testing
- Click "Upgrade to Premium" 
- Demo mode instantly activates premium
- Usage indicator shows "PREMIUM" badge
- Unlimited suggestions available

### 5. Context Detection
- **LinkedIn**: Should show "💼 Professional Mode"
- **Tinder**: Should show "💕 Dating Mode"  
- **Discord**: Should show "👥 Social Mode"

## Expected Behavior
✅ Toolbar appears on supported sites
✅ AI suggestions generate within 2-3 seconds
✅ Usage tracking works correctly
✅ Context detection shows appropriate mode
✅ Upgrade flow works smoothly
✅ Premium features unlock immediately

## Troubleshooting
- **No toolbar**: Check if site is in manifest.json matches
- **AI errors**: Ensure Chrome AI flags are enabled
- **Slow responses**: AI model may still be downloading
- **No context**: Normal for unsupported sites

## Demo Script (2 minutes)
1. **Open LinkedIn** → Show professional context detection
2. **Generate icebreaker** → Show AI-powered networking message
3. **Switch to Tinder** → Show dating context change
4. **Use 15 suggestions** → Trigger upgrade prompt
5. **Upgrade to premium** → Show unlimited access
6. **Test on Discord** → Show social context

Ready for contest demo! 🚀