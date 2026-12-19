'use strict';
for (const panel of document.querySelectorAll('.picker')) {
  const templates = panel.querySelectorAll('template');
  function display() {
    const field = panel.querySelector('input:checked');
    const answer = panel.querySelector('.answer');
    if (field) answer.replaceChildren(templates[Number(field.value)].content.cloneNode(true));
    else answer.replaceChildren();
  }
  panel.hidden = false;
  panel.addEventListener('change', display);
  window.addEventListener('pageshow', display);
  display();
}
