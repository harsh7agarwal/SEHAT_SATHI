(() => {
  const widget = document.getElementById('sehat-chatbot');
  const launchBtn = document.getElementById('chatbot-launch');
  const closeBtn = document.getElementById('chatbot-close');
  const input = document.getElementById('chatbot-input');
  const sendBtn = document.getElementById('chatbot-send');
  const messagesEl = document.getElementById('chatbot-messages');
  const startAnalysisBtn = document.getElementById('start-analysis');

  const showWidget = () => {
    if (widget) widget.classList.remove('hidden');
    if (input) input.focus();
  };
  const hideWidget = () => widget && widget.classList.add('hidden');

  function appendMessage(role, html) {
    const wrapper = document.createElement('div');
    wrapper.className = `chat-message ${role}`;
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = html;
    wrapper.appendChild(bubble);
    messagesEl.appendChild(wrapper);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function formatResponse(data) {
    const parts = [];
    if (data.summary) parts.push(`<div><strong>${data.summary}</strong></div>`);
    if (Array.isArray(data.care) && data.care.length) {
      parts.push('<div class="tag">Self-care</div>');
      parts.push('<ul>' + data.care.map(c => `<li>${c}</li>`).join('') + '</ul>');
    }
    if (Array.isArray(data.caution) && data.caution.length) {
      parts.push('<div class="tag">Caution</div>');
      parts.push('<ul>' + data.caution.map(c => `<li>${c}</li>`).join('') + '</ul>');
    }
    if (data.disclaimer) parts.push(`<small>${data.disclaimer}</small>`);
    return parts.join('');
  }

  async function sendMessage() {
    const text = (input?.value || '').trim();
    if (!text) return;
    appendMessage('user', text.replace(/</g,'&lt;'));
    input.value = '';
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch('/api/symptom-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
        signal: controller.signal
      });
      clearTimeout(timeout);
      const data = await res.json();
      appendMessage('bot', formatResponse(data));
    } catch (e) {
      appendMessage('bot', 'Network issue. I will retry shortly...');
      // simple retry once after 2s
      setTimeout(async () => {
        try {
          const res = await fetch('/api/symptom-analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
          });
          const data = await res.json();
          appendMessage('bot', formatResponse(data));
        } catch (_) {
          appendMessage('bot', 'Still unable to connect. Please check your internet and try again.');
        }
      }, 2000);
    }
  }

  // Connection status indicator
  const statusEl = document.createElement('div');
  statusEl.id = 'chat-connection-status';
  statusEl.style.display = 'none';
  statusEl.textContent = 'You appear to be offline. Messages may be delayed...';
  widget?.insertBefore(statusEl, widget.firstChild);

  async function ping() {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const r = await fetch('/api/health', { signal: controller.signal });
      clearTimeout(timeout);
      if (r.ok) {
        statusEl.style.display = 'none';
        return true;
      }
    } catch (_) {}
    statusEl.style.display = 'block';
    return false;
  }

  setInterval(ping, 10000);

  launchBtn?.addEventListener('click', showWidget);
  closeBtn?.addEventListener('click', hideWidget);
  sendBtn?.addEventListener('click', sendMessage);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
  startAnalysisBtn?.addEventListener('click', showWidget);

  // Optional greeting
  if (messagesEl) {
    appendMessage('bot', 'Hello! Describe your symptoms (e.g., "fever for 2 days, cough").');
  }
})();


