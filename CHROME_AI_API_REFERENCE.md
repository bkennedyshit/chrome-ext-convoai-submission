# Chrome AI API Reference for ConvoAI Pro

## Critical Fixes Applied

### 1. Namespace Correction
**Problem**: Using `window.ai` in Chrome Extensions causes `TypeError`
**Solution**: Use `self.ai` (or `chrome.aiOriginTrial`) for extensions

### 2. Manifest Updates Required
Added to `public/manifest.json`:
- Permission: `"aiLanguageModelOriginTrial"`
- Trial token placeholder (you must replace this!)

## API Function Mapping

| Feature | Chrome API Call | Purpose |
|---------|----------------|---------|
| **Prompt API** | `self.ai.languageModel.create()` | Dynamic prompts, reply suggestions |
| **Writer API** | `self.ai.writer.create()` | Original content generation (Icebreaker) |
| **Rewriter API** | `self.ai.rewriter.create()` | Tone adjustment (casual/formal) |
| **Proofreader API** | `self.ai.proofreader.create()` | Grammar and typo fixes |
| **Summarizer API** | `self.ai.summarizer.create()` | Text summarization |
| **Translator API** | `self.ai.translator.create()` | Multilingual translation |

## Next Steps to Fix TypeError

### Step 1: Get Your Origin Trial Token
1. Go to: https://developer.chrome.com/origintrials/#/trials/active
2. Register your extension ID
3. Copy the generated token
4. Replace `YOUR_ORIGIN_TRIAL_TOKEN_HERE` in `public/manifest.json`

### Step 2: Verify Chrome Flags
Enable these in `chrome://flags`:
- `#optimization-guide-on-device-model` → Enabled BypassPerfRequirement
- `#prompt-api-for-gemini-nano` → Enabled

### Step 3: Reload Extension
1. Go to `chrome://extensions`
2. Toggle Developer mode ON
3. Click "Reload" on your extension
4. Test the AI features

## Code Example: Using Writer API (Icebreaker)

```javascript
// This is now implemented in src/services/aiApiService.js
const ai = self.ai; // Correct namespace for extensions
const writer = await ai.writer.create();
const message = await writer.write("Write a professional networking message");
console.log(message);
```

## Troubleshooting

### Still Getting TypeError?
1. Check token expiration date
2. Verify extension ID matches registered ID
3. Ensure Chrome version supports Gemini Nano (127+)
4. Check console for specific error messages

### API Not Available?
- Token might be expired or invalid
- Chrome flags not enabled
- Gemini Nano model not downloaded yet
