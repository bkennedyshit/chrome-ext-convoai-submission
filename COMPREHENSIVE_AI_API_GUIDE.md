# Complete Chrome AI API Integration Guide for ConvoAI

## 🔌 API Usage: How Each API is Integrated

### 1. **Prompt API** - Dynamic Conversations
```javascript
// Location: src/services/aiApiService.js - generatePrompt()
// Used for: Chat responses, contextual replies

const session = await LanguageModel.create({
  expectedInputs: [{ type: "text", languages: ["en"] }],
  expectedOutputs: [{ type: "text", languages: ["en"] }]
});
const result = await session.prompt(userInput);
```

**Integration in ConvoAI:**
- **Chat Feature**: Main conversational AI
- **Reply Feature**: Context-aware responses to messages
- **Custom Prompts**: User-defined conversation assistance

### 2. **Writer API** - Original Content Generation
```javascript
// Location: src/services/aiApiService.js - write()
// Used for: Icebreaker messages

const writer = await Writer.create({
  tone: 'casual',           // casual, formal
  format: 'plain-text',     // plain-text, markdown
  length: 'short'           // short, medium, long
});
const result = await writer.write(prompt, { context: conversationContext });
```

**Integration in ConvoAI:**
- **Icebreaker Feature**: Generates opening messages
- **Context-Aware**: Uses detected platform/conversation type
- **Tone Matching**: Adjusts based on dating/professional/social context

### 3. **Rewriter API** - Content Improvement
```javascript
// Location: src/services/aiApiService.js - rewrite()
// Used for: Message tone adjustment

const rewriter = await Rewriter.create({
  tone: 'more-casual',      // more-formal, as-is, more-casual
  length: 'as-is',          // shorter, as-is, longer
  format: 'plain-text'
});
const result = await rewriter.rewrite(text, { context: conversationContext });
```

**Integration in ConvoAI:**
- **Rewrite Feature**: Improves user-typed messages
- **Context-Sensitive**: Formal for LinkedIn, casual for dating apps
- **Tone Adjustment**: Matches detected conversation style

### 4. **Proofreader API** - Grammar & Style Checking
```javascript
// Location: src/services/aiApiService.js - proofread()
// Used for: Message review and correction

const proofreader = await Proofreader.create({
  expectedInputLanguages: ['en']
});
const result = await proofreader.proofread(text);
// Returns: { corrected: string, corrections: array }
```

**Integration in ConvoAI:**
- **Review Feature**: Grammar and style checking
- **Context Tips**: Provides platform-specific advice
- **Correction Display**: Shows improvements with explanations

## 🧠 Implementation Details: Context-Aware Features

### Context Detection Flow
```
1. Page Load → extractConversationContext()
2. Platform Detection → Facebook/Instagram/WhatsApp/etc.
3. Message Extraction → Recent conversation history
4. Context Classification → Dating/Professional/Social/Networking
5. Tone Analysis → Casual/Formal/Flirty/Professional
6. AI Enhancement → Feed context to APIs
```

### Platform-Specific Selectors
```javascript
// Facebook/Messenger
'[role="row"] [dir="auto"]', '.x1lliihq'

// Instagram  
'[role="row"] span', '.x193iq5w'

// WhatsApp Web
'.message-in span.selectable-text', 'span.copyable-text'

// Discord
'.messageContent-2qWWxC'

// Dating Apps
'[class*="messageText"]'

// LinkedIn
'.msg-s-message-list__event span'
```

### Context Enhancement Process
```javascript
// Example: Enhanced Icebreaker with Context
const context = extractConversationContext();
const contextualPrompt = contextService.getContextPrompts(context.contextType, 'icebreaker');

const prompt = `${contextualPrompt}
Platform: ${context.platform}
Recent context: ${context.messages.slice(-3).join('\n')}
Conversation tone: ${context.conversationTone}

Write ONE SHORT opening message that fits this context perfectly.`;

const result = await aiService.write(prompt, { 
  tone: context.contextType === 'professional' ? 'formal' : 'casual' 
});
```

## 🔧 Troubleshooting: Common Issues & Solutions

### 1. **TypeError: Cannot read properties of undefined**
```
Problem: Using window.ai instead of self.ai in extensions
Solution: All APIs use self.LanguageModel, self.Writer, etc.
```

### 2. **API Not Available Errors**
```javascript
// Check availability before use
const availability = await LanguageModel.availability();
if (availability === 'unavailable') {
  throw new Error('Gemini Nano not available on this device');
}
```

### 3. **Origin Trial Token Issues**
```
Problem: Invalid or expired token
Solution: 
1. Get new token from https://developer.chrome.com/origintrials/
2. Update manifest.json with correct token
3. Ensure extension ID matches registered ID
```

### 4. **Chrome Flags Not Enabled**
```
Required flags in chrome://flags:
- #optimization-guide-on-device-model → Enabled BypassPerfRequirement  
- #prompt-api-for-gemini-nano → Enabled
- #writer-api-for-gemini-nano → Enabled
- #rewriter-api-for-gemini-nano → Enabled
- #proofreader-api-for-gemini-nano → Enabled
```

### 5. **Model Download Issues**
```javascript
// Monitor download progress
const sessionOptions = {
  monitor(m) {
    m.addEventListener('downloadprogress', (e) => {
      console.log(`Gemini Nano download: ${Math.round(e.loaded * 100)}%`);
    });
  }
};
```

### 6. **Context Extraction Failures**
```javascript
// Robust error handling
function extractMessagesFromSelectors(selectors) {
  let messages = [];
  for (const selector of selectors) {
    try {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        // Extract and filter messages
        messages = Array.from(elements)
          .map(el => el.textContent?.trim())
          .filter(text => text && text.length > 2 && text.length < 400);
        if (messages.length > 0) break;
      }
    } catch (e) {
      console.log('Selector failed:', selector, e);
    }
  }
  return messages;
}
```

## ⚡ Optimization: Performance & New Features

### 1. **Session Caching**
```javascript
// Cache sessions for better performance
export const aiService = {
  sessions: {
    prompt: null,
    writer: null,
    rewriter: null,
    proofreader: null
  },
  
  // Reuse sessions instead of creating new ones
  async getOrCreateSession(type, options) {
    if (!this.sessions[type]) {
      this.sessions[type] = await this.createSession(type, options);
    }
    return this.sessions[type];
  }
};
```

### 2. **Streaming for Better UX**
```javascript
// Use streaming for long responses
async generatePromptStreaming(userInput, onChunk) {
  const session = await LanguageModel.create();
  const stream = session.promptStreaming(userInput);
  
  let fullResponse = '';
  for await (const chunk of stream) {
    fullResponse = chunk;
    if (onChunk) onChunk(chunk); // Update UI incrementally
  }
  return fullResponse;
}
```

### 3. **Context Caching**
```javascript
// Cache extracted context to avoid re-parsing
let contextCache = {
  url: null,
  context: null,
  timestamp: null
};

function extractConversationContext() {
  const currentUrl = window.location.href;
  const now = Date.now();
  
  // Use cached context if same page and recent (< 30 seconds)
  if (contextCache.url === currentUrl && 
      contextCache.timestamp && 
      (now - contextCache.timestamp) < 30000) {
    return contextCache.context;
  }
  
  // Extract fresh context
  const context = performContextExtraction();
  contextCache = { url: currentUrl, context, timestamp: now };
  return context;
}
```

### 4. **New Feature Ideas**
```javascript
// Sentiment Analysis
async analyzeSentiment(text) {
  const prompt = `Analyze the sentiment of this message: "${text}"
  Return: positive, negative, or neutral with confidence score.`;
  return await this.generatePrompt(prompt);
}

// Language Detection
async detectLanguage(text) {
  const prompt = `What language is this text: "${text}"? 
  Return just the language name.`;
  return await this.generatePrompt(prompt);
}

// Conversation Summary
async summarizeConversation(messages) {
  const conversation = messages.join('\n');
  const prompt = `Summarize this conversation in 1-2 sentences: ${conversation}`;
  return await this.generatePrompt(prompt);
}
```

## 🧪 Testing: Verification Methods

### 1. **API Availability Testing**
```javascript
// Test all APIs are available
async function testApiAvailability() {
  const tests = {
    prompt: 'LanguageModel' in self,
    writer: 'Writer' in self,
    rewriter: 'Rewriter' in self,
    proofreader: 'Proofreader' in self
  };
  
  console.log('API Availability:', tests);
  
  // Test actual creation
  for (const [api, available] of Object.entries(tests)) {
    if (available) {
      try {
        const availability = await self[api === 'prompt' ? 'LanguageModel' : api.charAt(0).toUpperCase() + api.slice(1)].availability();
        console.log(`${api} availability:`, availability);
      } catch (e) {
        console.error(`${api} test failed:`, e);
      }
    }
  }
}
```

### 2. **Context Detection Testing**
```javascript
// Test context extraction on different platforms
function testContextDetection() {
  const context = extractConversationContext();
  console.log('Detected Context:', {
    platform: context.platform,
    contextType: context.contextType,
    messagesFound: context.messages?.length || 0,
    conversationTone: context.conversationTone,
    participants: context.participants
  });
}
```

### 3. **Feature Integration Testing**
```javascript
// Test each feature with mock data
async function testFeatures() {
  const testCases = [
    { feature: 'icebreaker', input: '', expected: 'greeting message' },
    { feature: 'reply', input: 'How are you?', expected: 'contextual response' },
    { feature: 'rewrite', input: 'hey whats up', expected: 'improved message' },
    { feature: 'review', input: 'Hello their', expected: 'corrected grammar' }
  ];
  
  for (const test of testCases) {
    try {
      console.log(`Testing ${test.feature}...`);
      // Simulate feature usage
      const result = await simulateFeature(test.feature, test.input);
      console.log(`✅ ${test.feature} result:`, result);
    } catch (e) {
      console.error(`❌ ${test.feature} failed:`, e);
    }
  }
}
```

### 4. **Performance Testing**
```javascript
// Measure API response times
async function benchmarkApis() {
  const testText = "Hello, how are you doing today?";
  const apis = ['prompt', 'writer', 'rewriter', 'proofreader'];
  
  for (const api of apis) {
    const start = performance.now();
    try {
      await aiService[api === 'prompt' ? 'generatePrompt' : api](testText);
      const duration = performance.now() - start;
      console.log(`${api} took ${duration.toFixed(2)}ms`);
    } catch (e) {
      console.error(`${api} benchmark failed:`, e);
    }
  }
}
```

### 5. **End-to-End Testing**
```javascript
// Complete workflow test
async function e2eTest() {
  console.log('🧪 Starting E2E Test...');
  
  // 1. Test context detection
  const context = extractConversationContext();
  console.log('✅ Context detected:', context.platform);
  
  // 2. Test icebreaker generation
  const icebreaker = await aiService.write('Generate a friendly greeting');
  console.log('✅ Icebreaker generated:', icebreaker.slice(0, 50) + '...');
  
  // 3. Test reply suggestion
  const reply = await aiService.generatePrompt('Suggest a reply to: "How was your day?"');
  console.log('✅ Reply suggested:', reply.slice(0, 50) + '...');
  
  // 4. Test rewrite
  const rewritten = await aiService.rewrite('hey whats up');
  console.log('✅ Text rewritten:', rewritten);
  
  // 5. Test proofreading
  const proofread = await aiService.proofread('Hello their, how are you?');
  console.log('✅ Text proofread:', proofread.corrected);
  
  console.log('🎉 E2E Test Complete!');
}
```

## 🚀 Quick Test Commands

Add these to your browser console on any page with the extension loaded:

```javascript
// Test API availability
await testApiAvailability();

// Test context detection
testContextDetection();

// Test all features
await testFeatures();

// Run performance benchmark
await benchmarkApis();

// Full end-to-end test
await e2eTest();
```

This comprehensive integration ensures your ConvoAI extension leverages Chrome's AI APIs effectively with intelligent context awareness!