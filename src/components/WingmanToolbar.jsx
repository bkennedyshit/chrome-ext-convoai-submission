import { useState, useEffect } from 'react';
import { aiService } from '../services/aiApiService';
import { subscriptionService } from '../services/subscriptionService';
import { analyticsService } from '../services/analyticsService';
import { contextService } from '../services/contextService';
import { UpgradeModal } from './UpgradeModal';

// Simple markdown formatter
function formatMarkdown(text) {
    if (!text) return '';
    return text
        .trim() // Remove leading/trailing whitespace
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n\n+/g, '<br><br>') // Multiple newlines = paragraph break
        .replace(/\n/g, '<br>') // Single newline = line break
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/<br>\s*<br>\s*<br>+/g, '<br><br>'); // Max 2 line breaks
}

// Custom hook for persistent state
function usePersistentState(key, defaultValue) {
    const [state, setState] = useState(defaultValue);
    
    // Load from storage on mount
    useEffect(() => {
        chrome.storage.local.get([key], (result) => {
            if (result[key]) {
                setState(result[key]);
            }
        });
    }, [key]);
    
    // Save to storage on change
    useEffect(() => {
        chrome.storage.local.set({ [key]: state });
    }, [key, state]);
    
    return [state, setState];
}

// Get context icon for visual feedback
function getContextIcon(platform, contextType) {
    const platformIcons = {
        facebook: '📘',
        instagram: '📷',
        whatsapp: '💬',
        discord: '🎮',
        dating: '💕',
        linkedin: '💼',
        twitter: '🐦',
        generic: '🌐'
    };
    
    const contextIcons = {
        professional: '👔',
        dating: '💕',
        social: '👥',
        networking: '🤝'
    };
    
    return platformIcons[platform] || contextIcons[contextType] || '💬';
}

// Enhanced context extraction with platform-specific intelligence
function extractConversationContext() {
    const url = window.location.href;
    const domain = window.location.hostname.toLowerCase();
    
    // Platform-specific context extraction
    let context = null;
    
    // Facebook/Messenger - Enhanced selectors
    if (domain.includes('facebook.com') || domain.includes('messenger.com')) {
        context = extractFacebookContext();
    }
    // Instagram - Enhanced selectors
    else if (domain.includes('instagram.com')) {
        context = extractInstagramContext();
    }
    // WhatsApp Web - Enhanced selectors
    else if (domain.includes('web.whatsapp.com')) {
        context = extractWhatsAppContext();
    }
    // Discord - Enhanced selectors
    else if (domain.includes('discord.com')) {
        context = extractDiscordContext();
    }
    // Dating apps
    else if (domain.includes('tinder.com') || domain.includes('bumble.com') || domain.includes('hinge.co')) {
        context = extractDatingAppContext();
    }
    // LinkedIn
    else if (domain.includes('linkedin.com')) {
        context = extractLinkedInContext();
    }
    // Twitter/X
    else if (domain.includes('twitter.com') || domain.includes('x.com')) {
        context = extractTwitterContext();
    }
    
    // If platform-specific extraction worked, return it
    if (context && context.messages.length > 0) {
        return {
            messages: context.messages,
            platform: context.platform,
            contextType: context.contextType,
            participants: context.participants || [],
            lastMessage: context.messages[context.messages.length - 1],
            conversationTone: detectConversationTone(context.messages)
        };
    }
    
    // Fallback: Generic extraction
    return extractGenericContext();
}

// Facebook/Messenger specific extraction
function extractFacebookContext() {
    const selectors = [
        '[role="row"] [dir="auto"]',
        '.x1lliihq',
        '[data-scope="messages_table"] span',
        '.x193iq5w span',
        '[data-testid="message_bubble"] span'
    ];
    
    const messages = extractMessagesFromSelectors(selectors);
    return {
        platform: 'facebook',
        contextType: 'social',
        messages: messages,
        participants: extractFacebookParticipants()
    };
}

// Instagram specific extraction
function extractInstagramContext() {
    const selectors = [
        '[role="row"] span',
        '.x193iq5w',
        '[class*="message"] span',
        'div[role="button"] span'
    ];
    
    const messages = extractMessagesFromSelectors(selectors);
    return {
        platform: 'instagram',
        contextType: 'social',
        messages: messages
    };
}

// WhatsApp Web specific extraction
function extractWhatsAppContext() {
    const selectors = [
        '.message-in span.selectable-text',
        '.message-out span.selectable-text',
        'span.copyable-text',
        '[data-testid="conversation-panel-messages"] span'
    ];
    
    const messages = extractMessagesFromSelectors(selectors);
    return {
        platform: 'whatsapp',
        contextType: 'social',
        messages: messages
    };
}

// Discord specific extraction
function extractDiscordContext() {
    const selectors = [
        '.messageContent-2qWWxC',
        '[class*="messageContent"]',
        '[data-list-item-id*="chat-messages"] div[class*="markup"]'
    ];
    
    const messages = extractMessagesFromSelectors(selectors);
    return {
        platform: 'discord',
        contextType: 'social',
        messages: messages
    };
}

// Dating apps specific extraction
function extractDatingAppContext() {
    const selectors = [
        '[class*="messageText"]',
        '[class*="message"] span',
        '[data-testid*="message"] span',
        '.msg span'
    ];
    
    const messages = extractMessagesFromSelectors(selectors);
    return {
        platform: 'dating',
        contextType: 'dating',
        messages: messages
    };
}

// LinkedIn specific extraction
function extractLinkedInContext() {
    const selectors = [
        '.msg-s-message-list__event span',
        '[data-testid="message-item"] span',
        '.msg-s-event-listitem span'
    ];
    
    const messages = extractMessagesFromSelectors(selectors);
    return {
        platform: 'linkedin',
        contextType: 'professional',
        messages: messages
    };
}

// Twitter/X specific extraction
function extractTwitterContext() {
    const selectors = [
        '[data-testid="messageEntry"] span',
        '[data-testid="dm-text"] span',
        '[role="textbox"]'
    ];
    
    const messages = extractMessagesFromSelectors(selectors);
    return {
        platform: 'twitter',
        contextType: 'social',
        messages: messages
    };
}

// Generic extraction for unknown platforms
function extractGenericContext() {
    const selectors = [
        '[class*="message"] span',
        '[class*="chat"] span',
        '[class*="conversation"] span',
        '[role="textbox"]',
        'textarea',
        'input[type="text"]'
    ];
    
    const messages = extractMessagesFromSelectors(selectors);
    const bodyText = document.body.innerText.trim();
    
    return {
        platform: 'generic',
        contextType: 'social',
        messages: messages.length > 0 ? messages : [bodyText.slice(-300)],
        conversationTone: 'casual'
    };
}

// Helper function to extract messages from selectors
function extractMessagesFromSelectors(selectors) {
    let messages = [];
    
    for (const selector of selectors) {
        try {
            const elements = document.querySelectorAll(selector);
            if (elements.length > 0) {
                const lastElements = Array.from(elements).slice(-8); // Get last 8 messages
                const extractedMessages = lastElements
                    .map(el => el.textContent?.trim())
                    .filter(text => text && text.length > 2 && text.length < 400)
                    .filter((text, index, arr) => arr.indexOf(text) === index); // Remove duplicates
                
                if (extractedMessages.length > 0) {
                    messages = extractedMessages;
                    break;
                }
            }
        } catch (e) {
            console.log('Selector failed:', selector, e);
        }
    }
    
    return messages;
}

// Extract Facebook participants (for better context)
function extractFacebookParticipants() {
    try {
        const participants = [];
        const nameElements = document.querySelectorAll('[data-scope="messages_table"] strong, .x1lliihq strong');
        nameElements.forEach(el => {
            const name = el.textContent?.trim();
            if (name && !participants.includes(name)) {
                participants.push(name);
            }
        });
        return participants.slice(0, 3); // Max 3 participants for context
    } catch (e) {
        return [];
    }
}

// Detect conversation tone from messages
function detectConversationTone(messages) {
    if (!messages || messages.length === 0) return 'casual';
    
    const allText = messages.join(' ').toLowerCase();
    
    // Professional indicators
    if (allText.includes('meeting') || allText.includes('project') || allText.includes('business') || 
        allText.includes('work') || allText.includes('professional') || allText.includes('team')) {
        return 'professional';
    }
    
    // Flirty/dating indicators
    if (allText.includes('cute') || allText.includes('beautiful') || allText.includes('date') || 
        allText.includes('dinner') || allText.includes('coffee') || allText.includes('😘') || allText.includes('😍')) {
        return 'flirty';
    }
    
    // Formal indicators
    if (allText.includes('sir') || allText.includes('madam') || allText.includes('please') || 
        allText.includes('thank you') || allText.includes('regards')) {
        return 'formal';
    }
    
    // Friendly indicators
    if (allText.includes('haha') || allText.includes('lol') || allText.includes('😂') || 
        allText.includes('awesome') || allText.includes('cool')) {
        return 'friendly';
    }
    
    return 'casual';
}

export function WingmanToolbar({ inputText, selectedText, onInsert, onClose }) {
    const [loading, setLoading] = useState(false);
    const [subscriptionStatus, setSubscriptionStatus] = useState(null);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [context, setContext] = useState(null);
    const [chatInput, setChatInput] = useState('');
    const [conversationHistory, setConversationHistory] = usePersistentState('chatHistory', []);
    const [currentContext, setCurrentContext] = useState({
        platform: 'generic',
        contextType: 'social',
        messages: [],
        conversationTone: 'casual',
        participants: []
    });

    // Update context whenever component receives new props or when page changes
    useEffect(() => {
        const updateContext = () => {
            const freshContext = extractConversationContext();
            setCurrentContext(freshContext);
            
            // Also update the legacy context for backward compatibility
            const legacyContext = contextService.detectContext(window.location.href, inputText + selectedText);
            setContext(legacyContext);
        };
        
        updateContext();
        
        // Set up interval to refresh context every 2 seconds when toolbar is open
        const contextInterval = setInterval(updateContext, 2000);
        
        return () => clearInterval(contextInterval);
    }, [inputText, selectedText]);

    // Load subscription status on mount
    useEffect(() => {
        const loadStatus = async () => {
            const status = await subscriptionService.init();
            setSubscriptionStatus(status);
        };
        loadStatus();
    }, []);

    const handleFeature = async (feature) => {
        // Check usage limits
        const canUse = await subscriptionService.canUseFeature();

        if (!canUse.allowed) {
            setConversationHistory(prev => [...prev, {
                id: Date.now(),
                role: 'assistant',
                content: canUse.message
            }]);
            setShowUpgradeModal(true);
            return;
        }

        setLoading(true);

        try {
            let result;
            let featureName = feature;

            switch (feature) {
                case 'icebreaker':
                    // Use Writer API for original content with smart context detection
                    const icebreakerContext = extractConversationContext();
                    
                    let icebreakerPrompt;
                    let writerOptions = { length: 'short' };
                    
                    if (icebreakerContext.platform && icebreakerContext.messages.length > 0) {
                        // Context-aware icebreaker based on platform and conversation type
                        const contextualPrompt = contextService.getContextPrompts(icebreakerContext.contextType, 'icebreaker');
                        const recentContext = icebreakerContext.messages.slice(-3).join('\n');
                        
                        icebreakerPrompt = `${contextualPrompt}
                        
Platform: ${icebreakerContext.platform}
Recent context: ${recentContext}
Conversation tone: ${icebreakerContext.conversationTone}

Write ONE SHORT opening message (1-2 sentences max) that fits this context perfectly.`;
                        
                        // Adjust tone based on context
                        if (icebreakerContext.contextType === 'dating') {
                            writerOptions.tone = 'casual';
                        } else if (icebreakerContext.contextType === 'professional') {
                            writerOptions.tone = 'formal';
                        }
                    } else {
                        // Fallback for no context
                        icebreakerPrompt = "Write ONE SHORT friendly opening message (1-2 sentences max)";
                    }
                    
                    result = await aiService.write(icebreakerPrompt, writerOptions);
                    featureName = 'Icebreaker';
                    break;

                case 'reply':
                    // Use Prompt API for contextual replies with enhanced context awareness
                    const replyContext = extractConversationContext();
                    
                    if (!replyContext.messages || replyContext.messages.length === 0) {
                        result = "Couldn't find a conversation to reply to. Try selecting text or typing in a chat.";
                    } else {
                        // Build rich context for AI
                        const lastMessage = replyContext.lastMessage;
                        const conversationHistory = replyContext.messages.slice(-4).join('\n');
                        const contextualPrompt = contextService.getContextPrompts(replyContext.contextType, 'reply');
                        
                        const replyPrompt = `${contextualPrompt}

Platform: ${replyContext.platform}
Conversation type: ${replyContext.contextType}
Conversation tone: ${replyContext.conversationTone}
${replyContext.participants.length > 0 ? `Participants: ${replyContext.participants.join(', ')}` : ''}

Recent conversation:
${conversationHistory}

Last message to reply to: "${lastMessage}"

Write ONE SHORT ${replyContext.conversationTone} reply (1-2 sentences max) that:
- Directly responds to the last message
- Matches the conversation tone (${replyContext.conversationTone})
- Fits the ${replyContext.contextType} context
- Keeps the conversation flowing naturally`;
                        
                        result = await aiService.generatePrompt(replyPrompt);
                    }
                    featureName = 'Reply';
                    break;

                case 'rewrite':
                    // Use Rewriter API with context-aware tone adjustment
                    const textToRewrite = chatInput.trim() || selectedText || inputText || '';
                    if (!textToRewrite) {
                        result = "Type your message first, then click Rewrite to improve it.";
                    } else {
                        const rewriteContext = extractConversationContext();
                        let rewriteOptions = { length: 'as-is' };
                        
                        // Adjust tone based on context
                        if (rewriteContext.contextType === 'professional') {
                            rewriteOptions.tone = 'more-formal';
                        } else if (rewriteContext.contextType === 'dating') {
                            rewriteOptions.tone = 'more-casual';
                        } else if (rewriteContext.conversationTone === 'formal') {
                            rewriteOptions.tone = 'more-formal';
                        } else {
                            rewriteOptions.tone = 'more-casual';
                        }
                        
                        // Add context for better rewriting
                        if (rewriteContext.messages && rewriteContext.messages.length > 0) {
                            const contextualPrompt = contextService.getContextPrompts(rewriteContext.contextType, 'rewrite');
                            rewriteOptions.context = `${contextualPrompt}\n\nConversation context: ${rewriteContext.messages.slice(-2).join('\n')}`;
                        }
                        
                        result = await aiService.rewrite(textToRewrite, rewriteOptions);
                        // Clear the input since we're replacing it
                        setChatInput('');
                    }
                    featureName = 'Rewrite';
                    break;

                case 'review':
                    // Use Proofreader API with context-aware suggestions
                    const textToReview = chatInput.trim() || selectedText || inputText || '';
                    if (!textToReview) {
                        result = "Type your message first, then click Review to check it.";
                    } else {
                        const reviewContext = extractConversationContext();
                        let reviewOptions = {};
                        
                        // Adjust language expectations based on context
                        if (reviewContext.contextType === 'professional') {
                            reviewOptions.expectedInputLanguages = ['en'];
                            reviewOptions.context = "This is a professional message. Check for formal tone and business appropriateness.";
                        } else if (reviewContext.contextType === 'dating') {
                            reviewOptions.context = "This is a casual dating message. Check for tone and appropriateness.";
                        }
                        
                        const proofreadResult = await aiService.proofread(textToReview, reviewOptions);
                        
                        // Enhanced result formatting with context-aware feedback
                        if (proofreadResult.corrections && proofreadResult.corrections.length > 0) {
                            result = proofreadResult.corrected;
                            
                            // Add context-specific tips if there were corrections
                            const tips = contextService.getContextTips(reviewContext.contextType);
                            if (tips.length > 0) {
                                result += `\n\n💡 Tip: ${tips[Math.floor(Math.random() * tips.length)]}`;
                            }
                        } else {
                            result = textToReview + " ✓";
                            
                            // Add encouraging context-specific message
                            if (reviewContext.contextType === 'dating') {
                                result += "\n\n😊 Looks good for a dating message!";
                            } else if (reviewContext.contextType === 'professional') {
                                result += "\n\n👔 Professional and polished!";
                            } else {
                                result += "\n\n👍 Message looks great!";
                            }
                        }
                        
                        // Clear the input since we're replacing it
                        setChatInput('');
                    }
                    featureName = 'Review';
                    break;
            }

            // Add result to conversation
            setConversationHistory(prev => [...prev, {
                id: Date.now(),
                role: 'assistant',
                content: result
            }]);

            await subscriptionService.trackUsage();
            await analyticsService.trackFeatureUsage(feature, true);

            const newStatus = await subscriptionService.getSubscriptionStatus();
            setSubscriptionStatus(newStatus);

        } catch (error) {
            console.error('AI feature failed:', error);
            await analyticsService.trackFeatureUsage(feature, false);
            setConversationHistory(prev => [...prev, {
                id: Date.now(),
                role: 'assistant',
                content: `Error: ${error.message}`
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleQuickAction = async (action) => {
        await handleFeature(action);
    };

    const handleChatSubmit = async (e) => {
        if (e.key === 'Enter' && chatInput.trim() && !loading) {
            const userMessage = chatInput.trim();
            setChatInput('');
            
            // Add user message immediately
            setConversationHistory(prev => [...prev, { 
                id: Date.now(), 
                role: 'user', 
                content: userMessage 
            }]);
            setLoading(true);
            
            try {
                // Get rich conversation context from page
                const chatContext = extractConversationContext();
                
                let fullPrompt;
                if (chatContext.messages && chatContext.messages.length > 0) {
                    // Rich context available
                    const recentMessages = chatContext.messages.slice(-3).join('\n');
                    fullPrompt = `You are ConvoAI, a helpful conversation assistant.

Platform: ${chatContext.platform}
Conversation type: ${chatContext.contextType}
Conversation tone: ${chatContext.conversationTone}
${chatContext.participants.length > 0 ? `Participants: ${chatContext.participants.join(', ')}` : ''}

Recent conversation context:
${recentMessages}

User question: ${userMessage}

Provide a helpful response that:
- Is SHORT (1-3 sentences max)
- Matches the ${chatContext.conversationTone} tone
- Is relevant to the ${chatContext.contextType} context
- Helps with the conversation on ${chatContext.platform}`;
                } else {
                    // Fallback for no context
                    fullPrompt = `You are ConvoAI, a helpful conversation assistant.

User question: ${userMessage}

Keep response SHORT (1-3 sentences max). Be conversational and helpful.`;
                }
                    
                const response = await aiService.generatePrompt(fullPrompt);
                
                // Add AI response
                setConversationHistory(prev => [...prev, { 
                    id: Date.now() + 1, 
                    role: 'assistant', 
                    content: response 
                }]);
                
                await subscriptionService.trackUsage();
                const newStatus = await subscriptionService.getSubscriptionStatus();
                setSubscriptionStatus(newStatus);
            } catch (error) {
                console.error('Chat failed:', error);
                setConversationHistory(prev => [...prev, { 
                    id: Date.now() + 1,
                    role: 'assistant', 
                    content: `Error: ${error.message}` 
                }]);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleUpgrade = async () => {
        try {
            await analyticsService.trackConversion('upgrade_clicked');
            const result = await subscriptionService.upgradeToPremium();
            if (result.success) {
                await analyticsService.trackConversion('upgrade_completed');
                const newStatus = await subscriptionService.getSubscriptionStatus();
                setSubscriptionStatus(newStatus);
                setShowUpgradeModal(false);
                setConversationHistory(prev => [...prev, {
                    id: Date.now(),
                    role: 'assistant',
                    content: 'Welcome to Premium! You now have unlimited suggestions.'
                }]);
            }
        } catch (error) {
            console.error('Upgrade failed:', error);
        }
    };

    // Use the state-managed current context
    
    return (
        <div className="convo-app">
            {/* Thin header */}
            <div className="app-header">
                <div className="header-left">
                    <span className="drag-handle">⋮⋮</span>
                    <span className="app-title">ConvoAI</span>
                </div>
                <div className="header-right">
                    {/* Context indicator */}
                    {currentContext?.platform && (
                        <span className="context-indicator" title={`Detected: ${currentContext.platform} (${currentContext.contextType})`}>
                            {getContextIcon(currentContext.platform, currentContext.contextType)}
                        </span>
                    )}
                    {conversationHistory.length > 0 && (
                        <button 
                            className="clear-btn" 
                            onClick={() => {
                                if (confirm('Clear conversation history?')) {
                                    setConversationHistory([]);
                                }
                            }}
                            title="Clear conversation"
                        >
                            🗑️
                        </button>
                    )}
                    <span className="token-count">{subscriptionStatus?.remaining || 0}</span>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>
            </div>

            {/* Chat messages */}
            <div className="messages-area">
                {conversationHistory.length === 0 ? (
                    <div className="empty-state">
                        <h2>Hello!</h2>
                        <p>Ask me anything</p>
                    </div>
                ) : (
                    conversationHistory.map((msg, idx) => (
                        <div key={idx} className={`msg ${msg.role}`}>
                            <div className="msg-text" dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.content) }}></div>
                            {msg.role === 'assistant' && (
                                <div className="msg-actions">
                                    <button className="copy-msg" onClick={() => {
                                        // Strip HTML and markdown formatting
                                        const plainText = msg.content
                                            .replace(/<[^>]*>/g, '')
                                            .replace(/\*\*/g, '')
                                            .replace(/\*/g, '')
                                            .replace(/`/g, '')
                                            .trim();
                                        navigator.clipboard.writeText(plainText)
                                            .then(() => {
                                                // Show feedback
                                                const btn = document.activeElement;
                                                const originalText = btn.textContent;
                                                btn.textContent = '✓ Copied';
                                                setTimeout(() => btn.textContent = originalText, 1000);
                                            })
                                            .catch(err => console.error('Copy failed:', err));
                                    }}>Copy</button>
                                </div>
                            )}
                        </div>
                    ))
                )}
                {loading && <div className="msg assistant"><div className="msg-text">Thinking...</div></div>}
            </div>

            {/* Input at bottom - proper flexbox layout */}
            <div className="input-area">
                {/* Tool buttons row */}
                <div className="tools-row">
                    <button className="tool-btn" onClick={() => handleQuickAction('icebreaker')} disabled={loading} title={`Generate opening message (detected: ${currentContext?.platform || 'generic'} - ${currentContext?.contextType || 'social'})`}>
                        🎯
                    </button>
                    <button className="tool-btn" onClick={() => handleQuickAction('reply')} disabled={loading} title={`Reply to their message (detected: ${currentContext?.messages?.length || 0} messages)`}>
                        💬
                    </button>
                    <button className="tool-btn" onClick={() => handleQuickAction('rewrite')} disabled={loading} title={`Rewrite your typed message (tone: ${currentContext?.conversationTone || 'casual'})`}>
                        ✏️
                    </button>
                    <button className="tool-btn" onClick={() => handleQuickAction('review')} disabled={loading} title={`Check your typed message (context: ${currentContext?.contextType || 'social'})`}>
                        ✓
                    </button>
                </div>
                {/* Input row */}
                <div className="input-row">
                    <input
                        type="text"
                        className="chat-input"
                        placeholder="Ask ConvoAI..."
                        value={chatInput}
                        onChange={(e) => {
                            console.log('Input changed:', e.target.value);
                            setChatInput(e.target.value);
                        }}
                        onKeyDown={(e) => {
                            console.log('Key pressed:', e.key);
                            if (e.key === 'Enter' && !loading && chatInput.trim()) {
                                e.preventDefault();
                                handleChatSubmit(e);
                            }
                        }}
                        onFocus={() => console.log('Input focused')}
                        onBlur={() => console.log('Input blurred')}
                        autoComplete="off"
                        autoFocus
                        disabled={loading}
                    />
                    <button className="send-btn" onClick={() => handleChatSubmit({ key: 'Enter' })} disabled={!chatInput.trim() || loading}>
                        →
                    </button>
                </div>
            </div>

            <UpgradeModal
                isOpen={showUpgradeModal}
                onClose={() => setShowUpgradeModal(false)}
                onUpgrade={handleUpgrade}
            />
        </div>
    );
}
