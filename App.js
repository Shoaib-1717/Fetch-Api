/**
 * ══════════════════════════════════════════════════════
 *  User Explorer — app.js
 *  Demonstrates: fetch(), async/await, error handling,
 *                loading state, Promise.all, setTimeout
 * ══════════════════════════════════════════════════════
 */

'use strict';

/* ── DOM References ── */
const fetchBtn   = document.getElementById('fetchBtn');
const spinnerWrap = document.getElementById('spinnerWrap');
const errorBox   = document.getElementById('errorBox');
const errorMsg   = document.getElementById('errorMsg');
const cardsGrid  = document.getElementById('cardsGrid');

/* ── API URL ── */
// ✅ SAHI URL (working):
 const API_URL = 'https://jsonplaceholder.typicode.com/users';

// ❌ GALAT URL — 404 Not Found error trigger karega:
// const API_URL = 'https://jsonplaceholder.typicode.com/WRONG-ENDPOINT';

// ❌ BILKUL GALAT DOMAIN — Network error trigger karega:
//const API_URL = 'https://this-website-does-not-exist-xyz.com/users';

/* ══════════════════════════════════════════════
   UI STATE HELPERS
══════════════════════════════════════════════ */
function showSpinner() {
  spinnerWrap.hidden = false;
  errorBox.hidden    = true;
  cardsGrid.innerHTML = '';
}

function hideSpinner() {
  spinnerWrap.hidden = true;
}

function showError(message) {
  hideSpinner();
  errorMsg.textContent = message;
  errorBox.hidden = false;
}

function disableBtn() {
  fetchBtn.disabled    = true;
  fetchBtn.textContent = '⌛  Loading…';
}

function enableBtn() {
  fetchBtn.disabled = false;
  fetchBtn.innerHTML = '<span class="btn-fetch__icon">⬇</span> Fetch Users';
}

/* ══════════════════════════════════════════════
   CORE FETCH FUNCTION (async / await)
══════════════════════════════════════════════ */
/**
 * Fetches user data from the API.
 * Returns the parsed JSON array or throws an Error.
 *
 * Concepts used here:
 *   ✔ async / await
 *   ✔ fetch()
 *   ✔ response.json()
 *   ✔ response.ok check
 *   ✔ try / catch for error handling
 */
async function fetchUsers() {
  const response = await fetch(API_URL);

  // fetch() only rejects on network failure;
  // HTTP error codes (404, 500) need a manual check:
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} — ${response.statusText}`);
  }

  const users = await response.json();
  return users;
}

/* ══════════════════════════════════════════════
   AVATAR INITIALS (purely cosmetic)
══════════════════════════════════════════════ */
function getInitials(name) {
  return name
    .split(' ')
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');
}

/* ══════════════════════════════════════════════
   RENDER A SINGLE USER CARD
══════════════════════════════════════════════ */
function renderCard(user, index) {
  const initials = getInitials(user.name);

  const card = document.createElement('div');
  card.className = 'user-card';
  card.style.animationDelay = `${index * 70}ms`;   // staggered entrance

  card.innerHTML = `
    <div class="card-header">
      <div class="card-avatar">${initials}</div>
      <div>
        <div class="card-name">${user.name}</div>
        <div class="card-username">@${user.username}</div>
      </div>
    </div>

    <div class="card-divider"></div>

    <div class="card-row">
      <i class="card-row__icon">✉</i>
      <span><a href="mailto:${user.email}">${user.email}</a></span>
    </div>

    <div class="card-row">
      <i class="card-row__icon">📞</i>
      <span>${user.phone}</span>
    </div>

    <div class="card-row">
      <i class="card-row__icon">🌐</i>
      <span><a href="https://${user.website}" target="_blank" rel="noreferrer">${user.website}</a></span>
    </div>

    <div class="card-row">
      <i class="card-row__icon">📍</i>
      <span>${user.address.street}, ${user.address.city}</span>
    </div>

    <div class="card-company">
      Works at <span>${user.company.name}</span>
      <br />
      <small>${user.company.catchPhrase}</small>
    </div>
  `;

  cardsGrid.appendChild(card);
}

/* ══════════════════════════════════════════════
   LOAD USERS — main orchestrator
   Called from HTML onclick="loadUsers()"
══════════════════════════════════════════════ */
async function loadUsers() {
  /* --- UI: loading state --- */
  showSpinner();
  disableBtn();

  try {
    /**
     * Simulating a slight delay with setTimeout + Promise so
     * the spinner is visible for at least 600ms.
     * This is a deliberate teaching pattern — in production
     * you'd skip the artificial delay.
     *
     * Concept: wrapping setTimeout in a Promise
     */
    const delay = new Promise(resolve => setTimeout(resolve, 600));

    /**
     * Promise.all: run the fetch AND the delay concurrently.
     * We get back both once BOTH are settled.
     * If either rejects, the catch block fires immediately.
     */
    const [users] = await Promise.all([fetchUsers(), delay]);

    /* --- Render --- */
    hideSpinner();

    if (!users.length) {
      showError('No users found in the API response.');
      return;
    }

    users.forEach((user, index) => renderCard(user, index));

    /* --- Update button state --- */
    fetchBtn.innerHTML = '✔ Loaded!';
    setTimeout(() => enableBtn(), 2000);

  } catch (err) {
    /**
     * .catch() equivalent: any await above that throws
     * lands here. We show a friendly error message.
     */
    console.error('[UserExplorer] Fetch failed:', err);

    const friendlyMsg =
      err.message.includes('Failed to fetch')
        ? 'Network error — please check your internet connection.'
        : `API error: ${err.message}`;

    showError(friendlyMsg);
    enableBtn();
  } finally {
    /**
     * .finally() equivalent: runs whether success or failure.
     * Good place for cleanup that always needs to happen.
     */
    hideSpinner();
  }
}

/* ══════════════════════════════════════════════
   CONCEPT DEMO: Promise chain equivalent
   (This runs silently as an educational example)
══════════════════════════════════════════════ */

/**
 * Old-school Promise chain — same logic as loadUsers()
 * but written with .then() / .catch() / .finally()
 *
 * fetch(API_URL)
 *   .then(response => {
 *     if (!response.ok) throw new Error(response.status);
 *     return response.json();
 *   })
 *   .then(users => {
 *     users.forEach(renderCard);
 *   })
 *   .catch(err => {
 *     showError(err.message);
 *   })
 *   .finally(() => {
 *     hideSpinner();
 *   });
 */

/* ══════════════════════════════════════════════
   BONUS: setTimeout / setInterval demo
   Logs a heartbeat every 5s to the console.
══════════════════════════════════════════════ */
let ticks = 0;
const heartbeat = setInterval(() => {
  ticks++;
  console.log(`[Heartbeat] App alive — tick #${ticks}`);
  if (ticks >= 6) clearInterval(heartbeat); // stops after 30s
}, 5000);

/* Auto-fetch on page load with a small delay */
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    loadUsers();
  }, 800);
});