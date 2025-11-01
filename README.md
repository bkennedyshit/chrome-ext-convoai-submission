# ConvoAI Pro

Universal AI-powered conversation assistant using Chrome's built-in Gemini Nano APIs with **context-aware intelligence**. Perfect for dating, networking, professional communication, and social interactions.

## 🧠 Context-Aware Features

ConvoAI automatically detects and adapts to your conversation context:

- **Platform Detection**: Recognizes Facebook, Instagram, WhatsApp, Discord, Dating apps, LinkedIn, Twitter/X
- **Conversation Type**: Identifies dating, professional, social, or networking contexts  
- **Tone Analysis**: Detects formal, casual, flirty, or professional conversation tones
- **Smart Suggestions**: Tailors responses based on detected context and platform
- **Visual Indicators**: Shows detected context with platform icons in the toolbar

## 🛠 Technology Stack

### Frontend & UI
- **React 18.3.1** - Modern component-based UI framework
- **React DOM** - Browser rendering engine  
- **JSX** - Component template syntax
- **Modern CSS3** - Flexbox, Grid, animations
- **CSS Modules** - Scoped component styling

### JavaScript & Build Tools
- **ES6+ JavaScript** - Modern language features (async/await, modules, destructuring)
- **Node.js 16+** - Development environment
- **NPM** - Package management
- **Vite 5.4.20** - Fast build tool and dev server
- **Rollup** - Module bundler
- **PostCSS** - CSS processing

### Chrome Extension Platform
- **Chrome Extension Manifest V3** - Modern extension architecture
- **Chrome Storage API** - Local data persistence
- **Chrome Runtime API** - Extension lifecycle
- **Content Scripts** - Web page injection and DOM manipulation

### AI & Machine Learning
- **Gemini Nano** - Google's on-device language model
- **Prompt API** - Dynamic conversation generation
- **Writer API** - Original content creation
- **Rewriter API** - Text improvement and tone adjustment
- **Proofreader API** - Grammar and style checking
- **Context Analysis** - Platform and conversation detection
- **Sentiment Analysis** - Tone and mood recognition
- **Text Processing** - Message parsing and formatting

### Architecture & Patterns
- **Component Pattern** - Modular React components
- **Service Layer Pattern** - Separated business logic
- **Observer Pattern** - Event-driven architecture
- **Singleton Pattern** - Service instances

### Code Quality & Development
- **ESLint** - JavaScript linting and standards
- **Prettier** - Code formatting
- **React Error Boundaries** - Graceful error handling

## Setup

1. Install dependencies:
```bash
npm install
```

2. Build the extension:
```bash
npm run build
```

3. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## Development

Watch mode for live rebuilding:
```bash
npm run dev
```

## Features

### 1. ✨ Icebreaker Generator (Writer API)
Generate witty, original opening lines when you have a blank text box. Perfect for starting conversations.

### 2. 💬 Conversation Saver (Prompt API)
Stuck in a conversation? Highlight the last message and get AI-suggested replies to keep things flowing.

### 3. ✏️ Tone Adjuster (Rewriter API)
Rewrite your message in different tones:
- More Casual
- More Confident  
- Funnier

### 4. ✓ Clarity Check (Proofreader + Summarizer API)
For longer messages:
- Automatically fixes grammar and typos
- Provides a one-sentence summary to confirm your message is clear

## Pricing Strategy

### Free Tier
- 15 AI suggestions per day
- All core features available
- Works on all supported platforms
- Perfect for casual users

### Premium ($4.99/month)
- Unlimited AI suggestions
- Context-aware responses
- Professional templates
- Multi-platform sync
- Conversation analytics
- Custom tone presets
- Priority support

**Why $4.99?** 
- Lower barrier to entry than competitors ($9.99+)
- Higher conversion rate from free users
- Larger addressable market (students, young professionals)
- Volume-based revenue model

## Supported Platforms

Works on dating apps and social platforms:
- **Dating**: Tinder, Bumble, Hinge
- **Social**: Discord, Twitter/X, Instagram, Facebook
- **Messaging**: WhatsApp Web, Telegram, Reddit DMs
- **Professional**: LinkedIn

## Chrome AI APIs Used

- 💭 **Prompt API**: Dynamic prompts with multimodal support
- 🔤 **Proofreader API**: Grammar correction
- 📄 **Summarizer API**: Text summarization
- 🌐 **Translator API**: Multilingual translation
- ✏️ **Writer API**: Original content generation
- 🖊️ **Rewriter API**: Content improvement with tone control

## Requirements

- Chrome 127+ with Gemini Nano enabled
- Enable at `chrome://flags/#optimization-guide-on-device-model`
