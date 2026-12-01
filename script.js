/* Global state for the date plan. */
const datePlan = { place: '', date: '', time: '' };
window.datePlan = datePlan;

const TRANSITION_DELAY_MS = 1800;
let transitionTimer = null;

/**
 * Fade to one of the five sections.
 * @param {string} pageId The id of the section to show, e.g. "page-place".
 * @returns {boolean} True when a matching page was found.
 */
function showPage(pageId) {
  const nextPage = document.getElementById(pageId);

  if (!nextPage || !nextPage.classList.contains('page')) {
    console.warn(`showPage: no page found with id "${pageId}"`);
    return false;
  }

  // Any navigation cancels a pending "Perfect!" auto-advance.
  if (transitionTimer !== null) {
    clearTimeout(transitionTimer);
    transitionTimer = null;
  }

  document.querySelectorAll('.page').forEach((page) => {
    const isActive = page === nextPage;
    page.classList.toggle('is-active', isActive);
    page.setAttribute('aria-hidden', String(!isActive));
  });

  if (pageId === 'page-transition') {
    transitionTimer = setTimeout(() => {
      transitionTimer = null;
      showPage('page-datetime');
    }, TRANSITION_DELAY_MS);
  }

  return true;
}

window.showPage = showPage;

const TWEMOJI_OPTIONS = {
  folder: 'svg',
  ext: '.svg',
  // Twemoji's default maxcdn image host is retired; use the CDN-hosted assets.
  base: 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/',
};

/**
 * Render emojis as consistent SVG images.
 * @param {Element} [root] Element to parse; defaults to the whole body.
 */
function renderEmojis(root = document.body) {
  if (typeof twemoji === 'undefined' || typeof twemoji.parse !== 'function') {
    return;
  }

  twemoji.parse(root, TWEMOJI_OPTIONS);
}

window.addEventListener('load', () => renderEmojis());

/* -------------------------------------------------------------------------- */
/* Page 1: the invitation and its very shy "No" button                        */
/* -------------------------------------------------------------------------- */

const yesButton = document.getElementById('yes-button');
const noButton = document.getElementById('no-button');

const NO_LABELS = [
  'Are you sure? 🙈',
  'Nice try! 😜',
  'Wrong button! 💕',
  'Too slow! 🏃💨',
  'Still no? 🥺',
  'Catch me first! 💨',
];

const SAFE_MARGIN = 24;
const DODGE_COOLDOWN_MS = 90;

let noLabelIndex = 0;
let lastDodgeAt = 0;
let noButtonHome = null;

/** Remember where the button belongs before it escapes into the body. */
function rememberNoButtonHome() {
  if (!noButtonHome) {
    noButtonHome = {
      parent: noButton.parentElement,
      nextSibling: noButton.nextSibling,
    };
  }
}

/** Inclusive pixel range that keeps the button fully on screen. */
function getViewportBounds(elementSize, viewportSize) {
  const freeSpace = viewportSize - elementSize;

  if (freeSpace <= SAFE_MARGIN * 2) {
    const centered = Math.max(0, freeSpace / 2);
    return { min: centered, max: centered };
  }

  return { min: SAFE_MARGIN, max: freeSpace - SAFE_MARGIN };
}

/** Pick a random on-screen position for the button, clear of the "Yes" button. */
function getRandomPosition(button) {
  const horizontal = getViewportBounds(button.offsetWidth, window.innerWidth);
  const vertical = getViewportBounds(button.offsetHeight, window.innerHeight);
  let position;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    position = {
      left: horizontal.min + Math.random() * (horizontal.max - horizontal.min),
      top: vertical.min + Math.random() * (vertical.max - vertical.min),
    };

    const yesRect = yesButton.getBoundingClientRect();
    const overlapsYes =
      position.left < yesRect.right + 12 &&
      position.left + button.offsetWidth > yesRect.left - 12 &&
      position.top < yesRect.bottom + 12 &&
      position.top + button.offsetHeight > yesRect.top - 12;

    if (!overlapsYes) {
      break;
    }
  }

  return position;
}

/** Keep the escaped button on screen after a rotate/resize. */
function keepNoButtonInView() {
  if (!noButton.classList.contains('is-evasive')) {
    return;
  }

  const currentLeft = parseFloat(noButton.style.left) || 0;
  const currentTop = parseFloat(noButton.style.top) || 0;
  const horizontal = getViewportBounds(noButton.offsetWidth, window.innerWidth);
  const vertical = getViewportBounds(noButton.offsetHeight, window.innerHeight);

  noButton.style.left = `${Math.min(Math.max(currentLeft, horizontal.min), horizontal.max)}px`;
  noButton.style.top = `${Math.min(Math.max(currentTop, vertical.min), vertical.max)}px`;
}

/** Dodge the cursor/finger, change the teasing label, and stay in viewport. */
function dodgeNoButton(event) {
  if (event && event.type === 'touchstart') {
    event.preventDefault();
  }

  const now = Date.now();
  if (now - lastDodgeAt < DODGE_COOLDOWN_MS) {
    return;
  }
  lastDodgeAt = now;

  rememberNoButtonHome();

  if (!noButton.classList.contains('is-evasive')) {
    const rect = noButton.getBoundingClientRect();

    // Escape the card so ancestor transforms/backdrop-filter cannot trap it.
    document.body.appendChild(noButton);
    noButton.classList.add('is-evasive');
    noButton.style.left = `${rect.left}px`;
    noButton.style.top = `${rect.top}px`;
    void noButton.offsetWidth; // commit the starting position before moving
  }

  noButton.textContent = NO_LABELS[noLabelIndex % NO_LABELS.length];
  noLabelIndex += 1;
  renderEmojis(noButton);

  const { left, top } = getRandomPosition(noButton);
  noButton.style.left = `${left}px`;
  noButton.style.top = `${top}px`;
}

/** Put the button back in the card, ready for another visit. */
function resetNoButton() {
  noButton.classList.remove('is-evasive');
  noButton.removeAttribute('style');
  noButton.textContent = 'No 😢';

  if (noButtonHome) {
    noButtonHome.parent.insertBefore(noButton, noButtonHome.nextSibling);
  }

  renderEmojis(noButton);
  noLabelIndex = 0;
  lastDodgeAt = 0;
}

noButton.addEventListener('mouseover', dodgeNoButton);
noButton.addEventListener('touchstart', dodgeNoButton, { passive: false });
noButton.addEventListener('click', (event) => {
  event.preventDefault();
  dodgeNoButton(event);
});

yesButton.addEventListener('click', () => {
  resetNoButton();
  showPage('page-place');
});

window.addEventListener('resize', keepNoButtonInView);

/* -------------------------------------------------------------------------- */
/* Page 2: choose a place, then enjoy the "Perfect!" moment                   */
/* -------------------------------------------------------------------------- */

const placeChoices = document.getElementById('place-choices');

placeChoices.addEventListener('click', (event) => {
  const choice = event.target.closest('.choice-card');

  if (!choice || !placeChoices.contains(choice)) {
    return;
  }

  datePlan.place = choice.dataset.place;
  renderEmojis(placeChoices);
  showPage('page-transition');
});

/* -------------------------------------------------------------------------- */
/* Page 3: choose the date and pickup time                                    */
/* -------------------------------------------------------------------------- */

const datetimeForm = document.getElementById('datetime-form');
const dateInput = document.getElementById('date-input');
const timeInput = document.getElementById('time-input');
const datetimeHint = document.getElementById('datetime-hint');

/** Today's date as a local YYYY-MM-DD string (no UTC offset surprises). */
function getTodayInputValue() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/** Turn "2026-12-05" into "Saturday, Dec 5, 2026". */
function formatDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Turn "19:00" into "7:00 PM". */
function formatTime(value) {
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date(2000, 0, 1, hours, minutes);

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function showDateTimeHint(message, field) {
  datetimeHint.textContent = message;
  datetimeHint.hidden = false;
  renderEmojis(datetimeHint);

  if (field) {
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }
}

function hideDateTimeHint() {
  datetimeHint.hidden = true;
  dateInput.removeAttribute('aria-invalid');
  timeInput.removeAttribute('aria-invalid');
}

dateInput.min = getTodayInputValue();

[dateInput, timeInput].forEach((input) => {
  input.addEventListener('input', () => {
    if (dateInput.value && timeInput.value) {
      hideDateTimeHint();
    } else {
      input.removeAttribute('aria-invalid');
    }
  });
});

datetimeForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const dateValue = dateInput.value;
  const timeValue = timeInput.value;

  if (!dateValue || !timeValue) {
    showDateTimeHint(
      'Please pick both a date and a time first. 💕',
      !dateValue ? dateInput : timeInput,
    );
    return;
  }

  if (dateValue < dateInput.min) {
    showDateTimeHint('Please pick today or a future date. 💕', dateInput);
    return;
  }

  hideDateTimeHint();
  datePlan.date = formatDate(dateValue);
  datePlan.time = formatTime(timeValue);
  updateDateTicket();
  showPage('page-final');
});

/* -------------------------------------------------------------------------- */
/* Page 4: the date ticket and copy-to-share action                           */
/* -------------------------------------------------------------------------- */

const dateTicket = document.getElementById('date-ticket');
const ticketPlace = document.getElementById('ticket-place');
const ticketDate = document.getElementById('ticket-date');
const ticketTime = document.getElementById('ticket-time');
const copyDetailsButton = document.getElementById('copy-details');

const COPY_DETAILS_LABEL = 'Copy Date Details 📋';
const CLIPBOARD_TIMEOUT_MS = 500;
let copyFeedbackTimer = null;

/** Fill the ticket from the saved plan and parse any emojis in the values. */
function updateDateTicket() {
  ticketPlace.textContent = datePlan.place;
  ticketDate.textContent = datePlan.date;
  ticketTime.textContent = datePlan.time;
  ticketPlace.setAttribute('aria-label', datePlan.place);
  renderEmojis(dateTicket);
}

function getDateDetailsText() {
  return [
    'Our date plan 💖',
    `Place: ${datePlan.place}`,
    `Date: ${datePlan.date}`,
    `Pickup time: ${datePlan.time}`,
  ].join('\n');
}

/** Fallback for browsers where the async Clipboard API is unavailable. */
function copyWithTextarea(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-1000px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);

  let copied = false;

  try {
    copied = document.execCommand('copy');
  } catch (error) {
    copied = false;
  }

  textarea.remove();
  return copied;
}

async function copyText(text) {
  if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
    return copyWithTextarea(text);
  }

  // Some embedded/preview contexts leave writeText pending forever; don't let
  // the feedback state hang with it. Fall back while the tap is still active.
  const clipboardResult = await Promise.race([
    navigator.clipboard.writeText(text).then(
      () => true,
      () => false,
    ),
    new Promise((resolve) => {
      setTimeout(() => resolve(null), CLIPBOARD_TIMEOUT_MS);
    }),
  ]);

  if (clipboardResult === true) {
    return true;
  }

  return copyWithTextarea(text);
}

copyDetailsButton.addEventListener('click', async () => {
  const copied = await copyText(getDateDetailsText());

  if (copyFeedbackTimer !== null) {
    clearTimeout(copyFeedbackTimer);
  }

  copyDetailsButton.textContent = copied ? 'Copied! 💖' : 'Copy failed 😢';
  renderEmojis(copyDetailsButton);

  copyFeedbackTimer = setTimeout(() => {
    copyFeedbackTimer = null;
    copyDetailsButton.textContent = COPY_DETAILS_LABEL;
    renderEmojis(copyDetailsButton);
  }, 2200);
});
