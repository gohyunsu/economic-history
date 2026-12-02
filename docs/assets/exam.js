const controls = document.querySelector('[data-exam-controls]');
const formats = controls.querySelector('[data-exam-format]');
const status = controls.querySelector('[data-exam-status]');
const mockGuide = controls.querySelector('[data-mock-guide]');
const buttons = [...controls.querySelectorAll('[data-exam-mode]')];
const sections = [...document.querySelectorAll('.exam-section')];
const links = new Map([...document.querySelectorAll('[data-reading-link]')].map(link => [link.dataset.readingLink, link]));
let mode = 'all';

function filterQuestions() {
  let visible = 0;
  for (const section of sections) {
    let sectionCount = 0;
    for (const question of section.querySelectorAll('[data-exam-question]')) {
      const selected = mode === 'mock'
        ? question.hasAttribute('data-mock')
        : !formats.value || question.dataset.format === formats.value;
      question.hidden = !selected;
      if (selected) sectionCount++;
    }
    section.hidden = sectionCount === 0;
    links.get(section.id).hidden = section.hidden;
    visible += sectionCount;
  }
  formats.disabled = mode === 'mock';
  mockGuide.hidden = mode !== 'mock';
  status.textContent = visible + '문제';
}

formats.addEventListener('change', filterQuestions);
for (const button of buttons) {
  button.addEventListener('click', () => {
    mode = button.dataset.examMode;
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    if (mode === 'mock') {
      for (const answer of document.querySelectorAll('.exam-question details[open]')) answer.open = false;
    }
    filterQuestions();
  });
}

const target = document.getElementById(location.hash.slice(1));
if (target?.matches('[data-exam-question]')) {
  requestAnimationFrame(() => target.scrollIntoView({block: 'start', behavior: 'instant'}));
}
controls.hidden = false;
filterQuestions();
