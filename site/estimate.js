const options = [...document.querySelectorAll('.choice input')];
const bundle = document.querySelector('#bundle');
const email = document.querySelector('#email');
const support = document.querySelector('#support');
let supportAddedByEmail = false;
const bundleItems = ['website', 'profile', 'email', 'support'].map(id => document.getElementById(id));
const bundleSelected = () => bundleItems.every(field => field.checked);
const total = document.querySelector('#total');
const request = document.querySelector('#request');
const copy = document.querySelector('#copy');
const statusText = document.querySelector('#copy-status');
const address = 'Clayton@claytronic.cloud';
let summary = '';

function update() {
  const selected = options.filter(field => field.checked);
  const bundled = bundleSelected();
  bundle.textContent = bundled ? 'Remove bundle' : 'Choose bundle';
  const oneTime = selected.filter(field => !['hourly', 'support'].includes(field.id));
  const subtotal = oneTime.reduce((sum, field) => sum + Number(field.value), 0);
  const has = id => selected.some(field => field.id === id);
  const setupTotal = subtotal - (bundled ? 25 : 0);
  const rows = [];
  if (bundled) rows.push(['Bundle savings', '−$25']);
  if (subtotal) rows.push([has('migration') ? 'Starting total' : 'One-time total', '$' + setupTotal]);
  const monthly = support.checked ? '$' + support.value + '/mo' : '';
  if (monthly) rows.push(['Workspace support', monthly]);
  if (has('hourly')) rows.push(['Time quoted separately', '$60/hr']);
  total.replaceChildren();
  if (!rows.length) {
    const intro = document.createElement('p');
    intro.textContent = 'Select services to see your costs here.';
    total.append(intro);
  }
  for (const [label, cost] of rows) {
    const line = document.createElement('div');
    const amount = document.createElement('b');
    amount.textContent = cost;
    line.append(label, amount);
    total.append(line);
  }
  const names = selected.map(field => field === support && bundled
    ? 'Workspace support (included in bundle)'
    : field.closest('label').querySelector('strong').textContent);
  summary = [...names, '', ...rows.map(row => row.join('  ')), '',
    'Planning estimate only. Clayton will confirm the details and send a quote after we talk. Domain and provider fees are separate.',
    ...(has('hourly') ? ['Minimum of one hour for changes or two for new projects.'] : [])].join('\n');
  const message = ['Hi Clayton,', '', 'Can we arrange a time to discuss my project?', '',
    selected.length ? summary : '', '', 'Business name and location', '', 'What I need help with', '', 'How I’d like to talk (by phone or in person)', '', 'Best time and way to reach me', ''].join('\r\n');
  request.href = 'mailto:' + address + '?subject=Project%20conversation%20request&body=' + encodeURIComponent(message);
  const jump = document.querySelector('.jump');
  jump.hidden = copy.hidden = !selected.length;
  const setupPrice = subtotal ? '$' + setupTotal + (has('migration') ? '+' : '') : '';
  jump.textContent = ['View estimate', setupPrice, monthly].filter(Boolean).join(' · ') + ' ↓';
  statusText.textContent = '';
}
bundle.hidden = false;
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
    await navigator.clipboard.writeText(summary);
    statusText.textContent = 'Copied. Paste this into an email to Clayton.';
  } catch {
    statusText.textContent = summary;
  }
});
window.addEventListener('pageshow', update);
update();
