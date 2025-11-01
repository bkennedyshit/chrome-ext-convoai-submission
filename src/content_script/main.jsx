import React from 'react';
import { createRoot } from 'react-dom/client';
import { WingmanToolbar } from '../components/WingmanToolbar';
import { aiService } from '../services/aiApiService';
import './app.css';

// Load testing utils in development
if (process.env.NODE_ENV === 'development') {
  import('../utils/testingUtils.js').then(() => {
    console.log('🧪 ConvoAI Testing Utils loaded for development');
  }).catch(() => {
    // Ignore if testing utils not available
  });
}

// Make aiService globally available for testing
window.aiService = aiService;

// Error boundary to prevent crashes
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ConvoAI Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

let currentRoot = null;
let currentInput = null;
let toolbarContainer = null;
let isToolbarVisible = false;
let contextState = {
  lastInput: null,
  lastText: '',
  toolbarVisible: false
};

// Store toolbar position to prevent reset
let savedPosition = {
  top: null,
  left: null,
  right: null
};

// Save context to storage periodically
function saveContext() {
  if (currentInput) {
    contextState.lastInput = currentInput.id || currentInput.name || null;
    contextState.lastText = currentInput.value || currentInput.textContent || '';
    chrome.storage.local.set({ contextState }).catch(() => {});
  }
}

// Restore context on load
async function restoreContext() {
  try {
    const result = await chrome.storage.local.get('contextState');
    if (result.contextState) {
      contextState = result.contextState;
    }
  } catch (e) {
    console.log('ConvoAI: Could not restore context');
  }
}

// Check if we're on Facebook/Messenger
function isFacebookSite() {
  return window.location.hostname.includes('facebook.com') || 
         window.location.hostname.includes('messenger.com');
}

// Smart positioning to avoid Facebook's interface elements
function getOptimalPosition() {
  if (!isFacebookSite()) {
    return { top: '20px', right: '20px', left: 'auto' };
  }
  
  // Check for Facebook's chat sidebar
  const chatSidebar = document.querySelector('[data-pagelet="RightRail"]') || 
                     document.querySelector('[aria-label*="chat"]') ||
                     document.querySelector('[role="complementary"]');
  
  if (chatSidebar) {
    const sidebarRect = chatSidebar.getBoundingClientRect();
    // Position to the left of the sidebar with some margin
    return {
      top: '80px',
      right: `${window.innerWidth - sidebarRect.left + 20}px`,
      left: 'auto'
    };
  }
  
  // Fallback positioning for Facebook
  return { top: '80px', right: '30px', left: 'auto' };
}

// Create floating button to open toolbar
function createFloatingButton() {
  const existingBtn = document.getElementById('convoai-floating-btn');
  if (existingBtn) return;

  const btn = document.createElement('button');
  btn.id = 'convoai-floating-btn';
  btn.innerHTML = '💬';
  btn.title = 'Open ConvoAI';
  btn.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: linear-gradient(135deg, #8ab4f8 0%, #5a8fd8 100%);
    border: none;
    color: #fff;
    font-size: 24px;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    z-index: 2147483646;
    transition: all 0.3s;
  `;

  btn.addEventListener('mouseenter', () => {
    btn.style.transform = 'scale(1.1)';
    btn.style.boxShadow = '0 6px 20px rgba(138, 180, 248, 0.5)';
  });

  btn.addEventListener('mouseleave', () => {
    btn.style.transform = 'scale(1)';
    btn.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
  });

  btn.addEventListener('click', () => {
    // Get page context automatically
    const pageText = document.body.innerText.slice(0, 500); // First 500 chars
    showWingmanToolbar(null, null, pageText);
  });

  document.body.appendChild(btn);
}

// Inject the Wingman UI into sites
function injectWingman() {
  console.log('ConvoAI: Content script loaded!');
  
  // On Facebook, wait longer for their React to load
  if (isFacebookSite()) {
    console.log('ConvoAI: Facebook detected, waiting for page to stabilize...');
    setTimeout(() => {
      initializeExtension();
    }, 2000);
  } else {
    initializeExtension();
  }
}

function initializeExtension() {
  // Restore previous context
  restoreContext();
  
  // Create floating button for easy access
  createFloatingButton();
  
  // Save context periodically (less frequently to reduce overhead)
  setInterval(saveContext, 5000);
  
  // Handle visibility changes instead of unload
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      saveContext();
    }
  });
  
  // Use passive listeners and debounce to avoid blocking page load
  let focusTimeout;
  let lastFocusedElement = null;
  
  // Listen for text input focus - use capture phase to avoid conflicts
  document.addEventListener('focusin', (e) => {
    // Debounce to avoid rapid firing
    clearTimeout(focusTimeout);
    focusTimeout = setTimeout(() => {
      // Check for various input types
      const isInput = e.target.matches('textarea, input[type="text"], input[type="search"], [contenteditable="true"], [role="textbox"]');
      
      // Always update toolbar if it's visible and input changes
      if (isInput) {
        const isNewInput = e.target !== lastFocusedElement;
        lastFocusedElement = e.target;
        currentInput = e.target;
        
        if (isNewInput || !isToolbarVisible) {
          console.log('ConvoAI: Valid input detected, showing/updating toolbar');
          contextState.toolbarVisible = true;
          showWingmanToolbar(e.target);
          saveContext();
        } else if (isToolbarVisible) {
          // Update existing toolbar with new context
          console.log('ConvoAI: Updating toolbar context for new input');
          updateToolbar(e.target);
        }
      }
    }, 200);
  }, { passive: true, capture: false });

  // Hide toolbar when clicking outside
  document.addEventListener('click', (e) => {
    if (isToolbarVisible && toolbarContainer && !toolbarContainer.contains(e.target) && !currentInput?.contains(e.target)) {
      // Don't hide immediately, give time for interactions
      setTimeout(() => {
        if (!toolbarContainer?.matches(':hover')) {
          hideToolbar();
        }
      }, 100);
    }
  }, { passive: true });

  // Listen for text selection - debounced
  let selectionTimeout;
  document.addEventListener('mouseup', () => {
    clearTimeout(selectionTimeout);
    selectionTimeout = setTimeout(() => {
      const selection = window.getSelection().toString().trim();
      if (selection && currentInput && isToolbarVisible) {
        updateToolbar(currentInput, selection);
      }
    }, 150);
  }, { passive: true });
}

// Update existing toolbar instead of recreating
function updateToolbar(inputElement, selectedText = null) {
  if (!currentRoot || !toolbarContainer) {
    showWingmanToolbar(inputElement, selectedText);
    return;
  }

  const currentText = inputElement.value || inputElement.textContent || '';
  
  currentRoot.render(
    <ErrorBoundary>
      <WingmanToolbar 
        inputText={currentText}
        selectedText={selectedText}
        onInsert={(text) => insertText(inputElement, text)}
        onClose={hideToolbar}
      />
    </ErrorBoundary>
  );
}

// Hide toolbar without destroying it
function hideToolbar() {
  if (toolbarContainer) {
    toolbarContainer.style.display = 'none';
    isToolbarVisible = false;
    contextState.toolbarVisible = false;
    saveContext();
  }
}

function showWingmanToolbar(inputElement, selectedText = null, pageContext = null) {
  console.log('ConvoAI: Showing toolbar for element:', inputElement);
  
  // If toolbar exists, just update and show it
  if (toolbarContainer && currentRoot) {
    toolbarContainer.style.display = 'block';
    isToolbarVisible = true;
    updateToolbar(inputElement, selectedText);
    return;
  }

  // Create new container only if it doesn't exist
  const container = document.createElement('div');
  container.id = 'chat-wingman-root';
  toolbarContainer = container;
  
  // Use saved position if available, otherwise use smart positioning
  if (savedPosition.top && savedPosition.left) {
    // Use saved position from previous drag
    container.style.top = savedPosition.top;
    container.style.left = savedPosition.left;
    container.style.right = savedPosition.right || 'auto';
  } else {
    // Smart positioning based on platform to avoid interface conflicts
    const position = getOptimalPosition();
    container.style.top = position.top;
    container.style.right = position.right;
    container.style.left = position.left;
  }
  
  if (isFacebookSite()) {
    // Smaller size for Facebook to be less intrusive
    container.style.width = '360px';
    container.style.height = '450px';
  }
  
  // Enhanced dragging with better UX and viewport constraints
  let isDragging = false;
  let startX, startY;
  let dragStartTime = 0;

  setTimeout(() => {
    const header = container.querySelector('.app-header');
    
    if (header) {
      header.style.cursor = 'move';
      header.style.userSelect = 'none';
      
      header.addEventListener('mousedown', (e) => {
        // Don't drag if clicking buttons
        if (e.target.closest('.close-btn, .clear-btn, .context-indicator')) return;
        
        isDragging = true;
        dragStartTime = Date.now();
        startX = e.clientX - container.offsetLeft;
        startY = e.clientY - container.offsetTop;
        
        // Add dragging class for visual feedback
        container.classList.add('dragging');
        document.body.style.userSelect = 'none';
        
        e.preventDefault();
        e.stopPropagation();
      });
    }
  }, 100);

  // Enhanced mouse move with viewport constraints
  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      e.preventDefault();
      
      let newX = e.clientX - startX;
      let newY = e.clientY - startY;
      
      // Constrain to viewport bounds
      const maxX = window.innerWidth - container.offsetWidth;
      const maxY = window.innerHeight - container.offsetHeight;
      
      newX = Math.max(0, Math.min(newX, maxX));
      newY = Math.max(0, Math.min(newY, maxY));
      
      container.style.left = newX + 'px';
      container.style.top = newY + 'px';
      container.style.right = 'auto';
      container.style.bottom = 'auto';
    }
  });

  // Enhanced mouse up with click detection and position saving
  document.addEventListener('mouseup', (e) => {
    if (isDragging) {
      const dragDuration = Date.now() - dragStartTime;
      
      // Save the current position
      savedPosition.top = container.style.top;
      savedPosition.left = container.style.left;
      savedPosition.right = container.style.right;
      
      // Remove dragging visual feedback
      container.classList.remove('dragging');
      document.body.style.userSelect = '';
      
      // If it was a very short drag (< 200ms), treat as click
      if (dragDuration < 200) {
        // Don't close toolbar on short drags
        e.stopPropagation();
      }
      
      isDragging = false;
    }
  });
  
  document.body.appendChild(container);
  console.log('ConvoAI: Toolbar container created and added to DOM');

  currentRoot = createRoot(container);
  isToolbarVisible = true;
  
  const currentText = inputElement ? (inputElement.value || inputElement.textContent || '') : (pageContext || '');
  
  currentRoot.render(
    <ErrorBoundary>
      <WingmanToolbar 
        inputText={currentText}
        selectedText={selectedText}
        onInsert={(text) => inputElement ? insertText(inputElement, text) : navigator.clipboard.writeText(text)}
        onClose={hideToolbar}
      />
    </ErrorBoundary>
  );
  
  console.log('ConvoAI: Toolbar rendered!');
}

// Separate insert function to avoid recreating
function insertText(inputElement, text) {
  console.log('ConvoAI: Inserting text:', text);
  
  // Stop event propagation to prevent Facebook interference
  const stopPropagation = (e) => e.stopImmediatePropagation();
  
  // Focus the input first
  inputElement.focus();
  
  // Insert text based on element type
  if (inputElement.value !== undefined) {
    // Regular input/textarea
    inputElement.value = text;
    inputElement.dispatchEvent(new Event('input', { bubbles: true }));
    inputElement.dispatchEvent(new Event('change', { bubbles: true }));
  } else if (inputElement.contentEditable === 'true') {
    // ContentEditable div (like Facebook)
    // Use execCommand for better compatibility with Facebook's React
    document.execCommand('selectAll', false, null);
    document.execCommand('insertText', false, text);
    
    // Fallback if execCommand doesn't work
    if (!inputElement.textContent) {
      inputElement.textContent = text;
      
      // Trigger React/Facebook's internal change detection
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLDivElement.prototype, 'textContent').set;
      nativeInputValueSetter.call(inputElement, text);
    }
    
    inputElement.dispatchEvent(new Event('input', { bubbles: true }));
  }
  
  console.log('ConvoAI: Text inserted successfully');
}

// Wrap everything in try-catch to prevent host page errors from breaking extension
try {
  // Isolate extension from host page errors
  window.addEventListener('error', (e) => {
    // Don't let host page errors break our extension
    if (e.filename && !e.filename.includes('chrome-extension://')) {
      e.stopImmediatePropagation();
    }
  }, true);

  // Suppress unload warnings from host page
  window.addEventListener('unload', (e) => {
    e.stopImmediatePropagation();
  }, true);

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectWingman);
  } else {
    injectWingman();
  }
} catch (error) {
  console.error('ConvoAI: Failed to initialize:', error);
}


