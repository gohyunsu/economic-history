import fs from 'node:fs';
import path from 'node:path';

const formats = new Set(['정오형', '선다형', '단답형', '빈칸']);
const mockSelections = [{
  'industry': [1, 3, 6, 13],
  'followers': [1, 4, 8, 15],
  'finance': [1, 4, 8, 13],
  'depression': [1, 5, 9, 16],
  'postwar': [1, 6, 12, 20],
  'assignment-1': [3],
  'assignment-2': [4],
  'assignment-3': [2],
  'assignment-4': [3],
  'assignment-5': [4],
}, {
  'industry': [23, 24, 25, 27],
  'followers': [22, 24, 25, 26],
  'finance': [19, 20, 21, 22],
  'depression': [22, 23, 24, 26],
  'postwar': [45, 46, 48, 49],
  'assignment-1': [8],
  'assignment-2': [7],
  'assignment-3': [3],
  'assignment-4': [7],
  'assignment-5': [7],
}];

export function readExam(root) {
  const directory = path.join(root, 'content', 'exam');
  const seen = new Set();
  const topics = fs.readdirSync(directory).filter(file => file.endsWith('.md')).sort().flatMap(file => {
    const source = fs.readFileSync(path.join(directory, file), 'utf8').replaceAll('\r\n', '\n').trim();
    return source.split(/(?=^## )/m).map(section => {
      const [heading, ...body] = section.trimEnd().split('\n');
      const titleMatch = heading.match(/^## ([a-z0-9-]+) \| (.+)$/);
      if (!titleMatch) throw new Error('Invalid exam topic in ' + file);
      const [, id, title] = titleMatch;
      if (seen.has(id)) throw new Error('Duplicate exam topic ' + id);
      seen.add(id);
      const questions = body.join('\n').trim().split(/(?=^### )/m).map((entry, index) => {
        const fields = entry.trim().match(/^### (정오형|선다형|단답형|빈칸)( \| 기출 주제)?\n([\s\S]+?)\n:::answer\n([\s\S]+?)\n:::$/);
        if (!fields) throw new Error('Invalid question ' + id + '/' + (index + 1));
        const [, format, priorTopic, prompt, answer] = fields;
        if (!formats.has(format) || !/\]\((lecture|reading)\//.test(answer)) {
          throw new Error('Missing format or study link in ' + id + '/' + (index + 1));
        }
        const mockSets = mockSelections.flatMap((selection, set) => selection[id]?.includes(index + 1) ? [set + 1] : []);
        return {id: id + '-' + (index + 1), format, priorTopic: Boolean(priorTopic), prompt: prompt.trim(), answer: answer.trim(), mockSets};
      });
      return {id, title, questions};
    });
  });
  const order = Object.keys(mockSelections[0]);
  if (topics.length !== order.length || topics.some(topic => !order.includes(topic.id))) throw new Error('Unexpected exam topics');
  const ordered = order.map(id => topics.find(topic => topic.id === id));
  for (const [set, selection] of mockSelections.entries()) {
    for (const {id, questions} of ordered) {
      const indices = selection[id];
      const count = id.startsWith('assignment-') ? 1 : 4;
      if (indices?.length !== count || new Set(indices).size !== count || indices.some(index => !questions[index - 1])) {
        throw new Error('Incomplete mock exam ' + (set + 1) + ': ' + id);
      }
    }
  }
  return ordered;
}

export function renderExam(topics, htmlWithMath, esc) {
  const nav = topics.map(({id, title}) => '<a href="#' + id + '" data-reading-link="' + id + '">' + esc(title) + '</a>').join('');
  const assignments = topics.filter(({id}) => id.startsWith('assignment-'));
  const guides = assignments.map(({id, title}) => '<a href="assignment/' + id + '.html">' + esc(title) + ' <span aria-hidden="true">→</span></a>').join('');
  const sectionHtml = topics.map(({id, title, questions}) => {
    const cards = questions.map(question => {
      const mock = question.mockSets.length ? ' data-mock="' + question.mockSets.join(' ') + '"' : '';
      const priorTopic = question.priorTopic ? '<span class="exam-source"> · 기출 주제 응용</span>' : '';
      return '<article class="exam-question" id="' + question.id + '" data-exam-question data-format="' + question.format + '"' + mock + (question.priorTopic ? ' data-prior-topic' : '') + '><p class="exam-format">' + question.format + priorTopic + '</p><div class="exam-prompt">' + htmlWithMath(question.prompt) + '</div><details class="question"><summary>정답과 해설</summary><div class="question-answer">' + htmlWithMath(question.answer) + '</div></details></article>';
    }).join('');
    const guide = id.startsWith('assignment-') ? '<a class="exam-guide-link" href="assignment/' + id + '.html">과제 해설 열기 <span aria-hidden="true">→</span></a>' : '';
    return '<section class="reading-section exam-section" id="' + id + '"><div class="slide-heading"><h2>' + esc(title) + '</h2>' + guide + '</div>' + cards + '</section>';
  }).join('');
  const options = [...formats].map(format => '<option>' + format + '</option>').join('');
  const sets = mockSelections.map((_, index) => '<option value="' + (index + 1) + '">' + (index + 1) + '회</option>').join('');
  return '<div class="layout"><aside class="sidebar"><a class="sidebar-home" href="index.html">← 전체 목차</a><div class="sidebar-label sidebar-label-slides">문제 차례</div><nav class="slide-nav" aria-label="문제 차례">' + nav + '</nav></aside><main class="lecture-main">' +
    '<section class="lecture-hero exam-hero"><h1>기말 예상 문제</h1><div class="lecture-intro">' +
    '<p><time datetime="2026-12-09T10:30:00+09:00">12월 9일(수) 10:30~11:00</time> · 83동 305호</p>' +
    '<p><strong>강의 40점</strong> · 10월 28일~12월 2일 강의의 이해와 응용</p>' +
    '<p><strong>과제 확인 30점</strong> · 과제 1~5 각 5점, 모두 정답이면 5점 가산</p>' +
    '<p>정오형·선다형·단답형·빈칸 채우기 등 · 서술형·논술형 미출제</p></div></section>' +
    '<section id="assignment-guides" class="exam-assignment-guides" aria-labelledby="assignment-guides-title">' +
    '<h2 id="assignment-guides-title">과제 해설</h2><nav aria-labelledby="assignment-guides-title">' + guides + '</nav></section>' +
    '<div class="exam-controls" data-exam-controls hidden><div class="exam-modes" role="group" aria-label="연습 방식">' +
    '<button type="button" data-exam-mode="all" aria-pressed="true">전체 문제</button>' +
    '<button type="button" data-exam-mode="prior" aria-pressed="false">기출 주제 응용</button>' +
    '<button type="button" data-exam-mode="mock" aria-pressed="false">30분 모의고사</button></div>' +
    '<label data-exam-format-control>문제 유형 <select data-exam-format><option value="">전체</option>' + options + '</select></label>' +
    '<label data-mock-set-control hidden>모의고사 회차 <select data-mock-set>' + sets + '</select></label>' +
    '<p data-exam-status role="status"></p>' +
    '<p class="exam-mode-guide" data-prior-guide hidden>이전 수강생이 회고한 출제 주제를 이번 학기의 범위와 유형에 맞춰 재구성한 연습 문제입니다.</p>' +
    '<p class="exam-mode-guide" data-mock-guide hidden>연습 배점은 강의 20문제 각 2점, 과제별 1문제 각 5점입니다. 과제 5문제를 모두 맞히면 5점을 더해 70점 만점입니다.</p></div>' +
    '<div class="reading-body explanation">' + sectionHtml + '</div><footer class="site-footer">경제사 · 2026-2</footer></main></div>';
}
