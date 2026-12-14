/* Renders every page from the JSON files in data/. Edit the data, not this file. */
{
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get = f => fetch('data/' + f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });
const todo = t => `<span class="todo">To add: ${esc(t)}</span>`;
const TYPES = [['all','All'],['paper','Papers'],['grant','Grants'],['student','Students'],['award','Awards'],['talk','Talks']];
const PUBTYPE = {journal:'Journal article',conference:'Conference paper',book:'Book',report:'Report',thesis:'Thesis',poster:'Poster'};

// Footer date: GitHub Pages reports when the page was last deployed.
const d = new Date(document.lastModified);
const lu = $('#updated');
if (lu && !isNaN(d)) lu.textContent = d.toLocaleDateString('en-US', {year:'numeric', month:'long', day:'numeric'});

function fail(el, e) { el.innerHTML = `<p class="err">Could not load ${esc(e.message)}. Open the site through a web server (for example GitHub Pages), not as a local file.</p>`; }

function boldMe(text, names) {
  const re = new RegExp(names.slice().sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  return esc(text).replace(re, m => `<strong>${m}</strong>`);
}

const pages = {
  async home(main) {
    const [p, news] = await Promise.all([get('profile.json'), get('news.json')]);
    const link = (label, url, text) => `<li><b>${label}</b>${url ? `<a href="${esc(url)}">${esc(text || url)}</a>` : todo(label + ' link')}</li>`;
    main.innerHTML = `
    <div class="hero">
      <div>
        <h1>${esc(p.honorific)} ${esc(p.name)}</h1>
        <p class="ttl">${esc(p.title)}<br>${esc(p.department)}<br>${esc(p.institution)}</p>
        <ul class="contact">
          ${link('Email', 'mailto:' + p.email, p.email)}
          <li><b>Phone</b>${esc(p.phone)}</li>
          <li><b>Office</b>${esc(p.address)}</li>
          ${link('Department', p.department_url, p.department_url.replace(/^https?:\/\//, ''))}
          ${link('GitHub', p.github)}
          ${link('CV (PDF)', p.cv_pdf, 'Download')}
        </ul>
      </div>
      <figure class="photo"><img src="${esc(p.photo)}" alt="${esc(p.photo_alt)}" width="799" height="533"></figure>
    </div>
    <div class="cols">
      <div>
        <h2>Research interests</h2>
        <dl class="ints">${p.interests.map(i => `<dt>${esc(i.area)}</dt><dd>${esc(i.text)}</dd>`).join('')}</dl>
        <h2>Bio</h2>
        <p>${esc(p.bio)}</p>
      </div>
      <section aria-labelledby="news-h">
        <h2 id="news-h">News</h2>
        <div class="chips" role="group" aria-label="Filter news by type">
          ${TYPES.map(([t, l]) => `<button type="button" data-f="${t}" aria-pressed="${t === 'all'}">${l}</button>`).join('')}
        </div>
        <ul class="nlist" aria-live="polite">
          ${news.map(n => `<li data-t="${esc(n.type)}"><time>${esc(n.date)}</time><span class="tag">${esc(TYPES.find(t => t[0] === n.type)?.[1].replace(/s$/, '') || n.type)}</span>
            <p>${esc(n.text)}${n.link ? ` <a href="${esc(n.link)}">Link</a>` : ''}</p></li>`).join('')}
          <li class="none" hidden>${todo('news items of this type')}</li>
        </ul>
      </section>
    </div>`;
    const list = $('.nlist', main);
    $('.chips', main).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const f = b.dataset.f;
      main.querySelectorAll('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b));
      let shown = 0;
      list.querySelectorAll('li[data-t]').forEach(li => { li.hidden = !(f === 'all' || li.dataset.t === f); if (!li.hidden) shown++; });
      $('.none', list).hidden = shown > 0;
    });
  },

  async projects(main) {
    const pr = await get('projects.json');
    const card = g => `<article class="card"><h3>${esc(g.title)}</h3><dl class="meta">
      <dt>Sponsor</dt><dd>${g.sponsor ? esc(g.sponsor) : todo('sponsor')}</dd>
      <dt>Years</dt><dd>${esc(g.years)}</dd>
      <dt>Team</dt><dd>${g.team ? esc(g.team) : 'J. McGough' + (g.role ? ` (${esc(g.role)})` : '')}</dd>
      ${g.team && g.role ? `<dt>Role</dt><dd>${esc(g.role)}</dd>` : ''}
      <dt>Outcomes</dt><dd>${g.outcomes ? esc(g.outcomes) : todo('outcomes')}</dd></dl></article>`;
    const cur = pr.filter(g => g.current), past = pr.filter(g => !g.current);
    main.innerHTML = `<h1>Projects</h1><p class="lede">Funded research, education and industry projects.</p>
      <h2>Current</h2><div class="cards">${cur.map(card).join('')}</div>
      <h2>Earlier projects</h2><div class="cards">${past.map(card).join('')}</div>`;
  },

  async publications(main) {
    const [pubs, p] = await Promise.all([get('publications.json'), get('profile.json')]);
    const years = [...new Set(pubs.map(x => x.year))].sort((a, b) => b - a);
    const item = x => {
      const links = [x.doi && `<a href="https://doi.org/${esc(x.doi)}">DOI</a>`, x.url && `<a href="${esc(x.url)}">Link</a>`,
        x.pdf && `<a href="${esc(x.pdf)}">PDF</a>`, x.code && `<a href="${esc(x.code)}">Code</a>`].filter(Boolean).join('');
      const hay = [x.authors, x.title, x.venue, x.details, x.year, PUBTYPE[x.type]].join(' ').toLowerCase();
      return `<li data-s="${esc(hay)}">${boldMe(x.authors, p.citation_names)}. <span class="t">${esc(x.title)}.</span>
        <i>${esc(x.venue)}</i>${x.details ? `, ${esc(x.details)}` : ''}, ${x.month ? esc(x.month) + ' ' : ''}${esc(x.year)}.<span class="ptype">${esc(PUBTYPE[x.type] || x.type)}</span>
        ${links ? `<div class="links">${links}</div>` : ''}</li>`;
    };
    main.innerHTML = `<h1>Publications</h1><p class="lede">Journal articles, conference papers, books, reports and posters, newest first.</p>
      <p>${todo('PDF and code links for each paper; DOIs for papers before 2025')}</p>
      <div class="srch"><label for="q">Search publications</label>
      <input id="q" type="search" placeholder="Title, author, venue or year" autocomplete="off"></div>
      <p class="cnt" id="cnt" aria-live="polite"></p>
      ${years.map(y => `<section class="yr"><h3>${y}</h3><ul class="plist">${pubs.filter(x => x.year === y).map(item).join('')}</ul></section>`).join('')}
      <p class="cnt" id="none" hidden>No publications match that search.</p>`;
    const q = $('#q', main), cnt = $('#cnt', main);
    const run = () => {
      const t = q.value.trim().toLowerCase(); let c = 0;
      main.querySelectorAll('.plist li').forEach(li => { li.hidden = !!t && !li.dataset.s.includes(t); if (!li.hidden) c++; });
      main.querySelectorAll('.yr').forEach(s => s.hidden = !s.querySelector('li:not([hidden])'));
      cnt.textContent = `${c} of ${pubs.length} publications`; $('#none', main).hidden = c > 0;
    };
    q.addEventListener('input', run); run();
  },

  async group(main) {
    const g = await get('people.json');
    main.innerHTML = `<h1>Research group</h1><p class="lede">Graduate students in computing, robotics and applied mathematics.</p>
      <h2>Current members</h2>
      ${g.current.length ? `<table class="stack"><thead><tr><th>Name</th><th>Program</th><th>Topic</th></tr></thead><tbody>
        ${g.current.map(m => `<tr><td>${esc(m.name)}</td><td>${esc(m.program)}</td><td>${esc(m.topic)}</td></tr>`).join('')}</tbody></table>`
        : `<p>${todo('current students: name, program and research topic')}</p>`}
      <h2>Alumni</h2>
      <p>${todo('degree and graduation year for each graduate; where blank, current position')}</p>
      <table class="stack"><thead><tr><th>Name</th><th>Degree</th><th>Now at</th></tr></thead><tbody>
        ${g.alumni.map(a => `<tr><td>${esc(a.name)}</td><td>${a.degree ? esc(a.degree + (a.year ? ' ' + a.year : '')) : '—'}</td><td>${a.now ? esc(a.now) : '—'}</td></tr>`).join('')}
      </tbody></table>
      <h2>Prospective students</h2>
      <div class="box"><p>${esc(g.prospective)}</p></div>`;
  },

  async teaching(main) {
    const t = await get('teaching.json');
    main.innerHTML = `<h1>Teaching</h1><p class="lede">Courses taught and curriculum developed.</p>
      <h2>Courses taught</h2>
      <div class="courses">${t.courses.map(c => `<section><h3>${esc(c.institution)}</h3><ul class="clist">
        ${c.list.map(([code, name]) => `<li><b>${esc(code)}</b><span>${esc(name)}</span></li>`).join('')}</ul></section>`).join('')}</div>
      <h2>Curriculum development</h2>
      <ul class="tl">${t.curriculum.map(c => `<li><span>${esc(c.years)}</span><div>${esc(c.text)}</div></li>`).join('')}</ul>`;
  },
};

const main = $('#main'), page = document.body.dataset.page;
if (pages[page]) pages[page](main).catch(e => fail(main, e));
}
