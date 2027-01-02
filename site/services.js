// Local examples only. No form submission or address lookup.
(() => {
  const address = document.getElementById('address');
  if (address) {
    const name = document.getElementById('mail-name');
    const domain = document.getElementById('mail-domain');
    const ideas = document.querySelectorAll('.address-ideas .answer button');
    const preview = () => {
      const user = name.value.trim();
      const host = domain.value.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
      const validHost = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(host);
      const validName = /^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*$/i.test(user);
      address.textContent = validHost && validName ? user + '@' + host : 'Try a name like sam and a domain like example.com.';
      for (const idea of ideas) {
        idea.textContent = idea.value + '@' + (validHost ? host : 'example.com');
        idea.setAttribute('aria-pressed', String(idea.value === user));
      }
    };
    for (const idea of ideas) {
      idea.addEventListener('click', () => {
        name.value = idea.value;
        preview();
      });
    }
    for (const input of [name, domain]) input.addEventListener('input', preview);
    window.addEventListener('pageshow', preview);
  }

  const visits = document.getElementById('visit-choice');
  if (visits) {
    const answer = document.getElementById('area-answer');
    const mobile = answer.textContent;
    const checkLocation = () => {
      answer.textContent = visits.querySelector('input:checked').value === 'mobile' ? mobile :
        'If you welcome customers at a staffed location with permanent signage, we can show its address and the hours people can visit.';
    };
    visits.addEventListener('change', checkLocation);
    window.addEventListener('pageshow', checkLocation);
  }

  // Use the calculator’s actual totals, including discounts, for the optional 12-month view.
  const year = document.getElementById('year-cost');
  if (year) {
    const totals = document.getElementById('total');
    const dollars = value => '$' + value.toLocaleString('en-US');
    const yearly = () => {
      const amounts = [...totals.querySelectorAll('b')].map(b => b.textContent);
      const amount = suffix => Number(amounts.find(v => v.startsWith('$') && v.endsWith(suffix))?.match(/\d+/)?.[0] || 0);
      const monthly = amount('/mo');
      const setup = Number(amounts.find(v => /^\$\d+$/.test(v))?.slice(1) || 0);
      year.hidden = !monthly;
      if (!monthly) return;
      const total = dollars(setup + monthly * 12);
      const from = document.getElementById('migration').checked ? 'From ' : '';
      const excluded = document.getElementById('hourly').checked ? ' Hourly work is extra.' : '';
      const first = setup ? dollars(setup) + ' setup + ' : '';
      year.textContent = from + total + ' for the first year if you keep support for 12 months. ' +
        first + '12 × ' + dollars(monthly) + '. Cancel support anytime.' + excluded;
    };
    new MutationObserver(yearly).observe(totals, { childList: true });
    yearly();
  }
})();
