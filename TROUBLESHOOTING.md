# ConvoAI Troubleshooting Guide

## 🚨 Critical Setup Issues

### 1. TypeError: Cannot read properties of undefined (reading 'languageModel')
**Cause**: Using `window.ai` instead of `self.ai` in Chrome extensions
**Solution**: 
```javascript
// ❌ Wrong
const session = await window.ai.languageModel.create();

// ✅ Correct  
const session = await LanguageModel.create();
```

### 2. Origin Trial Token Issues
**Symptoms**: APIs return "not available" or undefined
**Solutions**:
1. Get new token from https://developer.chrome.com/origintrials/
2. Ensure extension ID matches registered ID
3. Check token expiration date
4. Update `manifest.json` with correct token

### 3. Chrome Flags Not Enabled
**Required flags in `chrome://flags`**:
- `#optimization-guide-on-device-model` → **Enabled BypassPerfRequirement**
- `#prompt-api-for-gemini-nano` → **Enabled**
- `#writer-api-for-gemini-nano` → **Enabled** 
- `#rewriter-api-for-gemini-nano` → **Enabled**
- `#proofreader-api-for-gemini-nano` → **Enabled**

## 🔧 API-Specific Issues

### Prompt API
```javascript
// Check availability
const availability = await LanguageModel.availability();
console.log('Prompt API:', availability); // Should be 'readily' or 'after-download'

// Common error: Session not destroyed
const session = await LanguageModel.create();
const result = await session.prompt('Hello');
session.destroy(); // ← Don't forget this!
```

### Writer API
```javascript
// Check availability
const availability = await Writer.availability();
console.log('Writer API:', availability);

// Common error: Invalid options
const writer = await Writer.create({
  tone: 'casual',        // ✅ Valid: 'casual', 'formal'
  length: 'short',       // ✅ Valid: 'short', 'medium', 'long'
  format: 'plain-text'   // ✅ Valid: 'plain-text', 'markdown'
});
```

### Rewriter API
```javascript
// Common error: Invalid tone values
const rewriter = await Rewriter.create({
  tone: 'more-casual',   // ✅ Valid: 'more-formal', 'as-is', 'more-casual'
  length: 'as-is',       // ✅ Valid: 'shorter', 'as-is', 'longer'
  format: 'plain-text'
});
```

### Proofreader API
```javascript
// Check result structure
const result = await proofreader.proofread('Hello their');
console.log(result.corrected);   // Corrected text
console.log(result.corrections); // Array of corrections
```

## 🌐 Context Detection Issues

### Platform Not Detected
**Symptoms**: Generic context instead of platform-specific
**Debug**:
```javascript
// Test context detection
const context = extractConversationContext();
console.log('Platform:', context.platform);
console.log('Messages found:', context.messages?.length);
```

**Solutions**:
1. Check if selectors match current page structure
2. Platform may have updated their DOM structure
3. Add new selectors for platform updates

### No Messages Extracted
**Symptoms**: Empty messages array
**Debug**:
```javascript
// Test individual selectors
const selectors = ['[role="row"] span', '.message span'];
selectors.forEach(selector => {
  const elements = document.querySelectorAll(selector);
  console.log(`${selector}: ${elements.length} elements`);
});
```

**Solutions**:
1. Inspect page DOM to find correct selectors
2. Platform may use dynamic class names
3. Wait for content to load before extraction

## 🎯 Feature-Specific Issues

### Icebreaker Not Contextual
**Symptoms**: Generic messages instead of platform-appropriate
**Debug**:
```javascript
const context = extractConversationContext();
console.log('Context type:', context.contextType);
console.log('Conversation tone:', context.conversationTone);
```

### Reply Not Relevant
**Symptoms**: Responses don't match conversation
**Debug**:
```javascript
const context = extractConversationContext();
console.log('Last message:', context.lastMessage);
console.log('Recent messages:', context.messages);
```

## 🚀 Performance Issues

### Slow API Responses
**Symptoms**: Long delays before responses
**Debug**:
```javascript
// Benchmark API performance
const start = performance.now();
const result = await aiService.generatePrompt('Hello');
console.log(`Response time: ${performance.now() - start}ms`);
```

**Solutions**:
1. Use session caching for repeated calls
2. Implement streaming for long responses
3. Check if Gemini Nano is fully downloaded

## 🧪 Testing & Debugging

### Quick Test Commands
```javascript
// Test in browser console
await testConvoAI();     // Full test suite
await testAPIs();        // API availability
testContext();           // Context detection

// Manual API test
const session = await LanguageModel.create();
const result = await session.prompt('Say hello');
console.log(result);
session.destroy();
```

## 📋 Diagnostic Checklist

### Before Reporting Issues:
- [ ] Chrome version 127+ installed
- [ ] All required flags enabled in `chrome://flags`
- [ ] Valid Origin Trial token in manifest
- [ ] Extension reloaded after changes
- [ ] Gemini Nano model downloaded (check `chrome://components`)
- [ ] No console errors in DevTools
- [ ] Tested on supported platforms (Facebook, Instagram, etc.)

## Permissions Policy Violations (FIXED)

**Issue**: Chrome console shows `[Violation] Permissions policy violation: unload is not allowed in this document`

**Cause**: Modern Chrome versions block `unload` events for security. This can come from host page scripts (like jQuery) and affect extension stability.

**Solution**: The extension now:
- Uses `visibilitychange` events instead of `unload` for cleanup
- Saves context to storage every 2 seconds
- Isolates itself from host page errors
- Includes error boundaries to prevent crashes
- Suppresses unload warnings from host pages

**What to do**:
1. Reload the extension in `chrome://extensions`
2. Refresh the page where you're using the extension
3. The violations may still appear in console (from host page scripts) but won't break the extension anymore

## Extension Flickering/Resetting (FIXED)

**Issue**: Toolbar flickers on screen, resets after typing a few keys, or constantly recreates itself

**Cause**: The `focusin` event was firing repeatedly on sites like Facebook, causing the toolbar to be destroyed and recreated constantly

**Solution**: The extension now:
- Reuses the same toolbar instance instead of recreating it
- Only shows toolbar when switching to a new input field
- Updates content without destroying the component
- Hides toolbar when clicking outside instead of destroying it
- Waits 2 seconds on Facebook for their React to load before initializing

## Facebook Chat Not Loading (FIXED)

**Issue**: Facebook Messenger chats don't load or are blocked when extension is active

**Cause**: Extension was interfering with Facebook's React framework during initialization

**Solution**: 
- Extension now waits for Facebook's page to stabilize before injecting
- Uses `execCommand` for better compatibility with Facebook's contentEditable inputs
- Stops event propagation to prevent interference with Facebook's event handlers

**What to do**:
1. Reload the extension in `chrome://extensions`
2. Hard refresh Facebook (Ctrl+Shift+R or Cmd+Shift+R)
3. Wait 2-3 seconds for the page to fully load before clicking on a chat

---

# Troubleshooting Guide

## Facebook/Instagram Loading Block

### Root Causes Identified
1. **Event Listener Conflicts**: Aggressive `focusin` and `click` listeners were attaching immediately to the entire document, potentially interfering with FB/IG's dynamic content loading.
2. **No `run_at` specified**: Content script was running at default timing, which could conflict with page initialization.

### Fixes Applied
1. ✅ Added `run_at: "document_idle"` to manifest.json - ensures script runs after page load
2. ✅ Added debouncing (100-150ms) to event listeners - prevents rapid firing that blocks page rendering
3. ✅ Changed to passive event listeners - tells browser these won't call `preventDefault()`
4. ✅ Removed aggressive `click` listener - only using `focusin` now to reduce interference

### How to Test
1. Rebuild the extension: `npm run build`
2. Reload the extension in Chrome
3. Visit Facebook or Instagram
4. Check DevTools Console (F12) for errors:
   - Look for errors prefixed with your extension ID
   - Check for "Violation" warnings about long-running handlers
5. Monitor page load time - should be normal now

### If Still Blocked
Try these steps in order:

**Step 1: Isolate the problem**
```javascript
// Temporarily comment out sections in main.jsx
// Comment out the focusin listener first:
/*
document.addEventListener('focusin', (e) => {
  // ... entire listener
}, { passive: true, capture: false });
*/
```

**Step 2: Check for specific site conflicts**
Add site-specific guards:
```javascript
// At top of injectWingman()
const hostname = window.location.hostname;
if (hostname.includes('facebook.com') || hostname.includes('instagram.com')) {
  // Add extra delay for FB/IG
  setTimeout(() => {
    // Initialize listeners here
  }, 2000);
  return;
}
```

**Step 3: Use more specific selectors**
Instead of matching all inputs, target specific ones:
```javascript
const isInput = e.target.matches(
  'textarea[data-testid], input[type="text"]:not([type="hidden"])'
);
```

## Input Box Not Accepting Typing

### Root Causes Identified
1. **Z-index conflicts**: Other elements might be overlaying the input
2. **pointer-events issues**: CSS might be blocking interaction
3. **Focus stealing**: JavaScript might be preventing focus

### Fixes Applied
1. ✅ Increased z-index to maximum (2147483647)
2. ✅ Added `isolation: isolate` to create new stacking context
3. ✅ Added `pointer-events: auto !important` to input with fallbacks
4. ✅ Added `user-select: text !important` to ensure text selection works
5. ✅ Removed conflicting z-index values from child elements

### How to Test
1. Open your extension popup
2. Try clicking in the input box
3. Try typing - characters should appear
4. Check DevTools:
   - Right-click the input → Inspect
   - In Elements panel, check:
     - `pointer-events` should be `auto`
     - No `disabled` or `readonly` attributes
     - Z-index is high enough
   - In Event Listeners tab, check for:
     - Any `preventDefault()` calls on `click` or `mousedown`
     - Focus-stealing listeners

### Debugging Steps

**Step 1: Check CSS Overlay**
```javascript
// In DevTools Console, run:
document.querySelector('.chat-input').style.border = '3px solid red';
// Can you see the red border? If not, something is covering it.
```

**Step 2: Check pointer-events**
```javascript
// In DevTools Console:
const input = document.querySelector('.chat-input');
console.log(window.getComputedStyle(input).pointerEvents);
// Should output: "auto"
```

**Step 3: Check for disabled state**
```javascript
// In DevTools Console:
const input = document.querySelector('.chat-input');
console.log('Disabled:', input.disabled);
console.log('ReadOnly:', input.readOnly);
// Both should be false
```

**Step 4: Force focus**
```javascript
// In DevTools Console:
const input = document.querySelector('.chat-input');
input.focus();
input.click();
// Does it work now?
```

**Step 5: Check Event Listeners**
1. In DevTools, select the input element
2. Go to "Event Listeners" tab
3. Look for:
   - `click` listeners with `preventDefault()`
   - `mousedown` listeners that might block
   - `focus` listeners that might interfere
4. Try unchecking them one by one

### Common Issues & Solutions

**Issue: Input appears but can't click it**
- **Cause**: Z-index or overlay problem
- **Solution**: Check parent containers' z-index, ensure no absolute positioned elements overlap

**Issue: Can click but can't type**
- **Cause**: `disabled` or `readonly` attribute, or `pointer-events: none`
- **Solution**: Check HTML attributes and computed CSS

**Issue: Types but text disappears**
- **Cause**: React state not updating, or value being reset
- **Solution**: Check `onChange` handler, ensure `value` and `onChange` are properly connected

**Issue: Focus immediately lost**
- **Cause**: Another element stealing focus
- **Solution**: Check for `focus()` calls in useEffect or event handlers

### Additional Checks

**Check React DevTools**
1. Install React DevTools extension
2. Find the WingmanToolbar component
3. Check the `chatInput` state value
4. Try manually changing it - does the input update?

**Check for CSS conflicts**
```css
/* Add to app.css if needed */
.chat-input {
  all: unset !important;
  /* Then re-add only needed styles */
  flex: 1;
  color: #e8eaed !important;
  font-size: 14px;
  padding: 8px;
}
```

## General Debugging Tips

### Enable Verbose Logging
The code already has console.log statements. Check them in DevTools:
```javascript
// You should see:
// "ConvoAI: Content script loaded!"
// "ConvoAI: Focus detected on: [element]"
// "ConvoAI: Valid input detected, showing toolbar"
// "Input changed: [value]"
// "Key pressed: [key]"
```

### Check Extension Errors
1. Go to `chrome://extensions`
2. Enable "Developer mode"
3. Click "Errors" button on your extension
4. Look for JavaScript errors

### Test in Isolation
1. Create a simple HTML file:
```html
<!DOCTYPE html>
<html>
<body>
  <input type="text" class="test-input" placeholder="Test typing here">
  <script>
    // Test if basic input works
    document.querySelector('.test-input').addEventListener('input', (e) => {
      console.log('Input works:', e.target.value);
    });
  </script>
</body>
</html>
```
2. Load it in Chrome
3. Inject your extension
4. Does the input work on this simple page?

### Site-Specific Issues

**Facebook/Instagram**
- Use `contenteditable` divs instead of `<input>` elements
- Heavy React usage - may need special event dispatching
- Dynamic content loading - wait for elements to be ready

**Twitter/X**
- Uses `contenteditable` with `role="textbox"`
- May need to trigger React's synthetic events

**WhatsApp Web**
- Uses `contenteditable` divs
- May have aggressive focus management

## Quick Fixes Reference

### If page loading is still blocked:
```javascript
// Add to manifest.json
"run_at": "document_end"  // Try this instead of document_idle
```

### If input still won't work:
```javascript
// Add to WingmanToolbar.jsx, in the input element:
onClick={(e) => e.stopPropagation()}
onMouseDown={(e) => e.stopPropagation()}
```

### If specific sites are problematic:
```javascript
// Add to main.jsx
const problematicSites = ['facebook.com', 'instagram.com'];
if (problematicSites.some(site => window.location.hostname.includes(site))) {
  // Use more conservative approach
  return;
}
```

## Need More Help?

1. Check the browser console for errors
2. Check the extension's background page console
3. Use React DevTools to inspect component state
4. Test on different websites to isolate the issue
5. Try disabling other extensions to rule out conflicts
