// Simple analytics service for tracking user engagement
export class AnalyticsService {
    constructor() {
        this.STORAGE_KEY = 'wingman_analytics';
    }

    // Track feature usage
    async trackFeatureUsage(feature, success = true) {
        try {
            const analytics = await this.getAnalytics();
            const today = new Date().toDateString();
            
            if (!analytics.daily[today]) {
                analytics.daily[today] = {};
            }
            
            if (!analytics.daily[today][feature]) {
                analytics.daily[today][feature] = { uses: 0, successes: 0 };
            }
            
            analytics.daily[today][feature].uses++;
            if (success) {
                analytics.daily[today][feature].successes++;
            }
            
            // Update totals
            if (!analytics.totals[feature]) {
                analytics.totals[feature] = { uses: 0, successes: 0 };
            }
            analytics.totals[feature].uses++;
            if (success) {
                analytics.totals[feature].successes++;
            }
            
            await this.saveAnalytics(analytics);
        } catch (error) {
            console.error('Analytics tracking failed:', error);
        }
    }

    // Track conversion events (free to premium)
    async trackConversion(event) {
        try {
            const analytics = await this.getAnalytics();
            analytics.conversions.push({
                event,
                timestamp: Date.now(),
                date: new Date().toDateString()
            });
            await this.saveAnalytics(analytics);
        } catch (error) {
            console.error('Conversion tracking failed:', error);
        }
    }

    // Get analytics data
    async getAnalytics() {
        try {
            const result = await chrome.storage.local.get([this.STORAGE_KEY]);
            return result[this.STORAGE_KEY] || {
                daily: {},
                totals: {},
                conversions: [],
                firstUse: Date.now()
            };
        } catch (error) {
            console.error('Failed to get analytics:', error);
            return { daily: {}, totals: {}, conversions: [], firstUse: Date.now() };
        }
    }

    // Save analytics data
    async saveAnalytics(analytics) {
        try {
            await chrome.storage.local.set({
                [this.STORAGE_KEY]: analytics
            });
        } catch (error) {
            console.error('Failed to save analytics:', error);
        }
    }

    // Get user engagement stats (for showing value to users)
    async getEngagementStats() {
        const analytics = await this.getAnalytics();
        const totalUses = Object.values(analytics.totals).reduce((sum, feature) => sum + feature.uses, 0);
        const totalSuccesses = Object.values(analytics.totals).reduce((sum, feature) => sum + feature.successes, 0);
        const daysSinceFirstUse = Math.floor((Date.now() - analytics.firstUse) / (1000 * 60 * 60 * 24));
        
        return {
            totalUses,
            totalSuccesses,
            successRate: totalUses > 0 ? Math.round((totalSuccesses / totalUses) * 100) : 0,
            daysSinceFirstUse,
            averageUsesPerDay: daysSinceFirstUse > 0 ? Math.round(totalUses / daysSinceFirstUse) : totalUses
        };
    }
}

export const analyticsService = new AnalyticsService();