import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { subscriptionService } from '../services/subscriptionService';
import './popup.css';

function Popup() {
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStatus = async () => {
            try {
                const subscriptionStatus = await subscriptionService.init();
                setStatus(subscriptionStatus);
            } catch (error) {
                console.error('Failed to load status:', error);
            } finally {
                setLoading(false);
            }
        };
        loadStatus();
    }, []);

    const handleUpgrade = async () => {
        try {
            const result = await subscriptionService.upgradeToPremium();
            if (result.success) {
                const newStatus = await subscriptionService.getSubscriptionStatus();
                setStatus(newStatus);
            }
        } catch (error) {
            console.error('Upgrade failed:', error);
        }
    };

    if (loading) {
        return (
            <div className="popup-container">
                <div className="loading">Loading...</div>
            </div>
        );
    }

    return (
        <div className="popup-container">
            <div className="popup-header">
                <h2>🚀 ConvoAI Pro</h2>
                <p>Universal conversation intelligence</p>
            </div>

            <div className="status-section">
                {status?.isPremium ? (
                    <div className="premium-status">
                        <div className="premium-badge">✨ PREMIUM ACTIVE</div>
                        <p>Unlimited AI suggestions</p>
                    </div>
                ) : (
                    <div className="free-status">
                        <div className="usage-info">
                            <div className="usage-bar">
                                <div 
                                    className="usage-fill"
                                    style={{ width: `${status?.percentUsed || 0}%` }}
                                />
                            </div>
                            <p>{status?.remaining || 0} suggestions left today</p>
                        </div>
                        <button className="upgrade-btn" onClick={handleUpgrade}>
                            Upgrade to Premium - $4.99/month
                        </button>
                    </div>
                )}
            </div>

            <div className="features-section">
                <h3>Features Available:</h3>
                <ul>
                    <li>✨ Context-aware responses</li>
                    <li>💬 Conversation flow optimization</li>
                    <li>✏️ Multi-tone adjustment</li>
                    <li>✓ Professional communication polish</li>
                </ul>
            </div>

            <div className="sites-section">
                <h3>Works on:</h3>
                <div className="site-tags">
                    <span>Tinder</span>
                    <span>Bumble</span>
                    <span>Hinge</span>
                    <span>Discord</span>
                    <span>Twitter/X</span>
                    <span>Instagram</span>
                    <span>Facebook</span>
                    <span>Reddit</span>
                    <span>LinkedIn</span>
                    <span>WhatsApp Web</span>
                </div>
            </div>

            <div className="footer">
                <p>Navigate to any supported site and look for the ConvoAI toolbar!</p>
            </div>
        </div>
    );
}

const container = document.getElementById('popup-root');
const root = createRoot(container);
root.render(<Popup />);