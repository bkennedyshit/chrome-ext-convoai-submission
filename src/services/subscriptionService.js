// Subscription and usage tracking service
export class SubscriptionService {
    constructor() {
        this.DAILY_FREE_LIMIT = 15; // Free users get 15 AI suggestions per day
        this.STORAGE_KEYS = {
            usage: 'wingman_daily_usage',
            lastReset: 'wingman_last_reset',
            subscription: 'wingman_subscription',
            userId: 'wingman_user_id'
        };
    }

    async init() {
        await this.resetDailyUsageIfNeeded();
        return this.getSubscriptionStatus();
    }

    // Check if extension context is valid
    isContextValid() {
        try {
            return chrome?.storage?.local !== undefined;
        } catch {
            return false;
        }
    }

    // Check if user has premium subscription
    async isPremium() {
        if (!this.isContextValid()) return false;
        
        try {
            const result = await chrome.storage.local.get([this.STORAGE_KEYS.subscription]);
            const subscription = result[this.STORAGE_KEYS.subscription];
            
            if (!subscription) return false;
            
            // Check if subscription is still valid
            const now = Date.now();
            return subscription.expiresAt > now && subscription.status === 'active';
        } catch (error) {
            console.warn('Failed to check premium status:', error);
            return false;
        }
    }

    // Get current usage for today
    async getDailyUsage() {
        if (!this.isContextValid()) return 0;
        
        try {
            await this.resetDailyUsageIfNeeded();
            const result = await chrome.storage.local.get([this.STORAGE_KEYS.usage]);
            return result[this.STORAGE_KEYS.usage] || 0;
        } catch (error) {
            console.warn('Failed to get daily usage:', error);
            return 0;
        }
    }

    // Check if user can make another AI request
    async canUseFeature() {
        if (!this.isContextValid()) {
            return { allowed: true, reason: 'context_invalid' };
        }
        
        try {
            const isPremium = await this.isPremium();
            if (isPremium) return { allowed: true, reason: 'premium' };

            const usage = await this.getDailyUsage();
            const remaining = this.DAILY_FREE_LIMIT - usage;
            
            if (remaining > 0) {
                return { allowed: true, remaining, reason: 'free_tier' };
            }
            
            return { 
                allowed: false, 
                reason: 'limit_reached',
                message: `You've used all ${this.DAILY_FREE_LIMIT} free suggestions today. Upgrade to Premium for unlimited use!`
            };
        } catch (error) {
            console.warn('Failed to check feature usage:', error);
            return { allowed: true, reason: 'error_fallback' };
        }
    }

    // Track usage of AI feature
    async trackUsage() {
        if (!this.isContextValid()) return;
        
        try {
            const isPremium = await this.isPremium();
            if (isPremium) return; // Don't track usage for premium users

            await this.resetDailyUsageIfNeeded();
            const currentUsage = await this.getDailyUsage();
            
            await chrome.storage.local.set({
                [this.STORAGE_KEYS.usage]: currentUsage + 1
            });
        } catch (error) {
            console.warn('Failed to track usage:', error);
        }
    }

    // Reset daily usage counter if it's a new day
    async resetDailyUsageIfNeeded() {
        if (!this.isContextValid()) return;
        
        try {
            const result = await chrome.storage.local.get([this.STORAGE_KEYS.lastReset]);
            const lastReset = result[this.STORAGE_KEYS.lastReset] || 0;
            const today = new Date().toDateString();
            const lastResetDate = new Date(lastReset).toDateString();

            if (today !== lastResetDate) {
                await chrome.storage.local.set({
                    [this.STORAGE_KEYS.usage]: 0,
                    [this.STORAGE_KEYS.lastReset]: Date.now()
                });
            }
        } catch (error) {
            console.warn('Failed to reset daily usage:', error);
        }
    }

    // Get subscription status for UI
    async getSubscriptionStatus() {
        if (!this.isContextValid()) {
            return {
                isPremium: false,
                dailyUsage: 0,
                dailyLimit: this.DAILY_FREE_LIMIT,
                remaining: this.DAILY_FREE_LIMIT,
                percentUsed: 0
            };
        }
        
        try {
            const isPremium = await this.isPremium();
            const usage = await this.getDailyUsage();
            const remaining = Math.max(0, this.DAILY_FREE_LIMIT - usage);

            return {
                isPremium,
                dailyUsage: usage,
                dailyLimit: this.DAILY_FREE_LIMIT,
                remaining,
                percentUsed: (usage / this.DAILY_FREE_LIMIT) * 100
            };
        } catch (error) {
            console.warn('Failed to get subscription status:', error);
            return {
                isPremium: false,
                dailyUsage: 0,
                dailyLimit: this.DAILY_FREE_LIMIT,
                remaining: this.DAILY_FREE_LIMIT,
                percentUsed: 0
            };
        }
    }

    // Simulate premium upgrade (in real app, integrate with Stripe/PayPal)
    async upgradeToPremium() {
        if (!this.isContextValid()) {
            return { success: false, message: 'Extension context invalid. Please reload the page.' };
        }
        
        try {
            // For contest/demo: just set premium status
            // In production: integrate with payment processor
            const expiresAt = Date.now() + (30 * 24 * 60 * 60 * 1000); // 30 days
            
            await chrome.storage.local.set({
                [this.STORAGE_KEYS.subscription]: {
                    status: 'active',
                    plan: 'premium',
                    expiresAt,
                    purchasedAt: Date.now()
                }
            });

            return { success: true, message: 'Upgraded to Premium!' };
        } catch (error) {
            console.error('Failed to upgrade:', error);
            return { success: false, message: 'Upgrade failed. Please try again.' };
        }
    }

    // Get upgrade URL (for real payment integration)
    getUpgradeUrl() {
        // For contest: return demo URL
        // In production: return Stripe checkout URL
        return 'https://your-payment-page.com/upgrade';
    }

    // Reset subscription (for testing/debugging)
    async resetSubscription() {
        if (!this.isContextValid()) return;
        
        try {
            await chrome.storage.local.remove([
                this.STORAGE_KEYS.subscription,
                this.STORAGE_KEYS.usage,
                this.STORAGE_KEYS.lastReset
            ]);
            console.log('Subscription reset successfully');
            return { success: true };
        } catch (error) {
            console.error('Failed to reset subscription:', error);
            return { success: false };
        }
    }
}

export const subscriptionService = new SubscriptionService();