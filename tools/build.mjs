import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import { marked } from 'marked';

const root = path.resolve(import.meta.dirname, '..');
const docs = path.join(root, 'docs');
const assetVersion = file => createHash('sha256').update(fs.readFileSync(path.join(docs,'assets',file))).digest('hex').slice(0,10);
const cssVersion = assetVersion('site.css');
const scriptVersion = assetVersion('site.js');
const title = '경제사';
const meta = [
  {id:'260902', title:'강의 개요와 학습 안내', short:'장기사·분류사·학습 경로', color:'blue', intro:'경제생활과 제도의 변화를 긴 시간에서 읽는 강의의 시각, 주차별 학습 경로, 참고 교재와 평가 방식을 정리한다.'},
  {id:'260909', title:'경제사학: 사실, 이론, 반사실', short:'방법론과 클리오메트릭스', color:'teal', intro:'역사 자료에 경제 이론을 적용하되 자료의 생성 과정과 제도적 맥락을 함께 읽는다. 발전단계론, 성장사학, 클리오메트릭스와 신제도경제사를 차례로 연결한다.'},
  {id:'260916', title:'인구: 생존, 이동, 성장', short:'맬서스·질병·이주', color:'amber', intro:'인구는 산출을 나누는 분모이면서 노동, 수요, 전염과 이주의 주체다. 출생·사망·이동의 회계식에서 시작해 장기 성장과 세계적 인구 이동을 분석한다.'},
  {id:'260923', title:'농업: 토지와 노동의 제도', short:'장원·흑사병·농업혁명', color:'blue', intro:'농업 생산력과 토지의 권리 구조를 함께 보면 장원, 흑사병, 농민 해방, 인클로저와 공업화가 한 인과 사슬로 연결된다.'},
  {id:'260930', title:'공업: 길드에서 공장 이전까지', short:'도시·선대제·매뉴팩처', color:'teal', intro:'생산이 도시 길드의 규칙에서 농촌 가내공업, 선대제, 매뉴팩처로 옮아간 과정을 노동 통제, 거래비용, 규모의 경제로 읽는다.'},
  {id:'261007', title:'상업: 지중해에서 대서양까지', short:'상업 부활·대항해·중상주의', color:'amber', intro:'고대의 해양 상업에서 중세의 도시·대시, 대항해와 은의 세계적 이동, 근세 국가의 통상 정책까지 상업망의 확대와 비용·권력의 변화를 함께 읽는다.'},
  {id:'261028', title:'산업혁명: 기술과 성장의 전환', short:'성장회계·면공업·석탄·철도', color:'blue', intro:'영국 산업혁명을 조직·기술·성장의 세 관점에서 해석하고, 면공업의 병목부터 석탄·철·철도, 세계 공업의 확산까지 연결한다.'},
  {id:'261104', title:'후발 공업화와 세계경제의 재편', short:'프랑스·독일·미국·국제무역', color:'teal', intro:'프랑스·독일·미국의 공업화 경로를 비교하고, 대기업의 형성부터 국제무역·자본 이동의 구조까지 연결한다.'},
  {id:'261118', title:'화폐·금융과 기업조직', short:'은행·주식회사·금본위제', color:'amber', intro:'교환의 매개인 화폐에서 은행과 기업조직, 국제 금본위제까지 자금과 지급을 조직하는 제도의 변화를 연결한다.'},
  {id:'261125', title:'제국주의에서 대공황까지', short:'식민지·전간기 금융·뉴딜', color:'blue', intro:'제국 팽창과 세계대전이 만든 국제 채무·통화 구조를 따라 대공황의 전파와 뉴딜의 대응을 살펴본다.'},
];
const readings = [
  {id:'mccloskey', date:'260909', title:'Does the Past Have Useful Economics?', author:'D. N. McCloskey · 1976', source:'https://ideas.repec.org/a/aea/jeclit/v14y1976i2p434-61.html'},
  {id:'david', date:'260909', title:'Clio and the Economics of QWERTY', author:'Paul A. David · 1985', source:'https://www.jstor.org/stable/1805621'},
  {id:'goldin', date:'260909', title:'Cliometrics and the Nobel', author:'Claudia Goldin · 1995', source:'https://www.aeaweb.org/articles?id=10.1257/jep.9.2.191'},
  {id:'greif', date:'260909', title:'Cliometrics after 40 years', author:'Avner Greif · 1997', source:'https://web.stanford.edu/~avner/Greif_Papers/1997%20Clio%20AER.pdf'},
  {id:'population-basics', date:'260916', title:'인구와 경제: 기본 개념 검토', author:'한국의 경제발전과 인구변동 · 1차시', source:'https://youtu.be/luHh0S9SlH4'},
  {id:'demographic-transition', date:'260916', title:'인구변천', author:'한국의 경제발전과 인구변동 · 2차시', source:'https://youtu.be/J4jeB1QHjOY'},
  {id:'mortality-transition', date:'260916', title:'사망률 변천', author:'한국의 경제발전과 인구변동 · 3차시', source:'https://youtu.be/953x7Le4PnY'},
  {id:'fertility-transition', date:'260916', title:'출생률 변천', author:'한국의 경제발전과 인구변동 · 4차시', source:'https://youtu.be/d1JINF3af34'},
  {id:'ferguson', date:'261007', title:'The 6 killer apps of prosperity', author:'Niall Ferguson · TEDGlobal 2011', source:'https://www.ted.com/talks/niall_ferguson_the_6_killer_apps_of_prosperity', format:'video', embed:'https://embed.ted.com/talks/niall_ferguson_the_6_killer_apps_of_prosperity'},
  {id:'clark', date:'261028', title:'A Farewell to Alms · Chapter 1', author:'Gregory Clark · 2007 · pp. 1–16', source:'https://faculty.econ.ucdavis.edu/faculty/gclark/Farewell%20to%20Alms/FTA-chapter1.pdf'},
  {id:'yang', date:'261104', title:'프랑스·독일의 공업화와 금융제도', author:'양동휴 · 『경제사 산책』 · pp. 95–100, 132–134', source:'https://m.yes24.com/goods/detail/2706947', originalLinkLabel:'자료 정보 보기', originalQualityNote:'정확한 인용은 인쇄본의 해당 쪽과 대조하세요.'},
];
const slideIndex = JSON.parse(fs.readFileSync(path.join(root,'content','slide-index.json'),'utf8'));
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function readLecture(m) {
  const info = slideIndex.find(x=>x.date===m.id);
  if (!info) throw new Error(`Missing index for ${m.id}`);
  const source = fs.readFileSync(path.join(root,'content','lectures',`${m.id}.md`),'utf8').replaceAll('\r\n','\n');
  const headings = [...source.matchAll(/^## 슬라이드 (\d{1,3})(?: · (.*))?$/gm)];
  if (headings.length !== info.count) throw new Error(`${m.id}: ${headings.length} notes for ${info.count} slides`);
  const slides = headings.map((h,i)=>({
    number:Number(h[1]),
    title:(h[2]||info.slides[i].title).trim(),
    markdown:source.slice(h.index+h[0].length,headings[i+1]?.index??source.length).trim(),
  }));
  slides.forEach((s,i)=>{
    if(s.number!==i+1) throw new Error(`${m.id}: expected slide ${i+1}, got ${s.number}`);
    if(s.markdown.length<90) throw new Error(`${m.id} slide ${s.number}: explanation too short`);
  });
  return {...m,count:info.count,slides};
}
const lectures=meta.map(readLecture);
const readingDocs=readings.map(r=>({...r,markdown:fs.readFileSync(path.join(root,'content','readings',`${r.id}.md`),'utf8')}));
function htmlWithMath(markdown) {
  const questions=[];
  const questionLines=markdown.replaceAll('\r\n','\n').split('\n');
  const plainLines=[];
  for(let i=0;i<questionLines.length;i++){
    const match=questionLines[i].match(/^:::question (.+)$/);
    if(!match){plainLines.push(questionLines[i]);continue;}
    const body=[];
    while(++i<questionLines.length&&questionLines[i].trim()!==':::')body.push(questionLines[i]);
    if(i>=questionLines.length)throw new Error(`Unclosed question: ${match[1]}`);
    questions.push({title:match[1],body:body.join('\n').trim()});
    plainLines.push('',`@@QUESTION${questions.length-1}@@`,'');
  }
  markdown=plainLines.join('\n');
  const tokens=[];
  let prepared=markdown.replace(/\$\$\s*([\s\S]*?)\s*\$\$/g,(_,tex)=>`\n\n@@MATHBLOCK${tokens.push({kind:'block',tex})-1}@@\n\n`);
  prepared=prepared.replace(/(?<!\\)\$((?:\\\$|[^$\n])+?)\$/g,(_,tex)=>`@@MATHINLINE${tokens.push({kind:'inline',tex})-1}@@`);
  // GFM treats paired single tildes as deletion; keep numeric ranges such as 15~64 literal.
  prepared=prepared.replace(/(\d)~(?=\d)/g,'$1&#126;');
  // Marked can leave **...** literal when a closing parenthesis, percent sign, or
  // math token precedes the delimiter and Korean text follows it immediately.
  const strong=[];
  prepared=prepared.replace(/\*\*([^*\n]+?)\*\*/g,(_,inner)=>`@@STRONG${strong.push(inner)-1}@@`);
  let html=marked.parse(prepared,{gfm:true,breaks:false});
  html=html.replace(/@@STRONG(\d+)@@/g,(_,n)=>`<strong>${marked.parseInline(strong[+n],{gfm:true})}</strong>`);
  html=html.replace(/<p>@@MATHBLOCK(\d+)@@<\/p>/g,(_,n)=>`<div class="equation">\\[${esc(tokens[+n].tex)}\\]</div>`);
  html=html.replace(/@@MATHINLINE(\d+)@@/g,(_,n)=>`<span class="math-inline">\\(${esc(tokens[+n].tex)}\\)</span>`);
  html=html.replace(/<p>@@QUESTION(\d+)@@<\/p>/g,(_,n)=>`<details class="question"><summary>${esc(questions[+n].title)}</summary><div class="question-answer">${htmlWithMath(questions[+n].body)}</div></details>`);
  if(/@@MATH(?:BLOCK|INLINE)\d+@@/.test(html)) throw new Error('Unreplaced math token');
  if(/@@QUESTION\d+@@/.test(html)) throw new Error('Unreplaced question token');
  if(/@@STRONG\d+@@/.test(html)) throw new Error('Unreplaced strong token');
  return html;
}
function texEscape(s) {return String(s).replace(/[\\{}%&#_^~]/g,c=>({'\\':'\\textbackslash{}','{':'\\{','}':'\\}','%':'\\%','&':'\\&','#':'\\#','_':'\\_','^':'\\^{}','~':'\\textasciitilde{}'}[c]));}
function texUrl(s) {return String(s).replaceAll('~','%7E').replace(/[%#&_$]/g,c=>({'%':'\\%','#':'\\#','&':'\\&','_':'\\_','$':'\\$'}[c]));}
function inlineTex(s) {
  let out=''; let i=0;
  while(i<s.length){
    if(s[i]==='$' && s[i-1]!=='\\') {const j=s.indexOf('$',i+1); if(j>i){out+=s.slice(i,j+1);i=j+1;continue;}}
    if(s.startsWith('**',i)){const j=s.indexOf('**',i+2);if(j>i){out+=`\\textbf{${inlineTex(s.slice(i+2,j))}}`;i=j+2;continue;}}
    if(s[i]==='*'){const j=s.indexOf('*',i+1);if(j>i+1){out+=`\\emph{${inlineTex(s.slice(i+1,j))}}`;i=j+1;continue;}}
    if(s[i]==='`'){const j=s.indexOf('`',i+1);if(j>i){out+=`\\texttt{${texEscape(s.slice(i+1,j))}}`;i=j+1;continue;}}
    if(s[i]==='['){const link=s.slice(i).match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);if(link){out+=`\\href{${texUrl(link[2])}}{${texEscape(link[1])}}`;i+=link[0].length;continue;}}
    let j=i+1;while(j<s.length&&!['$','*','`','['].includes(s[j]))j++;
    out+=texEscape(s.slice(i,j));i=j;
  }
  return out;
}
function markdownToTex(md,{reading=false}={}){
  const lines=md.replaceAll('\r\n','\n').split('\n');const out=[];
  for(let i=0;i<lines.length;i++){
    const line=lines[i].trim();if(!line){out.push('');continue;}
    if(line==='$$'){let block=[];i++;while(i<lines.length&&lines[i].trim()!=='$$')block.push(lines[i++]);if(i>=lines.length)throw new Error('Unclosed math');out.push('\\[',...block,'\\]');continue;}
    if(line.startsWith(':::question ')){out.push(`\\Needspace{9\\baselineskip}\\paragraph{${inlineTex(line.slice(12))}}`);continue;}
    if(line===':::')continue;
    if(line.startsWith('### ')){out.push(`\\paragraph{${inlineTex(line.slice(4))}}`);continue;}
    if(line.startsWith('## ')){out.push(`${reading?'\\subsubsection*':'\\subsubsection'}{${inlineTex(line.slice(3))}}`);continue;}
    if(line.startsWith('- ')){out.push(`\\noindent\\textbullet\ ${inlineTex(line.slice(2))}\\par`);continue;}
    if(line.startsWith('<details>')){const plain=line.replace(/<[^>]*>/g,' ');out.push(`${inlineTex(plain)}\\par`);continue;}
    if(line.startsWith('|')){out.push(inlineTex(line.replaceAll('|',' · '))+'\\par');continue;}
    out.push(inlineTex(line)+'\\par');
  }
  return out.join('\n');
}
function writeTex(){
  let out=String.raw`\documentclass[10pt,a4paper]{article}
\usepackage[a4paper,margin=22mm,headheight=14pt]{geometry}
\usepackage{kotex}
\setmainhanjafont{SimSun}
\usepackage{amsmath,amssymb}
\usepackage{needspace}
\usepackage{xcolor}
\usepackage[colorlinks=true,linkcolor=blue!55!black,urlcolor=blue!55!black]{hyperref}
\setlength{\parindent}{0pt}
\setlength{\parskip}{0.55em}
\setcounter{tocdepth}{2}
\begin{document}
\begin{titlepage}\centering\vspace*{3cm}
{\Large 경제사\par}\vspace{1.1cm}
{\Huge\bfseries 슬라이드별 학습 가이드\par}\vspace{1.1cm}
{\large 경제사 연구의 방법부터 세계경제의 재편까지\par}
\vfill {\large 2026년 2학기\par}\end{titlepage}
\tableofcontents\clearpage
`;
  for(const c of lectures){
    out+=`\n\\section{${texEscape(c.title)}}\n${inlineTex(c.intro)}\\par\n`;
    // Keep these slide headings with their opening explanations across PDF page breaks.
    for(const s of c.slides){
      const freshPage=(c.id==='260909'&&[11,53].includes(s.number))||(c.id==='260916'&&[19,20,24,25,53,97].includes(s.number))||(c.id==='260923'&&[27,32,46,51,52,53,56,74].includes(s.number))||(c.id==='260930'&&[20,28,31,35,40].includes(s.number))||(c.id==='261007'&&[66,67,74,75,76,81].includes(s.number));
      const finalFit=c.id==='261028'&&s.number===92?'\\enlargethispage{3\\baselineskip}\n':'';
      out+=`\n${freshPage?'\\clearpage\n':''}${finalFit}\\subsection{${texEscape(`슬라이드 ${String(s.number).padStart(2,'0')} · ${s.title}`)}}\n${markdownToTex(s.markdown)}\n`;
    }
    for(const r of readingDocs.filter(x=>x.date===c.id)){
      const title=`읽기 · ${texEscape(r.title)}`;
      out+=`\n\\clearpage\\phantomsection\n\\addcontentsline{toc}{subsection}{${title}}\n\\subsection*{${title}}\n${markdownToTex(r.markdown,{reading:true})}\n`;
    }
  }
  // Math mode's Latin font has no Hangul glyphs; wrap Korean labels in text mode.
  const hangulInMath=expr=>expr.replace(/\\text\{([^}]*[가-힣][^}]*)\}/g,(_,s)=>`\\mbox{${s}}`).replace(/[가-힣]+/g,(s,pos,whole)=>whole.slice(0,pos).endsWith('\\mbox{')?s:`\\mbox{${s}}`);
  out=out.replace(/\$([^$\n]+)\$/g,(_,expr)=>`$${hangulInMath(expr)}$`);
  out=out.replace(/\\\[([\s\S]*?)\\\]/g,(_,expr)=>`\\[${hangulInMath(expr)}\\]`);
  out+='\n\\end{document}\n';
  fs.mkdirSync(path.join(root,'guide'),{recursive:true});fs.writeFileSync(path.join(root,'guide','main.tex'),out);
}
const mathjax=`<script>window.MathJax={tex:{inlineMath:[['\\\\(','\\\\)']],displayMath:[['\\\\[','\\\\]']]},options:{skipHtmlTags:['script','noscript','style','textarea','pre','code']}};</script><script defer src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js"></script>`;
const navCards=current=>lectures.map(c=>`<a class="chapter-link ${current===c.id?'is-current':''}" href="../lecture/${c.id}.html"><span class="chapter-num">${c.id.slice(2)}</span><span><strong>${esc(c.title)}</strong><small>${esc(c.short)}</small></span><span class="chapter-count">${c.count}</span></a>`).join('');
function shell(pageTitle,body,prefix=''){
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="경제사 슬라이드별 학습 가이드"><title>${esc(pageTitle)} · 경제사</title><link rel="stylesheet" href="${prefix}assets/site.css?v=${cssVersion}">${mathjax}</head><body data-prefix="${prefix}"><div class="reading-progress" aria-hidden="true"></div><header class="site-header"><a class="brand" href="${prefix}index.html"><span class="brand-mark">∂</span><span class="brand-title">경제사 <b>가이드</b></span></a><span class="header-divider"></span><span class="header-subtitle">슬라이드별 학습 가이드</span><a class="pdf-link" href="${prefix}study-guide.pdf" download>PDF 가이드 ↓</a><button type="button" class="search-trigger" data-search-trigger aria-label="전체 검색 열기"><span>⌕</span> 검색 <kbd>/</kbd></button></header>${body}<dialog id="slide-dialog" class="slide-dialog"><button type="button" class="dialog-close" data-dialog-close aria-label="이미지 닫기">×</button><img alt="확대한 슬라이드"><p></p></dialog><dialog id="search-dialog" class="search-dialog"><div class="search-panel"><div class="search-input-row"><span>⌕</span><input type="search" id="search-input" placeholder="개념, 사례, 수식 검색" aria-label="전체 내용 검색"><button type="button" data-search-close aria-label="검색 닫기">×</button></div><div id="search-results" class="search-results"></div><p class="search-hint">슬라이드와 읽기 해설을 함께 검색합니다. Esc로 닫기</p></div></dialog><script src="${prefix}assets/search-index.js"></script><script src="${prefix}assets/site.js?v=${scriptVersion}"></script></body></html>`;
}
function sidebar(c){return `<aside class="sidebar"><a class="sidebar-home" href="../index.html">← 전체 목차</a><div class="sidebar-label">슬라이드 묶음</div><nav aria-label="슬라이드 묶음 목록" class="chapter-nav">${navCards(c.id)}</nav><div class="sidebar-label sidebar-label-slides">이 자료의 슬라이드</div><nav aria-label="슬라이드 목차" class="slide-nav">${c.slides.map(s=>`<a href="#s${String(s.number).padStart(3,'0')}" data-slide-link="${String(s.number).padStart(3,'0')}"><span>${String(s.number).padStart(2,'0')}</span>${esc(s.title)}</a>`).join('')}</nav></aside>`;}
function writeIndex(){
  const cards=lectures.map(c=>`<a class="overview-card card-${c.color}" href="lecture/${c.id}.html"><div class="overview-card-top"><span>${c.id.slice(2)}</span><span>${c.count}개 슬라이드</span></div><h3>${esc(c.title)}</h3><p>${esc(c.short)}</p><div class="card-arrow">학습하기 <span>↗</span></div></a>`).join('');
  const body=`<main class="home-main"><section class="home-hero"><div class="eyebrow">경제사 · 2026년 2학기</div><h1>사람과 제도를 따라<br><em>경제의 긴 시간을 읽다</em></h1><p>인구와 생산·교환의 변화에서 산업혁명과 세계경제의 재편까지 흐름을 잇는다.</p><div class="hero-actions"><a class="primary-button" href="lecture/260902.html">처음부터 읽기 <span>→</span></a><a class="pdf-link" href="study-guide.pdf" download>PDF 내려받기 ↓</a><span>${lectures.length}개 슬라이드 묶음 · ${lectures.reduce((sum,c)=>sum+c.count,0)}개 슬라이드</span></div></section><section class="learning-path"><div class="section-kicker">슬라이드 묶음</div><h2>사람·생산·교환에서 세계경제의 재편까지</h2><div class="overview-grid">${cards}</div></section><footer class="site-footer">경제사 · 2026-2</footer></main>`;
  fs.writeFileSync(path.join(docs,'index.html'),shell('전체 목차',body));
}
function extraDiagram(c,s){
  if(c.id==='261007'&&s.number===63)return '<a class="related-reading-link" href="../reading/ferguson.html"><span>영상 해설</span><strong>여섯 가지 앱의 사례와 쟁점 자세히 읽기 ↗</strong></a>';
  const diagram=c.id==='260916'&&s.number===9?'malthus-dynamics.svg':null;
  if(!diagram)return '';
  return `<figure class="concept-figure"><img src="../assets/diagrams/${diagram}" alt="기술 개선 뒤 인구 증가와 1인당 산출의 변화를 보이는 맬서스 모형"><figcaption>기술 충격은 먼저 소득을 높이고, 인구 반응은 장기 균형을 이동시킨다.</figcaption></figure>`;
}
function writeLecture(c,i){
  const slides=c.slides.map(s=>{
    const n=String(s.number).padStart(3,'0');const image=`../assets/slides/${c.id}/${n}.webp`;
    return `<section class="slide" id="s${n}" data-slide="${n}"><div class="slide-heading"><span class="slide-index">${c.id.slice(2)} / ${n}</span><h2>${esc(s.title)}</h2></div><div class="slide-grid"><figure class="slide-figure"><button type="button" class="slide-image-button" data-zoom-src="${image}" data-zoom-label="${c.title} · 슬라이드 ${s.number}" aria-label="슬라이드 ${s.number} 이미지 확대"><img src="${image}" alt="${c.title} 슬라이드 ${s.number}" width="1500" height="1061" loading="lazy" decoding="async"><span class="zoom-hint">확대해서 보기 ↗</span></button><figcaption>슬라이드 ${s.number}</figcaption></figure><div class="explanation">${htmlWithMath(s.markdown)}${extraDiagram(c,s)}</div></div></section>`;
  }).join('');
  const assigned=readingDocs.filter(r=>r.date===c.id);
  const assignment=assigned.length?`<section class="learning-path reading-assignment"><div class="section-kicker">이어 읽기</div><h2>관련 읽기 자료</h2><div class="overview-grid">${assigned.map(r=>`<a class="overview-card card-teal" href="../reading/${r.id}.html"><div class="overview-card-top"><span>${r.format==='video'?'VIDEO':'READING'}</span><span>상세 해설</span></div><h3>${esc(r.title)}</h3><p>${esc(r.author)}</p><div class="card-arrow">${r.format==='video'?'영상':'읽기'} 가이드 <span>↗</span></div></a>`).join('')}</div></section>`:'';
  const prev=lectures[i-1],next=lectures[i+1];
  const pager=`<nav class="chapter-pager" aria-label="이전·다음 자료">${prev?`<a href="${prev.id}.html"><small>이전 자료</small><strong>← ${esc(prev.title)}</strong></a>`:'<span></span>'}${next?`<a href="${next.id}.html"><small>다음 자료</small><strong>${esc(next.title)} →</strong></a>`:'<span></span>'}</nav>`;
  const main=`<div class="layout">${sidebar(c)}<main class="lecture-main"><section class="lecture-hero"><div class="eyebrow">${c.id.slice(2)} · ${c.count}개 슬라이드</div><h1>${esc(c.title)}</h1><div class="lecture-intro"><p>${esc(c.intro)}</p></div><div class="lecture-start"><a href="#s001">첫 슬라이드로 내려가기 ↓</a><span>${i+1} / ${lectures.length}</span></div></section>${slides}${assignment}${pager}<footer class="site-footer">경제사 · 2026-2</footer></main></div>`;
  fs.writeFileSync(path.join(docs,'lecture',`${c.id}.html`),shell(c.title,main,'../'));
}
function writeReading(r){
  const c=lectures.find(x=>x.id===r.date);
  const isTextReading=r.format!=='video'&&!/^https:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)\//.test(r.source);
  const contentType=r.format==='video'?'VIDEO':'READING';
  const originalButton=isTextReading?`<button type="button" class="original-text-trigger" data-original-open>원문 텍스트 창 열기 ↗</button>`:'';
  const originalDialog=isTextReading?`<dialog id="original-text-dialog" class="original-dialog" data-reading-id="${r.id}"><div class="original-panel"><header class="original-panel-header"><div><span class="slide-index">ORIGINAL TEXT</span><h2>${esc(r.title)}</h2></div><button type="button" class="dialog-close" data-original-close aria-label="원문 텍스트 창 닫기">×</button></header><p class="original-file-note">쪽별로 원문을 읽고, 텍스트를 선택하거나 본문에서 검색할 수 있습니다. <a href="${esc(r.source)}" target="_blank" rel="noopener">${esc(r.originalLinkLabel||'원문 자료 보기')} ↗</a></p><div class="original-status" data-original-status role="status">원문 텍스트를 불러오는 중입니다.</div><div class="original-controls"><button type="button" data-original-prev aria-label="이전 쪽">←</button><label>원문 쪽 <select data-original-page aria-label="원문 쪽 선택"></select></label><button type="button" data-original-next aria-label="다음 쪽">→</button><label class="original-search-label">본문 검색 <input type="search" data-original-search placeholder="원문에서 검색" aria-label="원문 본문 검색"></label></div><div class="original-matches" data-original-matches aria-live="polite"></div><div class="original-page-view" data-original-view tabindex="0"></div><p class="original-quality-note">${esc(r.originalQualityNote||'정확한 인용은 원문 PDF와 대조하세요.')}</p></div></dialog>`:'';
  const diagram=r.id==='demographic-transition'?'<figure class="concept-figure reading-diagram"><img src="../assets/diagrams/demographic-transition.svg" alt="사망률이 먼저 낮아지고 출생률이 뒤이어 낮아지는 인구변천 도식"><figcaption>곡선 사이의 간격이 자연증가율을 결정한다. 각 나라의 실제 전환 시기와 속도는 다르다.</figcaption></figure>':'';
  const video=r.embed?`<section class="reading-video" aria-label="강연 영상"><div class="reading-video-heading"><span class="slide-index">WATCH THE TALK</span><span>Niall Ferguson · TEDGlobal 2011</span></div><div class="reading-video-frame"><iframe src="${esc(r.embed)}" title="Niall Ferguson: The 6 killer apps of prosperity — TEDGlobal 2011" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p>영상을 재생하며 아래의 주제별 해설을 함께 읽을 수 있습니다.</p></section>`:'';
  const sections=r.markdown.trim().split(/(?=^## )/m);
  const headings=sections.map(section=>{
    const heading=section.match(/^## (.+)\r?\n/);
    if(!heading)throw new Error(`${r.id}: reading section needs a level-two heading`);
    return heading[1];
  });
  const readingHtml=sections.map((section,i)=>{
    const n=String(i+1).padStart(2,'0');
    const content=section.replace(/^## .+\r?\n/,'').trim();
    return `<section class="reading-section" id="r${n}"><div class="slide-heading"><span class="slide-index">${contentType} / ${n}</span><h2>${esc(headings[i])}</h2></div><div class="reading-section-body">${htmlWithMath(content)}</div></section>`;
  }).join('');
  const readingNav=headings.map((title,i)=>`<a href="#r${String(i+1).padStart(2,'0')}" data-reading-link="r${String(i+1).padStart(2,'0')}"><span>${String(i+1).padStart(2,'0')}</span>${esc(title)}</a>`).join('');
  const body=`<div class="layout"><aside class="sidebar"><a class="sidebar-home" href="../lecture/${c.id}.html">← ${esc(c.title)}</a><div class="sidebar-label">함께 읽는 자료</div><nav class="chapter-nav">${readingDocs.filter(x=>x.date===r.date).map(x=>`<a class="chapter-link ${x.id===r.id?'is-current':''}" href="${x.id}.html"><span class="chapter-num">↗</span><span><strong>${esc(x.title)}</strong><small>${esc(x.author)}</small></span></a>`).join('')}</nav><div class="sidebar-label sidebar-label-slides">이 ${r.format==='video'?'영상':'읽기'}의 차례</div><nav aria-label="읽기 자료 목차" class="slide-nav">${readingNav}</nav></aside><main class="lecture-main"><section class="lecture-hero"><div class="eyebrow">${contentType} · ${r.date.slice(2)} · ${headings.length}개 주제</div><h1>${esc(r.title)}</h1><div class="lecture-intro"><p>${esc(r.author)}</p></div><div class="lecture-start"><div class="reading-source-actions"><a href="${esc(r.source)}" target="_blank" rel="noopener">${r.embed?'영상 원본 보기':'원문 정보와 자료 보기'} ↗</a>${originalButton}</div><a href="#r01">첫 주제로 내려가기 ↓</a></div></section>${video}${diagram}<article class="reading-body explanation">${readingHtml}</article><nav class="chapter-pager"><a href="../lecture/${c.id}.html"><small>슬라이드로 돌아가기</small><strong>← ${esc(c.title)}</strong></a></nav><footer class="site-footer">경제사 · 2026-2</footer></main></div>${originalDialog}`;
  fs.writeFileSync(path.join(docs,'reading',`${r.id}.html`),shell(r.title,body,'../'));
}
fs.mkdirSync(path.join(docs,'lecture'),{recursive:true});fs.mkdirSync(path.join(docs,'reading'),{recursive:true});fs.mkdirSync(path.join(docs,'assets'),{recursive:true});
writeTex();writeIndex();lectures.forEach(writeLecture);readingDocs.forEach(writeReading);
const indexText=markdown=>markdown.replace(/^:::question /gm,'').replace(/^:::[ \t]*$/gm,'').replace(/<[^>]+>|\$\$?/g,' ').replace(/[*_`#|\\]/g,' ').replace(/\s+/g,' ');
const search=[...lectures.flatMap(c=>c.slides.map(s=>({url:`lecture/${c.id}.html#s${String(s.number).padStart(3,'0')}`,chapterTitle:c.title,slide:String(s.number),title:s.title,text:indexText(s.markdown)}))),...readingDocs.map(r=>({url:`reading/${r.id}.html`,chapterTitle:'읽기 자료',slide:'읽기',title:r.title,text:indexText(r.markdown)}))];
fs.writeFileSync(path.join(docs,'assets','search-index.js'),`window.GUIDE_SEARCH=${JSON.stringify(search)};\n`);
console.log(`Built ${lectures.length} lectures, ${search.length} searchable sections, and guide/main.tex`);
