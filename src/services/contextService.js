// Context detection service for different conversation types
export class ContextService {
    constructor() {
        this.contexts = {
            dating: {
                keywords: ['match', 'date', 'cute', 'attractive', 'single', 'relationship'],
                sites: ['tinder.com', 'bumble.com', 'hinge.co'],
                tones: ['flirty', 'casual', 'confident']
            },
            professional: {
                keywords: ['work', 'job', 'career', 'business', 'meeting', 'project', 'team'],
                sites: ['linkedin.com'],
                tones: ['professional', 'formal', 'collaborative']
            },
            social: {
                keywords: ['friend', 'party', 'hangout', 'fun', 'weekend', 'game'],
                sites: ['discord.com', 'reddit.com', 'facebook.com'],
                tones: ['friendly', 'casual', 'humorous']
            },
            networking: {
                keywords: ['connect', 'opportunity', 'industry', 'experience', 'skills'],
                sites: ['linkedin.com', 'twitter.com', 'x.com'],
                tones: ['professional', 'engaging', 'value-focused']
            }
        };
    }

    // Detect conversation context based on site and content
    detectContext(url, messageText = '') {
        const domain = this.extractDomain(url);
        const text = messageText.toLowerCase();
        
        // Check site-based context first
        for (const [contextType, config] of Object.entries(this.contexts)) {
            if (config.sites.some(site => domain.includes(site))) {
                return {
                    type: contextType,
                    confidence: 0.8,
                    suggestedTones: config.tones,
                    source: 'site'
                };
            }
        }
        
        // Check keyword-based context
        let bestMatch = { type: 'social', confidence: 0.3, suggestedTones: ['casual'] };
        
        for (const [contextType, config] of Object.entries(this.contexts)) {
            const matches = config.keywords.filter(keyword => text.includes(keyword));
            const confidence = matches.length / config.keywords.length;
            
            if (confidence > bestMatch.confidence) {
                bestMatch = {
                    type: contextType,
                    confidence,
                    suggestedTones: config.tones,
                    source: 'content'
                };
            }
        }
        
        return bestMatch;
    }

    // Get context-specific prompts
    getContextPrompts(contextType, feature) {
        const prompts = {
            dating: {
                icebreaker: "Write a charming, playful opening line for a dating app. Reference something from their profile if available. Keep it light, engaging, and authentic.",
                reply: "Suggest a flirty but respectful response that shows genuine interest and keeps the conversation flowing. Ask an engaging question or make a playful comment.",
                rewrite: "Rewrite this message to be more charming and confident while staying authentic. Make it more engaging for dating."
            },
            professional: {
                icebreaker: "Write a professional networking message that's warm but business-appropriate. Focus on mutual value and clear purpose.",
                reply: "Suggest a professional response that adds value, maintains business etiquette, and moves the conversation forward constructively.",
                rewrite: "Rewrite this message to be more professional, clear, and impactful while maintaining a friendly tone."
            },
            social: {
                icebreaker: "Write a friendly, casual message to start a social conversation. Be warm, relatable, and show genuine interest.",
                reply: "Suggest a fun, engaging response that keeps the social conversation lively. Use humor appropriately and show personality.",
                rewrite: "Rewrite this message to be more casual, friendly, and engaging for social conversation."
            },
            networking: {
                icebreaker: "Write a value-focused networking message that offers mutual benefit. Be specific about collaboration opportunities.",
                reply: "Suggest a response that builds professional relationships, shows expertise, and creates opportunities for collaboration.",
                rewrite: "Rewrite this message to be more engaging, value-focused, and effective for networking."
            }
        };

        return prompts[contextType]?.[feature] || prompts.social[feature];
    }

    // Extract domain from URL
    extractDomain(url) {
        try {
            return new URL(url).hostname.toLowerCase();
        } catch {
            return '';
        }
    }

    // Get context-specific tips
    getContextTips(contextType) {
        const tips = {
            dating: [
                "Ask open-ended questions about their interests or photos",
                "Use light humor but avoid controversial topics",
                "Show genuine interest in their profile details",
                "Suggest a specific activity or place to meet",
                "Keep messages balanced - not too long or too short",
                "Use their name occasionally to personalize"
            ],
            professional: [
                "Be clear, concise, and respectful of their time",
                "Offer specific value or mutual benefit",
                "Use proper business etiquette and formal language",
                "Reference shared connections or experiences",
                "Include a clear call-to-action",
                "Proofread for grammar and professionalism"
            ],
            social: [
                "Keep the tone light, fun, and conversational",
                "Find and mention common interests",
                "Use emojis appropriately to show personality",
                "Ask engaging questions to keep conversation flowing",
                "Share something interesting about yourself",
                "Be authentic and show your personality"
            ],
            networking: [
                "Lead with a clear value proposition",
                "Reference mutual connections or shared interests",
                "Be specific about potential collaboration",
                "Mention relevant achievements or expertise",
                "Suggest a concrete next step (call, meeting, etc.)",
                "Follow up promptly and professionally"
            ]
        };

        return tips[contextType] || tips.social;
    }
}

export const contextService = new ContextService();