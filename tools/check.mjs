import fs from 'node:fs';
import path from 'node:path';

const root=path.resolve(import.meta.dirname,'..');
const docs=path.join(root,'docs');
const index=JSON.parse(fs.readFileSync(path.join(root,'content','slide-index.json'),'utf8'));
const expectedSlides=index.reduce((sum,item)=>sum+item.count,0);
const lectureDir=path.join(docs,'lecture');
const readingDir=path.join(docs,'reading');
const lectures=fs.readdirSync(lectureDir).filter(x=>x.endsWith('.html'));
const readings=fs.readdirSync(readingDir).filter(x=>x.endsWith('.html'));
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

for(const name of [...lectures.map(x=>`lecture/${x}`),...readings.map(x=>`reading/${x}`),'index.html']){
  const file=path.join(docs,name);
  const html=fs.readFileSync(file,'utf8');
  if(/@@MATH(?:BLOCK|INLINE)\d+@@/.test(html))errors.push(`Unrendered math token: ${name}`);
  if(/<del\b/i.test(html))errors.push(`Unexpected strikethrough: ${name}`);
  if(/\*\*[^*\n]+\*\*/.test(html))errors.push(`Unrendered bold Markdown: ${name}`);
  const prefix=path.dirname(file);
  for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const ref=match[1];
    if(/^(?:https?:|#|data:|mailto:)/.test(ref))continue;
    const local=decodeURIComponent(ref.split(/[?#]/)[0]);
    if(!fs.existsSync(path.resolve(prefix,local)))errors.push(`Broken local link: ${name} -> ${ref}`);
  }
}

for(const dir of ['docs','content','guide']){
  const walk=p=>{for(const item of fs.readdirSync(p,{withFileTypes:true})){
    const full=path.join(p,item.name);
    if(item.isDirectory())walk(full);
    else if(/\.(m4a|mp3|pptx?)$/i.test(item.name)||(/\.pdf$/i.test(item.name)&&path.relative(root,full)!=='docs\\study-guide.pdf'&&path.relative(root,full)!=='docs/study-guide.pdf'&&path.relative(root,full)!=='guide\\main.pdf'&&path.relative(root,full)!=='guide/main.pdf'))errors.push(`Source-like file in project: ${full}`);
  }};walk(path.join(root,dir));
}

if(!fs.existsSync(path.join(docs,'study-guide.pdf')))errors.push('Missing downloadable PDF');
const home=fs.readFileSync(path.join(docs,'index.html'),'utf8');
if(/읽는 방법|class="home-note"|class="hero-formula"|class="path-line"/.test(home))errors.push('Redundant homepage instructions or decorations remain');
if(lectures.length!==10)errors.push(`${lectures.length}/10 lecture pages`);
if(readings.length!==11)errors.push(`${readings.length}/11 reading pages`);
const ferguson=fs.readFileSync(path.join(readingDir,'ferguson.html'),'utf8');
if(!ferguson.includes('https://embed.ted.com/talks/niall_ferguson_the_6_killer_apps_of_prosperity'))errors.push('Ferguson video embed missing');
for(const name of readings){
  const readingGuide=fs.readFileSync(path.join(readingDir,name),'utf8');
  if(readingGuide.includes('reading-question-count')||/\d+개 (?:질문 )?펼쳐보기/.test(readingGuide))errors.push(`${name} reading guide shows question-count labels`);
}
if(!fs.readFileSync(path.join(lectureDir,'261007.html'),'utf8').includes('href="../reading/ferguson.html"'))errors.push('Ferguson lecture link missing');
if(slideSections!==688||images!==688||expectedSlides!==688)errors.push(`Slide coverage: ${slideSections} sections, ${images} images, ${expectedSlides} expected`);
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log(`Verified ${lectures.length} lectures, ${slideSections} slide explanations and images, ${readings.length} reading guides with ${readingQuestions} disclosure answers, navigation, links and PDF.`);
