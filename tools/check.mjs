import fs from 'node:fs';
import path from 'node:path';
import {readExam} from './exam.mjs';

const root=path.resolve(import.meta.dirname,'..');
const docs=path.join(root,'docs');
const index=JSON.parse(fs.readFileSync(path.join(root,'content','slide-index.json'),'utf8'));
const expectedSlides=index.reduce((sum,item)=>sum+item.count,0);
const lectureDir=path.join(docs,'lecture');
const readingDir=path.join(docs,'reading');
const lectures=fs.readdirSync(lectureDir).filter(x=>x.endsWith('.html'));
const readings=fs.readdirSync(readingDir).filter(x=>x.endsWith('.html'));
const examTopics=readExam(root);
const assignments=examTopics.filter(({id})=>id.startsWith('assignment-'));
let errors=[];
let slideSections=0;
let images=0;

for(const entry of index){
  const html=fs.readFileSync(path.join(lectureDir,`${entry.date}.html`),'utf8');
  const sections=[...html.matchAll(/<section class="slide" id="s(\d{3})"/g)];
  if(sections.length!==entry.count)errors.push(`${entry.date}: ${sections.length}/${entry.count} sections`);
  const notes=fs.readFileSync(path.join(root,'content','lectures',`${entry.date}.md`),'utf8');
  const questions=[...notes.matchAll(/^:::question /gm)].length;
  const disclosures=[...html.matchAll(/<details class="question"><summary>/g)].length;
  if(disclosures!==questions)errors.push(`${entry.date}: ${disclosures}/${questions} disclosure answers`);
  slideSections+=sections.length;
  for(let number=1;number<=entry.count;number++){
    const file=path.join(docs,'assets','slides',entry.date,`${String(number).padStart(3,'0')}.webp`);
    if(!fs.existsSync(file))errors.push(`Missing slide image: ${file}`);
    else images++;
  }
}

let readingQuestions=0;
for(const name of readings){
  const id=path.basename(name,'.html');
  const source=fs.readFileSync(path.join(root,'content','readings',`${id}.md`),'utf8');
  const html=fs.readFileSync(path.join(readingDir,name),'utf8');
  const headings=[...source.matchAll(/^## /gm)].length;
  const questions=[...source.matchAll(/^:::question /gm)].length;
  const sections=[...html.matchAll(/<section class="reading-section" id="r(\d{2})"/g)];
  const details=[...html.matchAll(/<details class="question"><summary>/g)];
  const answers=[...html.matchAll(/<div class="question-answer">/g)];
  const nav=[...html.matchAll(/data-reading-link="r(\d{2})"/g)];
  if(sections.length!==headings)errors.push(`${id}: ${sections.length}/${headings} reading sections`);
  if(details.length!==questions||answers.length!==questions)errors.push(`${id}: ${details.length} disclosure cards, ${answers.length} answers, ${questions} source questions`);
  if(nav.length!==headings)errors.push(`${id}: ${nav.length}/${headings} reading navigation links`);
  sections.forEach((section,i)=>{if(section[1]!==String(i+1).padStart(2,'0')||nav[i]?.[1]!==section[1])errors.push(`${id}: reading navigation mismatch at ${i+1}`);});
  readingQuestions+=questions;
  const textReading=['mccloskey','david','goldin','greif','clark','yang'].includes(id);
  const originalTriggers=[...html.matchAll(/data-original-open/g)].length;
  const originalDialogs=[...html.matchAll(/id="original-text-dialog"/g)].length;
  if(originalTriggers!==(textReading?1:0)||originalDialogs!==(textReading?1:0))errors.push(`${id}: original-text panel ${originalTriggers} triggers, ${originalDialogs} dialogs`);
  if(textReading&&!html.includes(`data-reading-id="${id}"`))errors.push(`${id}: original-text panel id mismatch`);
}

for(const [id,expectedNumbers] of Object.entries({
  mccloskey:Array.from({length:28},(_,i)=>i+1),
  david:Array.from({length:6},(_,i)=>i+1),
  goldin:Array.from({length:18},(_,i)=>i+1),
  greif:Array.from({length:4},(_,i)=>i+1),
  clark:Array.from({length:16},(_,i)=>i+1),
  yang:[95,96,97,98,99,100,132,133,134],
})){
  const file=path.join(docs,'assets','original-text',`${id}.txt`);
  if(!fs.existsSync(file)){errors.push(`Missing original text: ${id}`);continue}
  const source=fs.readFileSync(file,'utf8');
  const markers=[...source.matchAll(/^\[\[PAGE (\d+)\]\]$/gm)];
  const pageNumbers=markers.map(match=>Number(match[1]));
  if(pageNumbers.length!==expectedNumbers.length||pageNumbers.some((number,i)=>number!==expectedNumbers[i]))errors.push(`${id}: original text page sequence mismatch (${pageNumbers.join(', ')})`);
  if(markers.some((marker,i)=>source.slice(marker.index+marker[0].length,markers[i+1]?.index??source.length).trim().length<100))errors.push(`${id}: an original text page is empty or too short`);
  if(source.length<expectedNumbers.length*250)errors.push(`${id}: original text appears too short`);
  if(/\[(?:왼쪽|오른쪽) 열\]|PDF 쪽수 기준 · OCR/.test(source))errors.push(`${id}: raw extraction markup remains`);
  const body=source.slice(markers[0]?.index??0);
  const shortLines=body.split('\n').filter(line=>line.length>12&&line.length<55&&!/^\[\[PAGE /.test(line));
  if(shortLines.length>expectedNumbers.length*12)errors.push(`${id}: excessive PDF line breaks remain (${shortLines.length})`);
}

const targets = new Map();
const assignmentPaths=assignments.map(({id})=>`assignment/${id}.html`);
for(const name of [...lectures.map(x=>`lecture/${x}`),...readings.map(x=>`reading/${x}`),...assignmentPaths,'index.html','exam.html']){
  const file=path.join(docs,name);
  const html=fs.readFileSync(file,'utf8');
  if(html.includes('study-guide.pdf')||html.includes('class="pdf-link"'))errors.push(`Obsolete PDF link: ${name}`);
  if(/@@MATH(?:BLOCK|INLINE)\d+@@/.test(html))errors.push(`Unrendered math token: ${name}`);
  if(/<del\b/i.test(html))errors.push(`Unexpected strikethrough: ${name}`);
  if(/\*\*[^*\n]+\*\*/.test(html))errors.push(`Unrendered bold Markdown: ${name}`);
  const prefix=path.dirname(file);
  for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const ref=match[1];
    if(/^(?:https?:|data:|mailto:)/.test(ref))continue;
    const local=decodeURIComponent(ref.split(/[?#]/)[0]);
    const destination=local?path.resolve(prefix,local):file;
    if(!fs.existsSync(destination))errors.push(`Broken local link: ${name} -> ${ref}`);
    else if((name==='exam.html'||name.startsWith('assignment/'))&&ref.includes('#')){
      if(!targets.has(destination)){
        const source=fs.readFileSync(destination,'utf8');
        targets.set(destination,new Set([...source.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1])));
      }
      if(!targets.get(destination).has(ref.split('#')[1]))errors.push('Broken review target: '+ref);
    }
  }
}

for(const dir of ['docs','content']){
  const walk=p=>{for(const item of fs.readdirSync(p,{withFileTypes:true})){
    const full=path.join(p,item.name);
    if(item.isDirectory())walk(full);
    else if(/\.(m4a|mp3|mp4|wav|pptx?|pdf)$/i.test(item.name)||/전체전사|_original\.txt$/i.test(item.name))errors.push(`Source-like file in project: ${full}`);
  }};walk(path.join(root,dir));
}

const home=fs.readFileSync(path.join(docs,'index.html'),'utf8');
if(/읽는 방법|class="home-note"|class="hero-formula"|class="path-line"/.test(home))errors.push('Redundant homepage instructions or decorations remain');
if(lectures.length!==index.length)errors.push(`${lectures.length}/${index.length} lecture pages`);
if(readings.length!==12)errors.push(`${readings.length}/12 reading pages`);
const ferguson=fs.readFileSync(path.join(readingDir,'ferguson.html'),'utf8');
if(!ferguson.includes('https://embed.ted.com/talks/niall_ferguson_the_6_killer_apps_of_prosperity'))errors.push('Ferguson video embed missing');
const industrialVideo=fs.readFileSync(path.join(readingDir,'industrial-revolution-video.html'),'utf8');
if(!industrialVideo.includes('https://clip-viewer.naver.com/oembed/?seedMediaId=44B0C2C3A9F3410EF27FCEDDE8B2DD1CF103'))errors.push('Industrial Revolution video embed missing');
for(const name of readings){
  const readingGuide=fs.readFileSync(path.join(readingDir,name),'utf8');
  if(readingGuide.includes('reading-question-count')||/\d+개 (?:질문 )?펼쳐보기/.test(readingGuide))errors.push(`${name} reading guide shows question-count labels`);
}
if(!fs.readFileSync(path.join(lectureDir,'261007.html'),'utf8').includes('href="../reading/ferguson.html"'))errors.push('Ferguson lecture link missing');
if(!fs.readFileSync(path.join(lectureDir,'261028.html'),'utf8').includes('href="../reading/industrial-revolution-video.html"'))errors.push('Industrial Revolution video lecture link missing');
if(slideSections!==expectedSlides||images!==expectedSlides)errors.push(`Slide coverage: ${slideSections} sections, ${images} images, ${expectedSlides} expected`);
const exam=fs.readFileSync(path.join(docs,'exam.html'),'utf8');
const examQuestions=examTopics.flatMap(topic=>topic.questions);
const searchIndex=fs.readFileSync(path.join(docs,'assets','search-index.js'),'utf8');
const assignedReadings=[
  ['mccloskey','david','goldin','greif'],
  ['population-basics','demographic-transition','mortality-transition','fertility-transition'],
  ['industrial-revolution-video'],
  ['clark'],
  ['yang'],
];
for(const [i,{id}] of assignments.entries()){
  const source=fs.readFileSync(path.join(root,'content','assignments',id+'.md'),'utf8');
  const html=fs.readFileSync(path.join(docs,assignmentPaths[i]),'utf8');
  if(exam.split('href="'+assignmentPaths[i]+'"').length!==3||!html.includes('href="../exam.html#'+id+'"'))errors.push(id+': missing exam navigation');
  const headings=[...source.matchAll(/^## /gm)];
  const sections=[...html.matchAll(/<section class="reading-section" id="(a\d+)"/g)];
  const nav=[...html.matchAll(/data-reading-link="(a\d+)"/g)];
  if(headings.length===0||sections.length!==headings.length||nav.length!==headings.length||sections.some(([,anchor],j)=>nav[j]?.[1]!==anchor||!searchIndex.includes('"url":"'+assignmentPaths[i]+'#'+anchor+'"')))errors.push(id+': assignment section navigation or search mismatch');
  const disclosures=[...html.matchAll(/<details class="question"><summary>/g)].length;
  const questions=[...source.matchAll(/^:::question /gm)].length;
  if(disclosures!==questions)errors.push(id+': assignment disclosure count mismatch');
  const equations=[...html.matchAll(/class="equation"/g)].length;
  const equationDelimiters=[...source.matchAll(/^\$\$\s*$/gm)].length;
  if(equations*2!==equationDelimiters)errors.push(id+': assignment displayed equation count mismatch');
  for(const reading of assignedReadings[i]){
    const readingGuide=fs.readFileSync(path.join(readingDir,reading+'.html'),'utf8');
    if(!html.includes('href="../reading/'+reading+'.html')||!readingGuide.includes('href="../'+assignmentPaths[i]+'"'))errors.push(id+': missing link to or from '+reading);
  }
}
const cards=[...exam.matchAll(/<article class="exam-question" id="([^"]+)" data-exam-question data-format="([^"]+)"(?: data-mock="([\d ]+)")?( data-prior-topic)?>/g)];
if(!home.includes('href="exam.html"'))errors.push('Exam entry missing from home');
if(cards.length!==examQuestions.length||cards.some(([,id,format,mock,prior],i)=>{
  const question=examQuestions[i];
  return !question||id!==question.id||format!==question.format||(mock??'')!==question.mockSets.join(' ')||Boolean(prior)!==question.priorTopic;
}))errors.push('Exam question cards do not match the question bank');
if([...exam.matchAll(/<details class="question"><summary>정답과 해설<\/summary>/g)].length!==cards.length)errors.push('Missing exam answer disclosure');
for(const set of new Set(examQuestions.flatMap(question=>question.mockSets))){
  const mock=cards.filter(card=>card[3]?.split(' ').includes(String(set)));
  if(mock.filter(card=>!card[1].startsWith('assignment-')).length!==20||[1,2,3,4,5].some(n=>mock.filter(card=>card[1].startsWith('assignment-'+n+'-')).length!==1))errors.push('Mock exam '+set+' must have 20 lecture questions and one per assignment');
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log(`Verified ${lectures.length} lectures, ${slideSections} slide explanations and images, ${readings.length} reading guides with ${readingQuestions} disclosure answers, ${assignments.length} assignment guides and ${cards.length} exam questions and their links.`);
