// Keep keyboard shortcuts separate from the page content.
(() => {
  const main = document.querySelector('main');
  const tools = document.querySelector('.access-tools');
  function jump(target) {
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  // Never replace a signed payment fragment with a skip-link target.
  const skip = tools.querySelector('[data-skip]');
  if (skip) {
    skip.hidden = false;
    skip.addEventListener('click', () => jump(main));
  }

  // A plain heading and its answer also work without scripting and in Safari Reader.
  // Add the control separately so readers that strip buttons keep the question.
  const linkedAnswers = new Map();
  main.querySelectorAll('.disclosure').forEach((item, index) => {
    const heading = item.querySelector('.question');
    const answer = item.querySelector('.answer');
    const button = document.createElement('button');
    button.className = 'disclosure-toggle';
    button.type = 'button';
    const label = document.createElement('span');
    label.id = 'question-' + (index + 1);
    label.append(...heading.childNodes);
    answer.id = 'answer-' + (index + 1);
    button.setAttribute('aria-labelledby', label.id);
    button.setAttribute('aria-controls', answer.id);
    heading.append(label, button);
    heading.setAttribute('aria-labelledby', label.id);
    function expand(open) {
      item.classList.toggle('is-open', open);
      item.classList.toggle('is-closed', !open);
      button.setAttribute('aria-expanded', String(open));
    }
    button.addEventListener('click', () => expand(!item.classList.contains('is-open')));
    if (item.id) linkedAnswers.set(item.id, expand);
    expand(item.hasAttribute('data-open'));
  });

  // A shared question can load before the browser applies :target.
  if (linkedAnswers.size) {
    const openLinkedAnswer = () => linkedAnswers.get(location.hash.slice(1))?.(true);
    openLinkedAnswer();
    window.addEventListener('hashchange', openLinkedAnswer);
  }

  // Derive the page outline from actual headings so it stays in reading order.
  const headings = main.querySelectorAll('h2, #pricing h3:not(.question)');
  if (!skip && headings.length > 1) {
    const outline = document.createElement('details');
    const title = document.createElement('summary');
    title.textContent = 'On this page';
    const list = document.createElement('ul');
    for (const heading of headings) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = heading.textContent.trim();
      button.addEventListener('click', () => {
        outline.open = false;
        heading.tabIndex = -1;
        jump(heading);
      });
      item.append(button);
      list.append(item);
    }
    outline.append(title, list);
    tools.append(outline);
    tools.addEventListener('keydown', event => {
      if (event.key === 'Escape' && outline.open) {
        outline.open = false;
        title.focus();
      }
    });
    tools.addEventListener('focusout', event => {
      if (!tools.contains(event.relatedTarget)) outline.open = false;
    });
  }
})();
