const controls = document.querySelector('[data-exam-controls]');
const formats = controls.querySelector('[data-exam-format]');
const formatControl = controls.querySelector('[data-exam-format-control]');
const setControl = controls.querySelector('[data-mock-set-control]');
const mockSet = setControl.querySelector('[data-mock-set]');
const status = controls.querySelector('[data-exam-status]');
const mockGuide = controls.querySelector('[data-mock-guide]');
const priorGuide = controls.querySelector('[data-prior-guide]');
const buttons = [...controls.querySelectorAll('[data-exam-mode]')];
const sections = [...document.querySelectorAll('.exam-section')];
const links = new Map([...document.querySelectorAll('[data-reading-link]')].map(link => [link.dataset.readingLink, link]));
let mode = 'all';

function filterQuestions() {
  const inMock = mode === 'mock';
  const inPrior = mode === 'prior';
  let visible = 0;
  for (const section of sections) {
    let sectionCount = 0;
    for (const question of section.querySelectorAll('[data-exam-question]')) {
      const inSet = question.dataset.mock?.split(' ').includes(mockSet.value);
      const matchesMode = inMock ? inSet : !inPrior || question.hasAttribute('data-prior-topic');
      const matchesFormat = inMock || !formats.value || question.dataset.format === formats.value;
      const shown = matchesMode && matchesFormat;
      question.hidden = !shown;
      if (shown) sectionCount++;
    }
    section.hidden = sectionCount === 0;
    links.get(section.id).hidden = section.hidden;
    visible += sectionCount;
  }
  formatControl.hidden = inMock;
  setControl.hidden = !inMock;
  mockGuide.hidden = !inMock;
  priorGuide.hidden = !inPrior;
  status.textContent = visible + '문제';
}

function startMock() {
  for (const answer of document.querySelectorAll('.exam-question details[open]')) answer.open = false;
  filterQuestions();
}

formats.addEventListener('change', filterQuestions);
mockSet.addEventListener('change', startMock);
for (const button of buttons) {
  button.addEventListener('click', () => {
    mode = button.dataset.examMode;
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    if (mode === 'mock') startMock();
    else filterQuestions();
  });
}

const target = document.getElementById(location.hash.slice(1));
if (target?.matches('[data-exam-question]')) {
  requestAnimationFrame(() => target.scrollIntoView({block: 'start', behavior: 'instant'}));
}
controls.hidden = false;
filterQuestions();
