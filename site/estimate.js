const options = [...document.querySelectorAll('.choice input')];
const bundle = document.querySelector('#bundle');
const email = document.querySelector('#email');
const support = document.querySelector('#support');
const websiteCare = document.querySelector('#care-site');
const both = document.querySelector('#both');
const combinedPrice = 50;
let supportAddedByEmail = false;
const bundleItems = ['website', 'profile', 'email', 'support'].map(id => document.getElementById(id));
const bundleSelected = () => bundleItems.every(field => field.checked);
const total = document.querySelector('#total');
const request = document.querySelector('#request');
const copy = document.querySelector('#copy');
const statusText = document.querySelector('#copy-status');
const address = 'Clayton@claytronic.cloud';
let message = '';

const projectPrompts = {
  website: 'What do you offer? Should visitors call, book, or request a quote?',
  'search-setup': 'Share your website if you have one. Which services and towns should customers find you for?',
  profile: 'New listing or an update? Share a link if you have one.',
  email: 'What address would you like? Do you own the domain?',
  support: 'What email or listing help do you need?',
  'care-site': 'What needs regular updates?',
  migration: 'Which provider do you use? What needs to move?',
  hourly: 'What needs fixing? Name the site, device, or app.'
};

function buildMessage(selected, rows, bundled) {
  const combined = support.checked && websiteCare.checked;
  const details = selected.filter(field => !(combined && field === websiteCare)).map(field => {
    if (combined && field === support) return 'Workspace support + Website care\n[What needs regular attention?]';
    const name = field === support && bundled
      ? 'Workspace support (included in bundle)'
      : field.closest('label').querySelector('strong').textContent;
    return name + '\n[' + projectPrompts[field.id] + ']';
  });
  if (!details.length) details.push('My project\n[What would you like to do? A sentence or two is plenty.]');

  const needsBusinessInfo = selected.some(field => ['website', 'profile', 'email', 'search-setup'].includes(field.id));
  const businessInfo = needsBusinessInfo
    ? [
        'My business',
        '[Your name and business name]',
        '[Business phone]',
        '[Current email]',
        '[Business address or service area]',
        '[Business license number, if applicable]',
        '[Which details should stay private?]'
      ].join('\n')
    : 'About me\n[Your name, business name, and city or service area]';
  const sections = [
    'Hi Clayton,',
    'Can we find a time to talk about my project?',
    '[Fill in what you can. Delete unused prompts. No passwords or payment details, please.]',
    businessInfo,
    ...details,
    'Timing\n[Ideal start date or deadline, if any]',
    'Getting in touch\n' + (needsBusinessInfo
      ? '[Phone or in person? Suggest a day and time.]'
      : '[Phone or in person? Suggest a day and time. Add your number for a call or text.]')
  ];
  if (selected.length) {
    const costs = rows.map(([label, cost]) => label + '  ' + cost);
    if (selected.some(field => field.id === 'hourly')) {
      costs.push('Minimum of one hour for changes or two for new projects.');
    }
    sections.push(['Planning estimate', ...costs].join('\n'),
      'Domain and provider fees are separate. Please send me a quote after we talk.');
  }
  return sections.join('\n\n');
}

function update() {
  const selected = options.filter(field => field.checked);
  const bundled = bundleSelected();
  bundle.textContent = bundled ? 'Remove bundle' : 'Choose bundle';
  const combined = support.checked && websiteCare.checked;
  both.textContent = combined ? 'Remove both' : 'Choose both';
  both.setAttribute('aria-pressed', String(combined));
  bundle.setAttribute('aria-pressed', String(bundled));
  const oneTime = selected.filter(field => !['hourly', 'support', 'care-site'].includes(field.id));
  const subtotal = oneTime.reduce((sum, field) => sum + Number(field.value), 0);
  const has = id => selected.some(field => field.id === id);
  const setupTotal = subtotal - (bundled ? 25 : 0);
  const rows = [];
  if (bundled) rows.push(['Bundle savings', '−$25']);
  if (subtotal) rows.push([has('migration') ? 'Starting total' : 'One-time total', '$' + setupTotal]);
  const plan = combined ? 'Both plans' : support.checked ? 'Workspace support' : 'Website care';
  const price = combined ? combinedPrice : support.checked ? support.value : websiteCare.checked ? websiteCare.value : 0;
  const monthly = price ? '$' + price + '/mo' : '';
  if (monthly) rows.push([plan, monthly]);
  if (has('hourly')) rows.push(['Time quoted separately', '$60/hr']);
  const totals = document.createDocumentFragment();
  if (!rows.length) {
    const intro = document.createElement('p');
    intro.textContent = 'Select services to see your costs here.';
    totals.append(intro);
  }
  for (const [label, cost] of rows) {
    const line = document.createElement('div');
    const amount = document.createElement('b');
    amount.textContent = cost;
    line.append(label + ' ', amount);
    totals.append(line);
  }
  // Announce a complete estimate once, after all the services have been applied.
  total.replaceChildren(totals);
  message = buildMessage(selected, rows, bundled);
  request.href = 'mailto:' + address + '?subject=Project%20conversation%20request&body=' + encodeURIComponent(message.replaceAll('\n', '\r\n'));
  const jump = document.querySelector('.jump');
  jump.hidden = !selected.length;
  copy.hidden = false;
  const setupPrice = subtotal ? '$' + setupTotal + (has('migration') ? '+' : '') : '';
  jump.textContent = ['View estimate', setupPrice, monthly].filter(Boolean).join(' · ') + ' ↓';
  statusText.textContent = '';
}
both.hidden = bundle.hidden = false;
both.addEventListener('click', () => {
  supportAddedByEmail = false;
  const choose = !(support.checked && websiteCare.checked);
  support.checked = websiteCare.checked = choose;
  update();
});
bundle.addEventListener('click', () => {
  supportAddedByEmail = false;
  const choose = !bundleSelected();
  bundleItems.forEach(field => { field.checked = choose; });
  update();
});
// Only a new email selection should default support on. Respect manual choices.
options.forEach(field => field.addEventListener('change', () => {
  if (field === email) {
    if (email.checked) {
      supportAddedByEmail = !support.checked;
      support.checked = true;
    } else if (supportAddedByEmail) {
      support.checked = false;
      supportAddedByEmail = false;
    }
  } else if (field === support) {
    supportAddedByEmail = false;
  }
  update();
}));
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message);
    statusText.textContent = 'Copied. Paste into an email to ' + address + ' and fill in the brackets.';
  } catch {
    statusText.textContent = 'Select and copy the draft below.\n\n' + message;
  }
});
window.addEventListener('pageshow', update);
update();
