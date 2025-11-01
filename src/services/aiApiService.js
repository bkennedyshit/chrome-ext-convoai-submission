// Chrome AI API Service - All Gemini Nano interactions
// Uses global API objects (Writer, Rewriter, etc.) available via Origin Trial

export const aiService = {
  // Session cache for reuse (better performance)
  sessions: {
    prompt: null,
    writer: null,
    rewriter: null,
    proofreader: null
  },

  // Prompt API - Dynamic prompts with multimodal support
  // Supports text, image, and audio inputs
  async generatePrompt(userInput, options = {}) {
    if (!('LanguageModel' in self)) {
      throw new Error('Prompt API not available. Enable chrome://flags/#prompt-api-for-gemini-nano and restart Chrome.');
    }
    
    const availability = await LanguageModel.availability();
    if (availability === 'unavailable') {
      throw new Error('Gemini Nano not available on this device. Check system requirements.');
    }
    
    // Don't throw error for 'downloadable' or 'downloading' - create() will handle it
    const sessionOptions = {
      expectedInputs: [
        { type: "text", languages: ["en"] }
      ],
      expectedOutputs: [
        { type: "text", languages: ["en"] }
      ],
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          console.log(`Gemini Nano download: ${Math.round(e.loaded * 100)}%`);
        });
      },
      ...options
    };
    
    const session = await LanguageModel.create(sessionOptions);
    const result = await session.prompt(userInput);
    session.destroy();
    return result;
  },

  // Proofreader API - Grammar correction
  // Returns ProofreadResult with { corrected: string, corrections: array }
  async proofread(text, options = {}) {
    if (!('Proofreader' in self)) {
      throw new Error('Proofreader API not available. Enable chrome://flags/#proofreader-api-for-gemini-nano');
    }
    
    const availability = await Proofreader.availability();
    if (availability === 'unavailable') {
      throw new Error('Gemini Nano not available on this device. Check system requirements.');
    }
    
    // Don't throw error for 'downloadable' or 'downloading' - create() will handle it
    const proofreaderOptions = {
      expectedInputLanguages: options.expectedInputLanguages || ['en'],
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          console.log(`Gemini Nano download: ${Math.round(e.loaded * 100)}%`);
        });
      },
      ...options
    };
    
    const proofreader = await Proofreader.create(proofreaderOptions);
    const result = await proofreader.proofread(text);
    proofreader.destroy();
    return result;
  },

  // Writer API - Original content generation (for Icebreaker feature)
  async write(prompt, options = {}) {
    if (!('Writer' in self)) {
      throw new Error('Writer API not available. Enable chrome://flags/#writer-api-for-gemini-nano');
    }
    
    const availability = await Writer.availability();
    if (availability === 'unavailable') {
      throw new Error('Gemini Nano not available on this device. Check system requirements.');
    }
    
    // Don't throw error for 'downloadable' or 'downloading' - create() will handle it
    const writerOptions = {
      tone: options.tone || 'casual',
      format: options.format || 'plain-text',
      length: options.length || 'medium',
      expectedInputLanguages: options.expectedInputLanguages || ['en'],
      expectedContextLanguages: options.expectedContextLanguages || ['en'],
      outputLanguage: options.outputLanguage || 'en',
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          console.log(`Gemini Nano download: ${Math.round(e.loaded * 100)}%`);
        });
      },
      ...options
    };
    
    const writer = await Writer.create(writerOptions);
    const result = await writer.write(prompt, options.context ? { context: options.context } : undefined);
    writer.destroy();
    return result;
  },

  // Rewriter API - Content improvement (tone adjustment)
  // tone: 'more-formal', 'as-is', 'more-casual'
  // length: 'shorter', 'as-is', 'longer'
  // format: 'as-is', 'markdown', 'plain-text'
  async rewrite(text, options = {}) {
    if (!('Rewriter' in self)) {
      throw new Error('Rewriter API not available. Enable chrome://flags/#rewriter-api-for-gemini-nano');
    }
    
    const availability = await Rewriter.availability();
    if (availability === 'unavailable') {
      throw new Error('Gemini Nano not available on this device. Check system requirements.');
    }
    
    // Don't throw error for 'downloadable' or 'downloading' - create() will handle it
    const rewriterOptions = {
      tone: options.tone || 'more-casual',
      format: options.format || 'plain-text',
      length: options.length || 'as-is',
      expectedInputLanguages: options.expectedInputLanguages || ['en'],
      expectedContextLanguages: options.expectedContextLanguages || ['en'],
      outputLanguage: options.outputLanguage || 'en',
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          console.log(`Gemini Nano download: ${Math.round(e.loaded * 100)}%`);
        });
      },
      ...options
    };
    
    const rewriter = await Rewriter.create(rewriterOptions);
    const result = await rewriter.rewrite(text, options.context ? { context: options.context } : undefined);
    rewriter.destroy();
    return result;
  },

  // Streaming version for chat (better UX for long responses)
  async generatePromptStreaming(userInput, onChunk, options = {}) {
    if (!('LanguageModel' in self)) {
      throw new Error('Prompt API not available. Enable chrome://flags/#prompt-api-for-gemini-nano and restart Chrome.');
    }
    
    const availability = await LanguageModel.availability();
    if (availability === 'unavailable') {
      throw new Error('Gemini Nano not available on this device. Check system requirements.');
    }
    
    const sessionOptions = {
      expectedInputs: [
        { type: "text", languages: ["en"] }
      ],
      expectedOutputs: [
        { type: "text", languages: ["en"] }
      ],
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          console.log(`Gemini Nano download: ${Math.round(e.loaded * 100)}%`);
        });
      },
      ...options
    };
    
    const session = await LanguageModel.create(sessionOptions);
    const stream = session.promptStreaming(userInput);
    
    let fullResponse = '';
    for await (const chunk of stream) {
      fullResponse = chunk;
      if (onChunk) onChunk(chunk);
    }
    
    session.destroy();
    return fullResponse;
  },

  // Destroy all cached sessions (cleanup)
  destroyAllSessions() {
    Object.values(this.sessions).forEach(session => {
      if (session) {
        try {
          session.destroy();
        } catch (e) {
          console.warn('Failed to destroy session:', e);
        }
      }
    });
    this.sessions = {
      prompt: null,
      writer: null,
      rewriter: null,
      proofreader: null
    };
  },

  // Check API availability
  async checkAvailability() {
    return {
      prompt: 'LanguageModel' in self,
      proofreader: 'Proofreader' in self,
      writer: 'Writer' in self,
      rewriter: 'Rewriter' in self
    };
  }
};
