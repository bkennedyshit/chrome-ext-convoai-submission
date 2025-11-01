import React from 'react';

export function UsageIndicator({ status, onUpgrade }) {
    if (status.isPremium) {
        return (
            <div className="usage-indicator premium">
                <span className="premium-badge">✨ PREMIUM</span>
                <span className="unlimited-text">Unlimited suggestions</span>
            </div>
        );
    }

    const isLow = status.remaining <= 2;
    const isOut = status.remaining === 0;

    return (
        <div className={`usage-indicator ${isLow ? 'low' : ''} ${isOut ? 'depleted' : ''}`}>
            <div className="usage-bar">
                <div 
                    className="usage-fill"
                    style={{ width: `${status.percentUsed}%` }}
                />
            </div>
            <div className="usage-text">
                {isOut ? (
                    <>
                        <span className="limit-reached">Daily limit reached!</span>
                        <button className="upgrade-btn" onClick={onUpgrade}>
                            Upgrade to Premium
                        </button>
                    </>
                ) : (
                    <>
                        <span>{status.remaining} suggestions left today</span>
                        {isLow && (
                            <button className="upgrade-btn-small" onClick={onUpgrade}>
                                Get Unlimited
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}