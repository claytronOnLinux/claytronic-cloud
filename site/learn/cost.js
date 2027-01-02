// Compare a one-time build, two annual domain prices and a monthly hosting cost.
(() => {
  const tool = document.querySelector('.cost-tool');
  const fields = tool.querySelector('.inputs');
  const inputs = [...fields.querySelectorAll('input')];
  const reset = tool.querySelector('button');
  const totals = tool.querySelector('.totals');
  const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const show = cents => dollars.format(cents / 100).replace(/\.00$/, '');
  function update() {
    const invalid = inputs.filter(field => !field.validity.valid);
    inputs.forEach(field => field.setAttribute('aria-invalid', String(invalid.includes(field))));
    if (invalid.length) {
      totals.textContent = 'Use an amount from $0 to $999,999 in each field, with up to two decimal places.';
      return;
    }
    const [build, first, renewal, hosting] = inputs.map(field => Math.round(field.valueAsNumber * 100));
    const yearOne = build + first + hosting * 12;
    const yearTwo = renewal + hosting * 12;
    const amounts = [yearOne, yearTwo, yearOne + yearTwo];
    totals.replaceChildren(...['Year one', 'Year two', 'Two years'].map((name, i) => {
      const line = document.createElement('p');
      const amount = document.createElement('strong');
      amount.textContent = show(amounts[i]);
      line.append(name + ' ', amount);
      return line;
    }));
  }
  reset.addEventListener('click', () => {
    inputs.forEach(field => { field.value = field.defaultValue; });
    update();
  });
  fields.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  fields.hidden = reset.hidden = false;
  update();
})();
