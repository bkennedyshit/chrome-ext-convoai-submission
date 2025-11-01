# Changelog

## v1.1.0 - UX Improvements (Current)

### Fixed
- **Removed "Use" button** - Caused insertion issues, replaced with Copy-only
- **Shortened AI responses** - Now 1-3 sentences max for natural conversations
- **Fixed whitespace gaps** - Removed excessive line breaks in responses
- **Fixed Review/Rewrite** - Now works on what YOU type, not page content
- **Fixed flickering** - Toolbar reuses same instance instead of recreating
- **Fixed Facebook blocking** - Extension waits for page to load before injecting
- **Fixed context resets** - Toolbar updates without destroying component

### Changed
- All AI responses are SHORT (1-3 sentences) for real conversations
- Review (✓) and Rewrite (✏️) now work on text you type in the input box
- Copy button shows "✓ Copied" feedback
- Increased debounce to 200ms for better stability
- Facebook-specific handling with 2-second delay

### Improved
- Better markdown formatting (removes excessive whitespace)
- Clearer button tooltips
- More conversational prompts
- Better error isolation from host pages

## v1.0.0 - Initial Release

### Features
- Chrome AI APIs integration (Gemini Nano)
- Icebreaker, Reply, Rewrite, Review tools
- Context detection for different sites
- Usage tracking and limits
- Multi-site support (Facebook, Instagram, Tinder, etc.)
