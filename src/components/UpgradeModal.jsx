import React from 'react';

export function UpgradeModal({ isOpen, onClose, onUpgrade }) {
    if (!isOpen) return null;

    return (
        <div className="upgrade-modal-overlay" onClick={onClose}>
            <div className="upgrade-modal" onClick={e => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>×</button>
                
                <div className="upgrade-header">
                    <h2>🚀 Upgrade to Premium</h2>
                    <p>Unlock unlimited AI-powered conversation assistance</p>
                </div>

                <div className="pricing-comparison">
                    <div className="plan free-plan">
                        <h3>Free</h3>
                        <div className="price">$0</div>
                        <ul>
                            <li>✅ 15 suggestions per day</li>
                            <li>✅ Basic conversation help</li>
                            <li>✅ Simple tone adjustment</li>
                            <li>❌ Context-aware responses</li>
                            <li>❌ Professional templates</li>
                            <li>❌ Advanced analytics</li>
                        </ul>
                    </div>

                    <div className="plan premium-plan featured">
                        <div className="popular-badge">Most Popular</div>
                        <h3>Premium</h3>
                        <div className="price">$4.99<span>/month</span></div>
                        <ul>
                            <li>✅ Unlimited suggestions</li>
                            <li>✅ Context-aware responses</li>
                            <li>✅ Professional templates</li>
                            <li>✅ Multi-platform sync</li>
                            <li>✅ Conversation analytics</li>
                            <li>✅ Custom tone presets</li>
                            <li>✅ Priority support</li>
                        </ul>
                    </div>
                </div>

                <div className="upgrade-actions">
                    <button className="upgrade-btn-primary" onClick={onUpgrade}>
                        Start Premium Trial
                    </button>
                    <p className="trial-note">7-day free trial, cancel anytime</p>
                </div>

                <div className="testimonials">
                    <div className="testimonial">
                        <p>"Boosted my confidence in every conversation!"</p>
                        <span>- Sarah, Marketing Manager</span>
                    </div>
                    <div className="testimonial">
                        <p>"Perfect for networking and dating. Versatile!"</p>
                        <span>- Mike, Software Engineer</span>
                    </div>
                </div>
            </div>
        </div>
    );
}