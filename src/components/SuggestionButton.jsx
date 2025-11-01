import React from 'react';

export function SuggestionButton({ label, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="wingman-suggestion-btn"
    >
      {label}
    </button>
  );
}
