/* EVA — UI-only demo
   - Static front-end for GitHub Pages
   - Replace generateReply() with your real API calls later
*/

const $ = (sel, el = document) => el.querySelector(sel);

const turnsEl = $('#turns');
const inputEl = $('#messageInput');
const sendBtn = $('#sendBtn');

const voiceToggle = $('#voiceToggle');
const voiceSheet = $('#voiceSheet');
const voiceMicBtn = $('#voiceMicBtn');
const voiceStatus = $('#voiceStatus');
const voiceTranscript = $('#voiceTranscript');
const closeVoice = $('#closeVoice');
const sendTranscriptBtn = $('#sendTranscript');

const alertSheet = $('#alertSheet');
const alertForm = $('#alertForm');
const closeAlert = $('#closeAlert');
const alertNeed = $('#alertNeed');

const toastEl = $('#toast');

const INVENTORY = [
  {
    id: 'm3',
    title: '2022 Tesla Model 3 Long Range',
    meta: '28k miles • 358 mi est. range • San Diego, CA',
    price: 32990,
  },
  {
    id: 'mache',
    title: '2023 Ford Mustang Mach‑E Premium',
    meta: '14k miles • AWD • Austin, TX',
    price: 37950,
  },
  {
    id: 'ioniq5',
    title: '2022 Hyundai Ioniq 5 SEL',
    meta: '22k miles • Fast charging • Phoenix, AZ',
    price: 30900,
  },
];

function money(n){
  try{
    return new Intl.NumberFormat('en-US', { style:'currency', currency:'USD', maximumFractionDigits:0 }).format(n);
  }catch{
    return `$${n}`;
  }
}

function nowLabel(){
  const d = new Date();
  return d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
}

function escapeHtml(str){
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function showToast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function openSheet(sheet){
  sheet.classList.add('show');
  sheet.addEventListener('click', onSheetBackdrop);
  function onSheetBackdrop(e){
    if (e.target === sheet){
      closeSheet(sheet);
    }
  }
}

function closeSheet(sheet){
  sheet.classList.remove('show');
}

function svgCarPlaceholder(label){
  const safe = escapeHtml(label);
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="900" height="520" viewBox="0 0 900 520">
    <defs>
      <linearGradient id="g" x1="0" x2="1">
        <stop offset="0" stop-color="#f0f1f4"/>
        <stop offset="1" stop-color="#e3e6ee"/>
      </linearGradient>
    </defs>
    <rect width="900" height="520" fill="url(#g)"/>
    <path d="M210 330c35-70 85-115 160-135 95-25 175-25 270 0 75 20 125 65 160 135l22 0c20 0 36 16 36 36v22c0 22-18 40-40 40h-22c-10 36-43 62-82 62-40 0-74-28-83-66H338c-9 38-43 66-83 66-39 0-72-26-82-62h-30c-22 0-40-18-40-40v-22c0-20 16-36 36-36h71z"
          fill="#0b0c0f" opacity=".10"/>
    <circle cx="300" cy="415" r="48" fill="#0b0c0f" opacity=".14"/>
    <circle cx="680" cy="415" r="48" fill="#0b0c0f" opacity=".14"/>
    <text x="50%" y="44%" text-anchor="middle" font-family="ui-sans-serif, system-ui" font-size="34" fill="#0b0c0f" opacity=".72" font-weight="800">${safe}</text>
    <text x="50%" y="52%" text-anchor="middle" font-family="ui-sans-serif, system-ui" font-size="18" fill="#0b0c0f" opacity=".55">Inventory photo placeholder</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function collapseAllTurns(){
  turnsEl.querySelectorAll('details.turn').forEach(d => { d.open = false; });
}

function updateSummaryBadge(details){
  const badge = details.querySelector('.summary-badge');
  badge.textContent = details.open ? 'Tap to collapse' : 'Tap to expand';
}

function createTurn(userText, evaHtml, {pending=false} = {}){
  const details = document.createElement('details');
  details.className = 'turn';
  details.open = true;

  const summary = document.createElement('summary');
  summary.innerHTML = `
    <div class="summary-left">
      <div class="summary-title">You: ${escapeHtml(userText)}</div>
      <div class="summary-meta">${nowLabel()} • ${pending ? 'EVA is thinking…' : 'EVA replied'}</div>
    </div>
    <div class="summary-badge">Tap to collapse</div>
  `;

  const body = document.createElement('div');
  body.className = 'turn-body';
  body.innerHTML = `
    <div class="bubble user">
      <div class="content">${escapeHtml(userText)}</div>
    </div>

    <div class="bubble eva">
      <div class="avatar">EVA</div>
      <div class="content" data-eva-reply>${evaHtml}</div>
    </div>
  `;

  details.appendChild(summary);
  details.appendChild(body);

  details.addEventListener('toggle', () => updateSummaryBadge(details));

  turnsEl.appendChild(details);
  updateSummaryBadge(details);
  scrollToBottom();
  return details;
}

function setTurnReply(details, evaHtml){
  const reply = details.querySelector('[data-eva-reply]');
  if (reply) reply.innerHTML = evaHtml;

  const meta = details.querySelector('.summary-meta');
  if (meta) meta.textContent = `${nowLabel()} • EVA replied`;

  scrollToBottom();
}

function scrollToBottom(){
  // Smooth-ish scroll for the chat container
  const chat = document.getElementById('chat');
  window.requestAnimationFrame(() => {
    chat.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' });
  });
}

function typingHtml(){
  return `
    <span class="typing" aria-label="EVA typing">
      <span class="dot"></span><span class="dot"></span><span class="dot"></span>
    </span>
  `;
}

function inventoryCarouselHtml(){
  const cards = INVENTORY.map(v => `
    <div class="car" role="group" aria-label="${escapeHtml(v.title)}">
      <img alt="${escapeHtml(v.title)}" src="${svgCarPlaceholder(v.title)}" />
      <div class="car-body">
        <p class="car-name">${escapeHtml(v.title)}</p>
        <p class="car-meta">${escapeHtml(v.meta)}</p>
        <div class="car-price">${money(v.price)}</div>
        <div class="car-actions">
          <button class="btn primary" data-action="car-details" data-car="${v.id}">View</button>
          <button class="btn" data-action="set-alert" data-prefill="${escapeHtml(v.title)}">Alert me</button>
        </div>
      </div>
    </div>
  `).join('');

  return `<div class="carousel" aria-label="Matched inventory">${cards}</div>`;
}

function cashOffersHtml(sellSummary){
  return `
    <div class="card">
      <p class="card-title">Cash offers (demo)</p>
      <p class="card-sub">
        Based on your details: <strong>${escapeHtml(sellSummary)}</strong><br/>
        Dealers can respond with bids. Here’s what it looks like in the marketplace:
      </p>

      <div class="row" style="margin-top:10px;">
        <span class="pill">Offer 1: ${money(26500)} • Dealer: Northside EV</span>
        <span class="pill">Offer 2: ${money(27350)} • Dealer: Sunbelt Electric Auto</span>
        <span class="pill">Offer 3: ${money(25900)} • Dealer: Metro EV Outlet</span>
      </div>

      <div class="row" style="margin-top:12px;">
        <button class="btn primary" data-action="set-alert" data-prefill="Follow up on my cash offers">Get updates by text/email</button>
        <button class="btn" data-action="sell-next">Improve my offers</button>
      </div>
    </div>
  `;
}

function sellFormHtml(){
  return `
    <div class="card">
      <p class="card-title">Sell your EV — get cash offers</p>
      <p class="card-sub">Share the basics. EVA will route your request to participating dealers on ONLYEV.</p>

      <form class="form" data-form="sell">
        <div class="field">
          <label>Year / Make / Model</label>
          <input name="ymm" placeholder="e.g., 2021 Tesla Model Y Long Range" required />
        </div>

        <div class="field">
          <label>Mileage</label>
          <input name="miles" placeholder="e.g., 42,000" />
        </div>

        <div class="field">
          <label>ZIP code</label>
          <input name="zip" placeholder="e.g., 78701" />
        </div>

        <div class="field">
          <label>Best contact (email or phone)</label>
          <input name="contact" placeholder="you@email.com or (555) 555‑5555" required />
        </div>

        <button class="btn primary block" type="submit">Request offers</button>
      </form>
    </div>
  `;
}

function shopFlowHtml(){
  return `
    <div class="card">
      <p class="card-title">Let’s shop.</p>
      <p class="card-sub">
        Tell me your budget, minimum range, charging situation (home / apartment), and must‑haves (AWD, 7 seats, etc.).
        Here’s a demo of what matched inventory can look like:
      </p>

      ${inventoryCarouselHtml()}

      <div class="row" style="margin-top:12px;">
        <button class="btn primary" data-action="set-alert" data-prefill="Used EV under $30k with 250+ miles">Set an inventory alert</button>
        <button class="btn" data-action="ask-filters">Help me narrow it down</button>
      </div>
    </div>
  `;
}

function genericHelpHtml(){
  return `
    <div class="card">
      <p class="card-title">Got it.</p>
      <p class="card-sub">
        Quick questions so I can match you accurately:
      </p>
      <div class="row">
        <span class="pill">Budget range?</span>
        <span class="pill">Minimum range?</span>
        <span class="pill">Home charging?</span>
        <span class="pill">Seats / cargo needs?</span>
      </div>
      <div class="row" style="margin-top:12px;">
        <button class="btn primary" data-action="quick-prompt" data-prompt="Shop for an electric car under $35k with 250+ miles range">Try a sample search</button>
        <button class="btn" data-action="quick-prompt" data-prompt="Sell your electric car">Sell an EV instead</button>
      </div>
    </div>
  `;
}

function alertConfirmHtml(need, zip, contact){
  return `
    <div class="card">
      <p class="card-title">Alert created (demo)</p>
      <p class="card-sub">
        <strong>Looking for:</strong> ${escapeHtml(need)}<br/>
        <strong>ZIP:</strong> ${escapeHtml(zip || 'Any')}<br/>
        <strong>Notify:</strong> ${escapeHtml(contact)}
      </p>
      <div class="row" style="margin-top:12px;">
        <button class="btn" data-action="quick-prompt" data-prompt="Shop for an electric car">Keep shopping</button>
        <button class="btn primary" data-action="quick-prompt" data-prompt="Sell your electric car">Get a cash offer</button>
      </div>
    </div>
  `;
}

function carDetailsHtml(car){
  return `
    <div class="card">
      <p class="card-title">${escapeHtml(car.title)}</p>
      <p class="card-sub">${escapeHtml(car.meta)}</p>

      <div class="row" style="margin-top:10px;">
        <span class="pill">Price: ${money(car.price)}</span>
        <span class="pill">Photos: dealer feed</span>
        <span class="pill">Status: available (demo)</span>
      </div>

      <hr class="sep" />

      <p class="card-sub">
        Want this one? I can route your request to the dealer with a short summary (budget, timeline, trade‑in).
      </p>

      <div class="row" style="margin-top:12px;">
        <button class="btn primary" data-action="set-alert" data-prefill="I want ${escapeHtml(car.title)} — please contact me">Request dealer contact</button>
        <button class="btn" data-action="set-alert" data-prefill="Alert me if ${escapeHtml(car.title)} drops in price">Price‑drop alert</button>
      </div>
    </div>
  `;
}

function generateReply(userText){
  const t = userText.toLowerCase();

  // A few simple "intents" for the demo
  if (t.includes('sell') || t.startsWith('sell request:') || t.includes('cash offer')){
    if (t.startsWith('sell request:')){
      const summary = userText.replace(/^sell request:\s*/i,'').trim();
      return { html: cashOffersHtml(summary) };
    }
    return { html: sellFormHtml() };
  }

  if (t.includes('alert created') || t.startsWith('set an alert for:') || t.includes('set an alert')){
    // Try to parse a simple structured text: "Set an alert for: X (ZIP Y). Contact: Z"
    const needMatch = userText.match(/for:\s*([^()]+)\s*(\(|$)/i);
    const zipMatch = userText.match(/zip\s*([0-9]{5})/i);
    const contactMatch = userText.match(/contact:\s*(.+)$/i);
    return {
      html: alertConfirmHtml(
        needMatch?.[1]?.trim() || userText,
        zipMatch?.[1] || '',
        contactMatch?.[1]?.trim() || 'Saved'
      )
    };
  }

  if (t.includes('shop') || t.includes('buy') || t.includes('looking for') || t.includes('find me')){
    return { html: shopFlowHtml() };
  }

  if (t.includes('financing') || t.includes('lease')){
    return {
      html: `
        <div class="card">
          <p class="card-title">Financing & lease (demo)</p>
          <p class="card-sub">
            I can help estimate payments once you share: credit range (rough), down payment, term, and your state.
            For the demo, tell me the EV you’re considering and your target monthly payment.
          </p>
          <div class="row" style="margin-top:12px;">
            <button class="btn" data-action="quick-prompt" data-prompt="Shop for an electric car">Back to inventory</button>
            <button class="btn primary" data-action="set-alert" data-prefill="I want payment estimates via text/email">Send me payment estimates</button>
          </div>
        </div>
      `
    };
  }

  return { html: genericHelpHtml() };
}

function sendMessage(userText){
  const clean = (userText || '').trim();
  if (!clean) return;

  collapseAllTurns();
  const turn = createTurn(clean, typingHtml(), {pending:true});
  inputEl.value = '';

  // Simulate thinking time
  window.setTimeout(() => {
    const reply = generateReply(clean);
    setTurnReply(turn, reply.html);
  }, 650);
}

// Chips
document.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip[data-prompt]');
  if (chip){
    sendMessage(chip.dataset.prompt);
  }
});

// Send button + Enter
sendBtn.addEventListener('click', () => sendMessage(inputEl.value));
inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter'){
    e.preventDefault();
    sendMessage(inputEl.value);
  }
});

// Event delegation for actions inside replies
turnsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;

  if (action === 'set-alert'){
    const prefill = btn.dataset.prefill || '';
    alertNeed.value = prefill || alertNeed.value;
    openSheet(alertSheet);
    alertNeed.focus();
    return;
  }

  if (action === 'car-details'){
    const id = btn.dataset.car;
    const car = INVENTORY.find(v => v.id === id);
    if (!car) return;
    sendMessage(`Show me details for ${car.title}`);
    // After EVA replies, we want to show details instead of generic.
    // We'll intercept by creating a new turn with the details directly.
    window.setTimeout(() => {
      collapseAllTurns();
      const turn = createTurn(`Show me details for ${car.title}`, typingHtml(), {pending:true});
      window.setTimeout(() => setTurnReply(turn, carDetailsHtml(car)), 450);
    }, 10);
    return;
  }

  if (action === 'ask-filters'){
    sendMessage('Help me choose: my budget is $35k, I need 250+ miles, and I can charge at home.');
    return;
  }

  if (action === 'sell-next'){
    sendMessage('How can I improve my cash offers?');
    return;
  }

  if (action === 'quick-prompt'){
    const prompt = btn.dataset.prompt || '';
    sendMessage(prompt);
    return;
  }
});

// Sell form submission (embedded inside chat)
turnsEl.addEventListener('submit', (e) => {
  const form = e.target;
  if (!form.matches('form[data-form="sell"]')) return;

  e.preventDefault();
  const data = new FormData(form);

  const ymm = (data.get('ymm') || '').toString().trim();
  const miles = (data.get('miles') || '').toString().trim();
  const zip = (data.get('zip') || '').toString().trim();
  const contact = (data.get('contact') || '').toString().trim();

  const summary = `${ymm}${miles ? ` • ${miles} miles` : ''}${zip ? ` • ZIP ${zip}` : ''}`;
  showToast('Request sent (demo).');

  // Create a new turn representing the structured sell request
  sendMessage(`Sell request: ${summary}. Contact: ${contact}`);
});

// Alert sheet
$('#closeAlert').addEventListener('click', () => closeSheet(alertSheet));
alertForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(alertForm);
  const need = (data.get('need') || '').toString().trim();
  const zip = (data.get('zip') || '').toString().trim();
  const contact = (data.get('contact') || '').toString().trim();

  closeSheet(alertSheet);
  showToast('Alert saved (demo).');

  sendMessage(`Set an alert for: ${need} (ZIP ${zip || 'Any'}). Contact: ${contact}`);
  alertForm.reset();
});

// Voice sheet (UI demo; SpeechRecognition if available)
let recognition = null;
let isListening = false;
let transcriptText = '';

function getSpeechRecognition(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.continuous = false;
  r.interimResults = true;
  r.lang = 'en-US';
  return r;
}

function startListening(){
  if (isListening) return;
  if (!recognition) recognition = getSpeechRecognition();
  if (!recognition){
    showToast('Voice input not supported in this browser.');
    return;
  }

  transcriptText = '';
  voiceTranscript.textContent = 'Listening…';
  voiceStatus.textContent = 'Listening… tap again to stop.';
  isListening = true;

  recognition.onresult = (event) => {
    let finalText = '';
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++){
      const res = event.results[i];
      if (res.isFinal) finalText += res[0].transcript;
      else interim += res[0].transcript;
    }
    transcriptText = (finalText || interim).trim();
    voiceTranscript.textContent = transcriptText || 'Listening…';
  };

  recognition.onerror = () => {
    isListening = false;
    voiceStatus.textContent = 'Not listening.';
    showToast('Voice input error (demo).');
  };

  recognition.onend = () => {
    isListening = false;
    voiceStatus.textContent = transcriptText ? 'Captured transcript.' : 'Not listening.';
  };

  try{
    recognition.start();
  }catch{
    // Some browsers throw if started twice
  }
}

function stopListening(){
  if (!recognition || !isListening) return;
  try{ recognition.stop(); }catch{}
  isListening = false;
  voiceStatus.textContent = 'Captured transcript.';
}

voiceToggle.addEventListener('click', () => openSheet(voiceSheet));
closeVoice.addEventListener('click', () => closeSheet(voiceSheet));

voiceMicBtn.addEventListener('click', () => {
  if (isListening) stopListening();
  else startListening();
});

sendTranscriptBtn.addEventListener('click', () => {
  const msg = transcriptText.trim();
  if (!msg){
    showToast('No transcript to send.');
    return;
  }
  closeSheet(voiceSheet);
  sendMessage(msg);
  transcriptText = '';
  voiceTranscript.textContent = 'Say something like “I need a 7‑seat EV with 300 miles of range.”';
  voiceStatus.textContent = 'Not listening.';
});

// Close sheets with ESC
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  closeSheet(voiceSheet);
  closeSheet(alertSheet);
});

// Demo: prompt focus on load
window.addEventListener('load', () => {
  inputEl.focus({preventScroll:true});
});
