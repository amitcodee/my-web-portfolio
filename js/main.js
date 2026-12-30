const EMAIL = 'akamitt.kumar@gmail.com';

const $ = (selector) => document.querySelector(selector);

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

// A row of buttons where one is selected
function chips(container, labels, selected, onPick) {
  labels.forEach((label) => {
    const button = el('button', 'chip', label);
    button.type = 'button';
    button.setAttribute('aria-pressed', label === selected);
    button.addEventListener('click', () => {
      container.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', b === button));
      onPick(label);
    });
    container.append(button);
  });
}

// Projects and filter
function showProjects(type) {
  const cards = PROJECTS.filter((p) => type === 'All' || p.type === type).map((p) => {
    const card = el(p.url ? 'a' : 'div', 'project');
    if (p.url) {
      card.href = p.url;
      card.target = '_blank';
      card.rel = 'noopener';
    }
    const pic = el('div', 'project-pic', p.image ? '' : p.stat || p.name.replace('The ', '').slice(0, 2));
    if (p.image) pic.style.backgroundImage = `url("${p.image}")`;
    const body = el('div', 'project-body');
    body.append(el('div', 'project-kind', p.type), el('div', 'project-name', p.name), el('div', 'project-text', p.text));
    card.append(pic, body);
    return card;
  });
  $('#project-list').replaceChildren(...cards);
}
chips($('#project-filters'), ['All', 'Web', 'App', 'Digital'], 'All', showProjects);
showProjects('All');

// Contact form
let topic = 'Website';
let start = 'This month';
chips($('#topic-chips'), ['Website', 'Online store', 'Web app', 'Digital marketing', 'Training', 'Other'], topic, (v) => { topic = v; });
chips($('#time-chips'), ['As soon as possible', 'This month', 'I am flexible'], start, (v) => { start = v; });

const form = $('#contact-form');
const sendButton = $('#send-button');
const formStatus = $('#form-error');

function showStatus(text, ok) {
  formStatus.textContent = text;
  formStatus.classList.toggle('ok', Boolean(ok));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = {
    name: $('#name').value.trim(),
    email: $('#email').value.trim(),
    phone: $('#phone').value.trim(),
    message: $('#message').value.trim(),
    website: $('#website').value,
    topic,
    start
  };
  if (!data.name || !data.message || !/^[^ @]+@[^ @]+\.[^ @]+$/.test(data.email)) {
    return showStatus('Please add your name, a correct email and a short message.');
  }
  sendButton.disabled = true;
  sendButton.textContent = 'Sending…';
  showStatus('');
  try {
    const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error);
    form.reset();
    showStatus('Thank you. Your message is sent and I will reply soon.', true);
  } catch (error) {
    showStatus(error.message && !/fetch/i.test(error.message) ? error.message : `The message could not be sent. Please email ${EMAIL}.`);
  }
  sendButton.disabled = false;
  sendButton.textContent = 'Submit';
});

// Mobile menu
const menu = $('.menu-button');
const links = $('#nav-links');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', links.classList.toggle('open')));
links.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    links.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }
});
