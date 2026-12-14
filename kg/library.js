// Read-only search of the public MajorGraph material. Questions never leave this page.
function searchLibrary(major, expert, question, index) {
  const records = index[`${major.id}:${expert.name}`] || [];
  const q = question.toLowerCase().replaceAll(expert.name.toLowerCase(), '').trim();
  const card = {title: `专业星图 · ${expert.name}人物卡`};
  const works = (expert.works || []).map(w => w.name + (w.note ? `：${w.note}` : ''));
  if (/代表作|作品|著作|书单|读什么/.test(q)) {
    return {reply: [works.join('\n') || expert.work, expert.book && `延伸阅读：${expert.book}`].filter(Boolean).join('\n'), citations:[card]};
  }
  if (/名言|格言|语录/.test(q) && expert.quote) {
    return {reply: `思想摘记：${expert.quote}\n原始出处尚待核验。`, citations:[card]};
  }
  if (/是谁|为什么重要|为何重要|主要贡献|人物介绍|主要观点|核心主张/.test(q)) {
    return {reply: `${expert.role}。${expert.why}\n代表工作：${expert.work || expert.book}`, citations:[card]};
  }
  const terms = new Set(q.match(/[a-z0-9]{2,}/g) || []);
  const clean = q.replace(/(是什么|为什么|如何|怎么|哪些|有什么|介绍一下|请问|怎么看)/g,' ');
  for (const word of clean.match(/[\u3400-\u9fff]{2,}/g) || []) {
    terms.add(word);
    for (let i=1;i<word.length;i++) terms.add(word.slice(i-1,i+1));
  }
  if (/五要点|五原则|五点/.test(q)) terms.add('five points');
  const candidates = records.concat([
    {...card, text: expert.why},
    ...works.map(text=>({...card,text}))
  ]).map(row=>{
    const hay = `${row.title} ${row.text}`.toLowerCase();
    let score = [...terms].reduce((n,t)=>n+(hay.includes(t)?t.length:0),0);
    // Prefer an actual enumeration over a page describing where to find it.
    if (terms.has('five points') && hay.includes('five points') && row.text.split('、').length >= 5) score += 12;
    return {row,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  if (!candidates.length) {
    return {reply:`现有资料里没有找到直接相关的段落。可以试试“主要贡献是什么？”或“有哪些代表作？”`, citations:[]};
  }
  const result = candidates[0].row;
  return {reply:result.text, citations:[result]};
}
