import fs from 'node:fs';
import path from 'node:path';

const formats = new Set(['정오형', '선다형', '단답형', '빈칸']);
const mockSelection = {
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
};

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
        const fields = entry.trim().match(/^### (정오형|선다형|단답형|빈칸)\n([\s\S]+?)\n:::answer\n([\s\S]+?)\n:::$/);
        if (!fields) throw new Error('Invalid question ' + id + '/' + (index + 1));
        const [, format, prompt, answer] = fields;
        if (!formats.has(format) || !/\]\((lecture|reading)\//.test(answer)) {
          throw new Error('Missing format or study link in ' + id + '/' + (index + 1));
        }
        return {id: id + '-' + (index + 1), format, prompt: prompt.trim(), answer: answer.trim(), mock: mockSelection[id]?.includes(index + 1)};
      });
      return {id, title, questions};
    });
  });
  const order = Object.keys(mockSelection);
  if (topics.length !== order.length || topics.some(topic => !order.includes(topic.id))) throw new Error('Unexpected exam topics');
  return order.map(id => topics.find(topic => topic.id === id));
}

export function renderExam(topics, htmlWithMath, esc) {
  for (const [id, indices] of Object.entries(mockSelection)) {
    const topic = topics.find(topic => topic.id === id);
    if (!topic || indices.some(index => index > topic.questions.length)) throw new Error('Incomplete mock topic ' + id);
  }
  const nav = topics.map(({id, title}) => '<a href="#' + id + '" data-reading-link="' + id + '">' + esc(title) + '</a>').join('');
  const sectionHtml = topics.map(({id, title, questions}) => {
    const cards = questions.map(question => {
      return '<article class="exam-question" id="' + question.id + '" data-exam-question data-format="' + question.format + '"' + (question.mock ? ' data-mock' : '') + '><p class="exam-format">' + question.format + '</p><div class="exam-prompt">' + htmlWithMath(question.prompt) + '</div><details class="question"><summary>정답과 해설</summary><div class="question-answer">' + htmlWithMath(question.answer) + '</div></details></article>';
    }).join('');
    return '<section class="reading-section exam-section" id="' + id + '"><div class="slide-heading"><h2>' + esc(title) + '</h2></div>' + cards + '</section>';
  }).join('');
  const options = [...formats].map(format => '<option>' + format + '</option>').join('');
  return '<div class="layout"><aside class="sidebar"><a class="sidebar-home" href="index.html">← 전체 목차</a><div class="sidebar-label sidebar-label-slides">문제 차례</div><nav class="slide-nav" aria-label="문제 차례">' + nav + '</nav></aside><main class="lecture-main"><section class="lecture-hero exam-hero"><h1>기말 예상 문제</h1><div class="lecture-intro"><p><time datetime="2026-12-09T10:30:00+09:00">12월 9일(수) 10:30~11:00</time> · 83동 305호</p><p>10월 28일~12월 2일 강의 40점 · 과제 1~5 각 5점 · 과제 5문제 모두 정답 시 5점 가산</p></div></section><div class="exam-controls" data-exam-controls hidden><div role="group" aria-label="연습 방식"><button type="button" data-exam-mode="all" aria-pressed="true">전체 문제</button><button type="button" data-exam-mode="mock" aria-pressed="false">30분 모의고사</button></div><label>문제 유형 <select data-exam-format><option value="">전체</option>' + options + '</select></label><p data-exam-status role="status"></p><p data-mock-guide hidden>모의 배점은 강의 20문제 각 2점, 과제 5문제 각 5점입니다. 과제 5문제를 모두 맞히면 5점을 더해 70점 만점입니다.</p></div><div class="reading-body explanation">' + sectionHtml + '</div><footer class="site-footer">경제사 · 2026-2</footer></main></div>';
}
