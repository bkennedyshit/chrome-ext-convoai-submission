import React, { useState } from 'react';
import { aiService } from '../services/aiApiService';
import { SuggestionButton } from './SuggestionButton';

// Legacy component - kept for backwards compatibility
// Use WingmanToolbar for the full feature set
export function RewritePanel({ originalText, onSelect }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const generateSuggestions = async (tone) => {
    setLoading(true);
    try {
      const result = await aiService.rewrite(originalText, tone);
      setSuggestions(prev => [...prev, { tone, text: result }]);
    } catch (error) {
      console.error('Rewrite failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wingman-rewrite-panel">
      <div className="tone-buttons">
        <SuggestionButton 
          label="Casual" 
          onClick={() => generateSuggestions('more-casual')}
          disabled={loading}
          icon="😊"
        />
        <SuggestionButton 
          label="Confident" 
          onClick={() => generateSuggestions('more-formal')}
          disabled={loading}
          icon="💪"
        />
        <SuggestionButton 
          label="Funnier" 
          onClick={() => generateSuggestions('as-is')}
          disabled={loading}
          icon="😄"
        />
      </div>
      
      <div className="suggestions-list">
        {suggestions.map((suggestion, idx) => (
          <div key={idx} className="suggestion-item" onClick={() => onSelect(suggestion.text)}>
            <span className="suggestion-tone">{suggestion.tone}</span>
            <p>{suggestion.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
