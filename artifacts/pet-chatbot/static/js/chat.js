var sessionId = 'session-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
var isLoading = false;

var chatArea = document.getElementById('chatArea');
var messageInput = document.getElementById('messageInput');
var sendBtn = document.getElementById('sendBtn');
var faqSection = document.getElementById('faqSection');

function scrollToBottom() {
  chatArea.scrollTop = chatArea.scrollHeight;
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function handleKeyDown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!isLoading) {
      handleSubmit(e);
    }
  }
}

function handleSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  var text = messageInput.value.trim();
  if (!text || isLoading) return;
  sendMessage(text);
}

function sendQuick(text) {
  if (isLoading) return;
  sendMessage(text);
}

function sendMessage(text) {
  hideFaqSection();
  appendUserMessage(text);
  messageInput.value = '';
  messageInput.style.height = 'auto';
  setLoading(true);
  var typingEl = appendTypingIndicator();
  scrollToBottom();

  fetch('/api/chat/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken') },
    body: JSON.stringify({ message: text, sessionId: sessionId })
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    removeTypingIndicator(typingEl);
    if (data.reply) {
      appendBotMessage(data.reply, data.sources || []);
    } else {
      appendBotMessage('Sorry, something went wrong. Please try again.', []);
    }
  })
  .catch(function() {
    removeTypingIndicator(typingEl);
    appendBotMessage('Connection error. Please check your internet and try again.', [], true);
  })
  .finally(function() {
    setLoading(false);
    scrollToBottom();
    messageInput.focus();
  });
}

function appendUserMessage(text) {
  var div = document.createElement('div');
  div.className = 'message user-message';
  div.innerHTML =
    '<div class="avatar user-avatar">You</div>' +
    '<div class="bubble">' + escapeHtml(text).replace(/\n/g, '<br>') + '</div>';
  chatArea.appendChild(div);
  scrollToBottom();
}

function appendBotMessage(text, sources, isError) {
  var div = document.createElement('div');
  div.className = 'message bot-message';

  var sourcesHtml = '';
  if (sources && sources.length > 0) {
    sourcesHtml = '<div class="sources">';
    sources.forEach(function(url) {
      try {
        var host = new URL(url).hostname;
        sourcesHtml += '<a class="source-link" href="' + escapeAttr(url) + '" target="_blank" rel="noopener noreferrer">🔗 ' + escapeHtml(host) + '</a>';
      } catch(e) {}
    });
    sourcesHtml += '</div>';
  }

  var bubbleClass = isError ? 'bubble error-bubble' : 'bubble';
  div.innerHTML =
    '<div class="avatar bot-avatar">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none">' +
        '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
    '</div>' +
    '<div class="' + bubbleClass + '">' + formatText(text) + sourcesHtml + '</div>';
  chatArea.appendChild(div);
}

function appendTypingIndicator() {
  var div = document.createElement('div');
  div.className = 'message bot-message';
  div.innerHTML =
    '<div class="avatar bot-avatar">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none">' +
        '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
    '</div>' +
    '<div class="bubble">' +
      '<div class="typing-indicator">' +
        '<div class="typing-dot"></div>' +
        '<div class="typing-dot"></div>' +
        '<div class="typing-dot"></div>' +
      '</div>' +
    '</div>';
  chatArea.appendChild(div);
  return div;
}

function removeTypingIndicator(el) {
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

function hideFaqSection() {
  if (faqSection) {
    faqSection.style.display = 'none';
  }
}

function setLoading(state) {
  isLoading = state;
  sendBtn.disabled = state;
  messageInput.disabled = state;
}

function clearChat() {
  var kids = Array.from(chatArea.children);
  kids.forEach(function(k) {
    if (k.id !== 'welcomeMsg') chatArea.removeChild(k);
  });
  if (faqSection) {
    chatArea.appendChild(faqSection);
    faqSection.style.display = 'flex';
  }
  sessionId = 'session-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  messageInput.focus();
}

function formatText(text) {
  text = escapeHtml(text);
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');

  var lines = text.split('\n');
  var result = '';
  var inList = false;

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (/^(\d+\.\s|[-•]\s)/.test(line)) {
      if (!inList) { result += '<ul>'; inList = true; }
      result += '<li>' + line.replace(/^(\d+\.\s|[-•]\s)/, '') + '</li>';
    } else {
      if (inList) { result += '</ul>'; inList = false; }
      if (line === '') {
        result += '<br>';
      } else {
        result += line + ' ';
      }
    }
  }
  if (inList) result += '</ul>';
  return result;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeAttr(str) {
  return String(str).replace(/"/g, '&quot;');
}

function getCookie(name) {
  var cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    var cookies = document.cookie.split(';');
    for (var i = 0; i < cookies.length; i++) {
      var cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

messageInput.focus();
