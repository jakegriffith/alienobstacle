const messagesContainer = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const resetBtn = document.getElementById('resetBtn');

let isWaitingForResponse = false;

// Get current timestamp
function getTimestamp() {
    const now = new Date();
    return `[${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}]`;
}

// Add message to chat
function addMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    
    const timestamp = document.createElement('span');
    timestamp.className = 'timestamp';
    timestamp.textContent = getTimestamp();
    
    const content = document.createElement('span');
    content.textContent = text;
    
    messageDiv.appendChild(timestamp);
    messageDiv.appendChild(document.createTextNode(' '));
    messageDiv.appendChild(content);
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Show typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message typing-indicator';
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = `<span class="timestamp">[ALIEN]</span> Translating response`;
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Send message to alien
async function sendMessage() {
    const message = messageInput.value.trim();
    
    if (!message || isWaitingForResponse) {
        return;
    }
    
    // Add user message
    addMessage(message, 'human');
    messageInput.value = '';
    
    // Disable input while waiting
    isWaitingForResponse = true;
    sendBtn.disabled = true;
    messageInput.disabled = true;
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        const response = await fetch('/api/message', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message })
        });
        
        if (!response.ok) {
            throw new Error('Communication failed');
        }
        
        const data = await response.json();
        
        // Remove typing indicator
        removeTypingIndicator();
        
        // Add alien response with slight delay for effect
        setTimeout(() => {
            addMessage(data.response, 'alien');
        }, 300);
        
    } catch (error) {
        removeTypingIndicator();
        addMessage(`[ERROR] Communication failure: ${error.message}`, 'system');
        console.error('Error:', error);
    } finally {
        // Re-enable input
        isWaitingForResponse = false;
        sendBtn.disabled = false;
        messageInput.disabled = false;
        messageInput.focus();
    }
}

// Reset conversation
async function resetConversation() {
    if (!confirm('WARNING: This will terminate the connection. Proceed?')) {
        return;
    }
    
    try {
        await fetch('/api/reset', {
            method: 'POST'
        });
        
        // Clear messages except system intro
        messagesContainer.innerHTML = `
            <div class="system-message">
                <span class="timestamp">[SYSTEM]</span> Establishing quantum entanglement link...<br>
                <span class="timestamp">[SYSTEM]</span> Connection established. Alien vessel detected in orbit.<br>
                <span class="timestamp">[SYSTEM]</span> Translating... Stand by...<br>
                <span class="timestamp">[WARNING]</span> Entity is aware of your presence. Choose your words carefully.
            </div>
        `;
        
        messageInput.value = '';
        messageInput.focus();
        
    } catch (error) {
        addMessage(`[ERROR] Failed to reset: ${error.message}`, 'system');
        console.error('Error:', error);
    }
}

// Event listeners
sendBtn.addEventListener('click', sendMessage);

messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

resetBtn.addEventListener('click', resetConversation);

// Focus input on load
messageInput.focus();

// Add subtle static effect to screen
setInterval(() => {
    const overlay = document.querySelector('.screen-overlay');
    if (overlay && Math.random() > 0.95) {
        overlay.style.opacity = Math.random() * 0.1;
        setTimeout(() => {
            overlay.style.opacity = '1';
        }, 50);
    }
}, 100);
