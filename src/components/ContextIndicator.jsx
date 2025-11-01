import React from 'react';

export function ContextIndicator({ context }) {
    if (!context || context.confidence < 0.5) return null;

    const contextIcons = {
        dating: '💕',
        professional: '💼',
        social: '👥',
        networking: '🤝'
    };

    const contextColors = {
        dating: '#ff6b6b',
        professional: '#4dabf7',
        social: '#51cf66',
        networking: '#ffd43b'
    };

    return (
        <div 
            className="context-indicator"
            style={{ borderColor: contextColors[context.type] }}
        >
            <span className="context-icon">{contextIcons[context.type]}</span>
            <span className="context-text">
                {context.type.charAt(0).toUpperCase() + context.type.slice(1)} Mode
            </span>
            <span className="context-confidence">
                {Math.round(context.confidence * 100)}%
            </span>
        </div>
    );
}