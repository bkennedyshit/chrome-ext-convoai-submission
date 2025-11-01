// Testing utilities for Chrome AI API integration
// Use these functions in browser console to verify functionality

export class ConvoAITester {
  constructor() {
    this.results = [];
  }

  // Test all Chrome AI APIs availability
  async testApiAvailability() {
    console.log('🧪 Testing Chrome AI API Availability...');
    
    const apis = [
      { name: 'LanguageModel', global: 'LanguageModel' },
      { name: 'Writer', global: 'Writer' },
      { name: 'Rewriter', global: 'Rewriter' },
      { name: 'Proofreader', global: 'Proofreader' }
    ];

    const results = {};
    
    for (const api of apis) {
      try {
        const available = api.global in self;
        results[api.name] = { available };
        
        if (available) {
          const ApiClass = self[api.global];
          const availability = await ApiClass.availability();
          results[api.name].status = availability;
          
          console.log(`✅ ${api.name}: Available (${availability})`);
        } else {
          console.log(`❌ ${api.name}: Not available`);
        }
      } catch (error) {
        results[api.name] = { available: false, error: error.message };
        console.log(`❌ ${api.name}: Error - ${error.message}`);
      }
    }
    
    this.results.push({ test: 'API Availability', results, timestamp: new Date() });
    return results;
  }

  // Test context detection on current page
  testContextDetection() {
    console.log('🧪 Testing Context Detection...');
    
    try {
      // Import the context extraction function from the content script
      const context = this.extractConversationContext();
      
      const result = {
        platform: context.platform || 'unknown',
        contextType: context.contextType || 'unknown',
        messagesFound: context.messages?.length || 0,
        conversationTone: context.conversationTone || 'unknown',
        participants: context.participants || [],
        lastMessage: context.lastMessage || null
      };
      
      console.log('✅ Context Detection Results:', result);
      this.results.push({ test: 'Context Detection', result, timestamp: new Date() });
      return result;
    } catch (error) {
      console.log('❌ Context Detection Failed:', error.message);
      return { error: error.message };
    }
  }

  // Test individual AI features
  async testAIFeatures() {
    console.log('🧪 Testing AI Features...');
    
    const testCases = [
      {
        feature: 'Prompt API',
        test: async () => {
          const session = await LanguageModel.create();
          const result = await session.prompt('Say hello in a friendly way');
          session.destroy();
          return result;
        }
      },
      {
        feature: 'Writer API',
        test: async () => {
          const writer = await Writer.create({ tone: 'casual', length: 'short' });
          const result = await writer.write('Write a friendly greeting message');
          writer.destroy();
          return result;
        }
      },
      {
        feature: 'Rewriter API',
        test: async () => {
          const rewriter = await Rewriter.create({ tone: 'more-casual' });
          const result = await rewriter.rewrite('Good morning, I hope you are well');
          rewriter.destroy();
          return result;
        }
      },
      {
        feature: 'Proofreader API',
        test: async () => {
          const proofreader = await Proofreader.create();
          const result = await proofreader.proofread('Hello their, how are you doing?');
          proofreader.destroy();
          return result;
        }
      }
    ];

    const results = {};
    
    for (const testCase of testCases) {
      try {
        console.log(`Testing ${testCase.feature}...`);
        const start = performance.now();
        const result = await testCase.test();
        const duration = performance.now() - start;
        
        results[testCase.feature] = {
          success: true,
          result: typeof result === 'string' ? result.slice(0, 100) + '...' : result,
          duration: Math.round(duration)
        };
        
        console.log(`✅ ${testCase.feature}: Success (${Math.round(duration)}ms)`);
      } catch (error) {
        results[testCase.feature] = {
          success: false,
          error: error.message
        };
        console.log(`❌ ${testCase.feature}: Failed - ${error.message}`);
      }
    }
    
    this.results.push({ test: 'AI Features', results, timestamp: new Date() });
    return results;
  }

  // Test ConvoAI service integration
  async testConvoAIService() {
    console.log('🧪 Testing ConvoAI Service Integration...');
    
    try {
      // Try to access the aiService from the extension
      const aiService = window.aiService || self.aiService;
      
      if (!aiService) {
        throw new Error('aiService not found. Make sure extension is loaded.');
      }

      const tests = [
        {
          name: 'Generate Prompt',
          test: () => aiService.generatePrompt('Write a short friendly message')
        },
        {
          name: 'Write Content',
          test: () => aiService.write('Generate an icebreaker message', { length: 'short' })
        },
        {
          name: 'Rewrite Text',
          test: () => aiService.rewrite('hey whats up', { tone: 'more-formal' })
        },
        {
          name: 'Proofread Text',
          test: () => aiService.proofread('Hello their, how are you?')
        }
      ];

      const results = {};
      
      for (const test of tests) {
        try {
          const start = performance.now();
          const result = await test.test();
          const duration = performance.now() - start;
          
          results[test.name] = {
            success: true,
            duration: Math.round(duration),
            preview: typeof result === 'string' ? result.slice(0, 50) + '...' : 'Object result'
          };
          
          console.log(`✅ ${test.name}: Success (${Math.round(duration)}ms)`);
        } catch (error) {
          results[test.name] = {
            success: false,
            error: error.message
          };
          console.log(`❌ ${test.name}: Failed - ${error.message}`);
        }
      }
      
      this.results.push({ test: 'ConvoAI Service', results, timestamp: new Date() });
      return results;
    } catch (error) {
      console.log('❌ ConvoAI Service Test Failed:', error.message);
      return { error: error.message };
    }
  }

  // Performance benchmark
  async benchmarkPerformance() {
    console.log('🧪 Running Performance Benchmark...');
    
    const testText = "Hello, how are you doing today? I hope everything is going well.";
    const iterations = 3;
    
    const benchmarks = [
      {
        name: 'Prompt API',
        test: async () => {
          const session = await LanguageModel.create();
          const result = await session.prompt(`Respond to: ${testText}`);
          session.destroy();
          return result;
        }
      },
      {
        name: 'Writer API',
        test: async () => {
          const writer = await Writer.create({ length: 'short' });
          const result = await writer.write('Write a response message');
          writer.destroy();
          return result;
        }
      }
    ];

    const results = {};
    
    for (const benchmark of benchmarks) {
      const times = [];
      
      for (let i = 0; i < iterations; i++) {
        try {
          const start = performance.now();
          await benchmark.test();
          const duration = performance.now() - start;
          times.push(duration);
        } catch (error) {
          console.log(`❌ ${benchmark.name} iteration ${i + 1} failed:`, error.message);
        }
      }
      
      if (times.length > 0) {
        const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
        const minTime = Math.min(...times);
        const maxTime = Math.max(...times);
        
        results[benchmark.name] = {
          average: Math.round(avgTime),
          min: Math.round(minTime),
          max: Math.round(maxTime),
          iterations: times.length
        };
        
        console.log(`✅ ${benchmark.name}: Avg ${Math.round(avgTime)}ms (${Math.round(minTime)}-${Math.round(maxTime)}ms)`);
      }
    }
    
    this.results.push({ test: 'Performance Benchmark', results, timestamp: new Date() });
    return results;
  }

  // Comprehensive end-to-end test
  async runFullTest() {
    console.log('🚀 Running Full ConvoAI Test Suite...');
    console.log('=====================================');
    
    const startTime = performance.now();
    
    // Run all tests
    const apiAvailability = await this.testApiAvailability();
    console.log('');
    
    const contextDetection = this.testContextDetection();
    console.log('');
    
    const aiFeatures = await this.testAIFeatures();
    console.log('');
    
    const serviceIntegration = await this.testConvoAIService();
    console.log('');
    
    const performance = await this.benchmarkPerformance();
    console.log('');
    
    const totalTime = Math.round(performance.now() - startTime);
    
    // Summary
    console.log('📊 Test Summary:');
    console.log('================');
    console.log(`Total test time: ${totalTime}ms`);
    console.log(`Tests completed: ${this.results.length}`);
    
    // Check for critical failures
    const criticalFailures = [];
    if (!apiAvailability.LanguageModel?.available) criticalFailures.push('LanguageModel API');
    if (!apiAvailability.Writer?.available) criticalFailures.push('Writer API');
    
    if (criticalFailures.length > 0) {
      console.log('❌ Critical failures:', criticalFailures.join(', '));
      console.log('💡 Check Chrome flags and Origin Trial token');
    } else {
      console.log('✅ All critical APIs available');
    }
    
    return {
      summary: {
        totalTime,
        testsRun: this.results.length,
        criticalFailures
      },
      results: this.results
    };
  }

  // Helper method to extract context (simplified version)
  extractConversationContext() {
    const url = window.location.href;
    const domain = window.location.hostname.toLowerCase();
    
    // Simple platform detection
    let platform = 'generic';
    let contextType = 'social';
    
    if (domain.includes('facebook.com')) platform = 'facebook';
    else if (domain.includes('instagram.com')) platform = 'instagram';
    else if (domain.includes('whatsapp.com')) platform = 'whatsapp';
    else if (domain.includes('discord.com')) platform = 'discord';
    else if (domain.includes('linkedin.com')) { platform = 'linkedin'; contextType = 'professional'; }
    else if (domain.includes('tinder.com') || domain.includes('bumble.com')) { platform = 'dating'; contextType = 'dating'; }
    
    // Try to extract some messages
    const messageSelectors = [
      '[role="row"] span',
      '[class*="message"] span',
      '.message span',
      'p', 'div'
    ];
    
    let messages = [];
    for (const selector of messageSelectors) {
      try {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          messages = Array.from(elements)
            .map(el => el.textContent?.trim())
            .filter(text => text && text.length > 5 && text.length < 200)
            .slice(-5); // Last 5 messages
          if (messages.length > 0) break;
        }
      } catch (e) {
        // Ignore selector errors
      }
    }
    
    return {
      platform,
      contextType,
      messages,
      conversationTone: 'casual',
      lastMessage: messages[messages.length - 1] || null,
      participants: []
    };
  }

  // Get test results
  getResults() {
    return this.results;
  }

  // Clear test results
  clearResults() {
    this.results = [];
  }
}

// Global testing functions for console use
window.ConvoAITester = ConvoAITester;

// Quick test functions
window.testConvoAI = async function() {
  const tester = new ConvoAITester();
  return await tester.runFullTest();
};

window.testAPIs = async function() {
  const tester = new ConvoAITester();
  return await tester.testApiAvailability();
};

window.testContext = function() {
  const tester = new ConvoAITester();
  return tester.testContextDetection();
};

console.log('🧪 ConvoAI Testing Utils Loaded!');
console.log('Available commands:');
console.log('- testConvoAI() - Run full test suite');
console.log('- testAPIs() - Test API availability');
console.log('- testContext() - Test context detection');
console.log('- new ConvoAITester() - Create custom tester');