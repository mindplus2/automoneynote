/* =========================================================
   오토머니노트 공식 홈페이지 스크립트
   - 24개 카테고리(4그룹 × 6) 렌더링 · 그룹 필터
   - GitHub Discussions 공개 API로 실시간 글·별점·반응 집계
   - 카테고리 상세 모달 + Giscus 댓글(찐 후기 · 별점 카테고리)
   - ⭐ 별점·후기 작성 → GitHub 새 글 링크 자동 생성
   ========================================================= */
(function () {
  'use strict';

  const REPO = {
    owner: 'mindplus2',
    name: 'automoneynote',
    repoId: 'R_kgDOWcUuEw',
    giscusCategory: '찐 후기 · 별점',
    giscusCategoryId: 'DIC_kwDOWcUuE84DOCYW',
    discussionsUrl: 'https://github.com/mindplus2/automoneynote/discussions',
    apiUrl: 'https://api.github.com/repos/mindplus2/automoneynote/discussions?per_page=100'
  };

  const GROUPS = [
    { id: 'ai', name: 'AI · 코드 · 툴', emoji: '🤖', color: '#FF6B42', macroSlug: 'ai-코드-툴',
      desc: 'AI 프롬프트·자동화 코드·파이썬·웹앱·무료 툴·디버깅' },
    { id: 'earn', name: '일 · 수익 · 콘텐츠', emoji: '💰', color: '#FFB830', macroSlug: '일-수익-콘텐츠',
      desc: '1인 개발·출시기·블로그·쇼츠·쇼핑몰·전자책·직장·이직' },
    { id: 'life', name: '생활 · 금융 · 정보', emoji: '🏠', color: '#12B886', macroSlug: '생활-금융-정보',
      desc: '절세·정부지원금·재테크·자동차·자취 살림·가성비 꿀템' },
    { id: 'hobby', name: '취미 · 일상 · 배움', emoji: '🎨', color: '#7C5CFF', macroSlug: '취미-일상-배움',
      desc: '독서·건강·여행·반려동물·자유 수다·앱 건의' }
  ];

  const CATEGORIES = [
    // 🤖 AI · 코드 · 툴
    { slug: 'ai-prompt', group: 'ai', emoji: '🧠', name: 'AI 프롬프트 공유', desc: '실제로 써보고 좋았던 프롬프트·시스템 문구·GPT/클로드 활용 팁' },
    { slug: 'automation-bot', group: 'ai', emoji: '🤖', name: '자동화 · 봇 코드', desc: 'GitHub Actions·크론·봇으로 반복 업무를 줄인 자동화 코드' },
    { slug: 'python-script', group: 'ai', emoji: '🐍', name: '파이썬 · 스크립트', desc: '파일 정리·이미지 처리·크롤링 등 바로 쓰는 스크립트' },
    { slug: 'web-app-dev', group: 'ai', emoji: '💻', name: '웹 · 앱 개발 팁', desc: 'HTML/CSS/JS, 안드로이드·무료 앱 출시, 배포·스토어 심사 팁' },
    { slug: 'nocode-tools', group: 'ai', emoji: '🧩', name: '노코드 · 무료 툴', desc: '무료로 쓰는 노코드 도구·생성형 AI 툴·자동화 서비스 비교' },
    { slug: 'debug-help', group: 'ai', emoji: '🛠️', name: '오류 해결 · 디버깅', desc: '에러 메시지·해결법·삽질 공유. 같은 오류로 고민 중인 분께' },

    // 💰 일 · 수익 · 콘텐츠
    { slug: 'indie-launch', group: 'earn', emoji: '🚀', name: '1인 개발 · 출시기', desc: '혼자 앱·서비스 만들고 스토어에 올리기까지의 실제 기록' },
    { slug: 'blog-seo', group: 'earn', emoji: '✍️', name: '블로그 · SEO', desc: '티스토리·네이버·블로거 운영, 키워드·검색 유입 노하우' },
    { slug: 'shorts-video', group: 'earn', emoji: '🎬', name: '쇼츠 · 영상 제작', desc: '쇼츠·틱톡 대본·편집·예약 발행, 실제 조회수 기록' },
    { slug: 'shop-commerce', group: 'earn', emoji: '🛒', name: '쇼핑몰 · 위탁 · 유통', desc: '스마트스토어·위탁판매·도매처·쿠팡 파트너스 운영 이야기' },
    { slug: 'ebook-writing', group: 'earn', emoji: '📚', name: '전자책 · 글쓰기', desc: 'KDP·크몽·전자책 출판·원고 제작기와 판매 팁' },
    { slug: 'work-career', group: 'earn', emoji: '💼', name: '직장 · 이직 · 프리랜서', desc: '이직·면접·프리랜서 계약·사업자·세금 실전 경험' },

    // 🏠 생활 · 금융 · 정보
    { slug: 'tax', group: 'life', emoji: '🧾', name: '절세 · 연말정산', desc: '연말정산·카드공제·월세 세액공제·종합소득세 정리' },
    { slug: 'benefits-policy', group: 'life', emoji: '🏛️', name: '정부지원금 · 청년정책', desc: '청년도약계좌·지원금·실업급여·정책자금 신청 후기' },
    { slug: 'finance-budget', group: 'life', emoji: '💰', name: '재테크 · 가계부', desc: '저축·투자·가계부·대출 상환 기록과 절약법' },
    { slug: 'car-mobility', group: 'life', emoji: '🚗', name: '자동차 · 이동', desc: '신차·리스·장기렌트 비교, 겨울철 차량 관리, 꿀옵션' },
    { slug: 'home-living', group: 'life', emoji: '🏠', name: '자취 · 살림 꿀팁', desc: '집안일·수리·청소·요리·생활 꿀팁 실전 공유' },
    { slug: 'value-items', group: 'life', emoji: '🎁', name: '가성비 · 꿀템', desc: '직접 써보고 괜찮았던 가성비 제품, 실패한 제품까지 솔직하게' },

    // 🎨 취미 · 일상 · 배움
    { slug: 'reading-study', group: 'hobby', emoji: '📖', name: '독서 · 공부법', desc: '책 후기·요약·기록법, 시험·자격증·공부 루틴' },
    { slug: 'health-fitness', group: 'hobby', emoji: '💪', name: '건강 · 운동', desc: '홈트·러닝·식단·수면·스트레스 관리 해본 것들' },
    { slug: 'travel-food', group: 'hobby', emoji: '✈️', name: '여행 · 맛집', desc: '가본 곳·먹어본 것 찐 후기, 국내외 여행 코스·팁' },
    { slug: 'pet-plant', group: 'hobby', emoji: '🐾', name: '반려동물 · 식물', desc: '강아지·고양이·식물 키우기, 추천 용품과 시행착오' },
    { slug: 'daily-talk', group: 'hobby', emoji: '☕', name: '자유 수다 · 일상', desc: '오늘 있었던 일, 궁금한 것, 가볍게 아무거나 나누는 곳' },
    { slug: 'app-feedback', group: 'hobby', emoji: '📱', name: '앱 건의 · 피드백', desc: '가림쏙 · 쿠폰쏙 사용 팁, 버그 신고, 새 기능 건의', macroSlug: '앱-건의-q-a' },
  ];
  CATEGORIES.find(c => c.slug === 'daily-talk').macroSlug = '자유-정보-공유';

  const STAR_TEMPLATE = '⭐ 별점: ★★★★☆\n후기: 한 줄로 솔직하게\n\n## 이런 점이 좋았어요\n- \n\n## 아쉬운 점\n- \n\n## 한 줄 요약\n- ';

  const state = {
    filter: 'all',
    discussions: [],   // normalized
    byCategory: {},    // slug -> {count, avg, thumbs, heart, rocket, posts:[]}
    loaded: false
  };

  /* ---------- 유틸 ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fallthrough */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function starStr(n) {
    const k = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
    return '★'.repeat(k) + '☆'.repeat(5 - k);
  }

  function parseRating(body) {
    if (!body) return null;
    const m = String(body).match(/별점\s*[:：]?\s*([★]+[☆]*)/);
    if (!m) return null;
    const k = (m[1].match(/★/g) || []).length;
    if (k >= 1 && k <= 5) return k;
    return null;
  }

  function groupOf(id) { return GROUPS.find(g => g.id === id); }
  function catOf(slug) { return CATEGORIES.find(c => c.slug === slug); }
  function macroSlugOf(cat) { return cat.macroSlug || groupOf(cat.group).macroSlug; }

  /* ---------- Discussions 불러오기 ---------- */
  function normalize(raw) {
    const reactions = raw.reactions || {};
    return {
      number: raw.number,
      title: raw.title,
      url: raw.html_url || raw.url || `${REPO.discussionsUrl}/${raw.number}`,
      body: raw.body || '',
      labels: (raw.labels || []).map(l => (typeof l === 'string' ? l : l.name)),
      category: raw.category ? (raw.category.slug || raw.category.name) : '',
      comments: raw.comments || 0,
      createdAt: raw.created_at || raw.createdAt || '',
      rating: parseRating(raw.body),
      reactions: {
        total: reactions.total_count || 0,
        plus: reactions['+1'] || reactions.THUMBS_UP || 0,
        heart: reactions.heart || reactions.HEART || 0,
        rocket: reactions.rocket || reactions.ROCKET || 0
      }
    };
  }

  async function fetchDiscussions() {
    try {
      const res = await fetch(REPO.apiUrl, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error('api ' + res.status);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('bad shape');
      return data.map(normalize);
    } catch (e) {
      // 폴백: 저장소에 미리 저장해 둔 스냅샷
      try {
        const res = await fetch('assets/data/fallback.json', { cache: 'no-store' });
        const data = await res.json();
        return (data.items || []).map(normalize);
      } catch (e2) {
        return [];
      }
    }
  }

  function computeStats() {
    const by = {};
    CATEGORIES.forEach(c => { by[c.slug] = { count: 0, ratingSum: 0, rated: 0, thumbs: 0, heart: 0, rocket: 0, posts: [] }; });
    let ratedAll = 0, ratingAll = 0, reactionsAll = 0;
    state.discussions.forEach(d => {
      reactionsAll += d.reactions.total;
      if (d.rating) { ratedAll += 1; ratingAll += d.rating; }
      d.labels.forEach(l => {
        const b = by[l];
        if (!b) return;
        b.count += 1;
        b.posts.push(d);
        b.thumbs += d.reactions.plus;
        b.heart += d.reactions.heart;
        b.rocket += d.reactions.rocket;
        if (d.rating) { b.rated += 1; b.ratingSum += d.rating; }
      });
    });
    Object.values(by).forEach(b => {
      b.avg = b.rated ? b.ratingSum / b.rated : null;
      b.posts.sort((a, b2) => new Date(b2.createdAt) - new Date(a.createdAt));
    });
    state.byCategory = by;
    state.totals = {
      posts: state.discussions.length,
      avg: ratedAll ? ratingAll / ratedAll : null,
      reactions: reactionsAll
    };
  }

  /* ---------- 렌더링: 필터 · 카드 ---------- */
  function renderFilters() {
    const row = $('#filterRow');
    if (!row) return;
    const items = [{ id: 'all', name: '전체', emoji: '✨', count: CATEGORIES.length }].concat(
      GROUPS.map(g => ({ id: g.id, name: g.name, emoji: g.emoji, count: CATEGORIES.filter(c => c.group === g.id).length }))
    );
    row.innerHTML = items.map(it => `
      <button class="filter-chip" type="button" role="tab" data-filter="${it.id}" aria-selected="${state.filter === it.id}">
        ${it.emoji} ${esc(it.name)} <span class="cnt">${it.count}</span>
      </button>`).join('');
    row.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.filter-chip');
      if (!btn) return;
      state.filter = btn.dataset.filter;
      $$('.filter-chip', row).forEach(b => b.setAttribute('aria-selected', String(b.dataset.filter === state.filter)));
      renderCards();
    });
  }

  function catStatsHtml(cat) {
    const st = state.byCategory[cat.slug];
    if (!st || !st.count) {
      return `<span class="cat-badge muted">아직 글 0 · 첫 후기 도전</span><span class="cat-open">열기 →</span>`;
    }
    const star = st.avg ? `<span class="cat-stars">${starStr(st.avg)}<small>${st.avg.toFixed(1)}</small></span>` : '';
    return `${star}
      <span class="cat-badge">글 ${st.count}</span>
      <span class="cat-badge muted">👍 ${st.thumbs}</span>
      <span class="cat-open">열기 →</span>`;
  }

  function renderCards() {
    const grid = $('#catGrid');
    if (!grid) return;
    const list = CATEGORIES.filter(c => state.filter === 'all' || c.group === state.filter);
    grid.innerHTML = list.map(cat => {
      const g = groupOf(cat.group);
      return `
        <button class="cat-card" type="button" data-slug="${cat.slug}" style="--group-color:${g.color}">
          <span class="cat-top">
            <span class="cat-emoji" aria-hidden="true">${cat.emoji}</span>
            <span class="cat-name">${esc(cat.name)}</span>
          </span>
          <p class="cat-desc">${esc(cat.desc)}</p>
          <span class="cat-meta">${catStatsHtml(cat)}</span>
        </button>`;
    }).join('');
  }

  function renderTotals() {
    const t = state.totals || {};
    const p = $('#statPosts'), r = $('#statRating'), re = $('#statReactions');
    if (p) p.textContent = (t.posts != null ? t.posts : '–') + '개';
    if (r) r.textContent = t.avg ? `★ ${t.avg.toFixed(1)}` : '–';
    if (re) re.textContent = (t.reactions != null ? t.reactions : '–') + '회';
  }

  /* ---------- Giscus ----------
     giscus client.js는 문서에서 첫 번째 `.giscus` 엘리먼트를 찾아 그 안에 iframe을 넣습니다.
     (여러 위젯을 동시에 쓸 때 서로 덮어쓰지 않도록, 지금 마운트하는 컨테이너 밖의
     `.giscus` 클래스는 잠시 떼어 둡니다.) */
  function detachOtherGiscus(container) {
    $$('.giscus').forEach(el => {
      if (!container.contains(el)) el.classList.remove('giscus');
    });
  }

  function mountGiscus(container, term) {
    if (!container) return;
    container.innerHTML = '';
    detachOtherGiscus(container);
    const attrs = {
      'data-repo': `${REPO.owner}/${REPO.name}`,
      'data-repo-id': REPO.repoId,
      'data-category': REPO.giscusCategory,
      'data-category-id': REPO.giscusCategoryId,
      'data-mapping': 'specific',
      'data-term': term,
      'data-strict': '0',
      'data-reactions-enabled': '1',
      'data-emit-metadata': '0',
      'data-input-position': 'top',
      'data-theme': 'preferred_color_scheme',
      'data-lang': 'ko',
      'data-loading': 'lazy'
    };
    const s = document.createElement('script');
    s.src = 'https://giscus.app/client.js';
    s.async = true;
    s.crossOrigin = 'anonymous';
    Object.keys(attrs).forEach(k => s.setAttribute(k, attrs[k]));
    container.appendChild(s);
  }

  /* ---------- 카테고리 상세 모달 ---------- */
  let currentCat = null;

  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.hidden = false;
    document.body.classList.add('modal-open');
  }
  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.hidden = true;
    if (!document.querySelector('.modal:not([hidden])')) document.body.classList.remove('modal-open');
    if (id === 'catModal') {
      const g = $('#catGiscus');
      if (g) g.innerHTML = '';
      currentCat = null;
    }
  }

  function openCategory(slug) {
    const cat = catOf(slug);
    if (!cat) return;
    currentCat = cat;
    const g = groupOf(cat.group);
    const st = state.byCategory[cat.slug] || { count: 0, posts: [], avg: null, thumbs: 0 };

    $('#catModalEmoji').textContent = cat.emoji;
    $('#catModalGroup').textContent = `${g.emoji} ${g.name}`;
    $('#catModalTitle').textContent = cat.name;
    $('#catModalDesc').textContent = cat.desc;

    const writeUrl = `${REPO.discussionsUrl}/new?category=${encodeURIComponent(macroSlugOf(cat))}`
      + `&title=${encodeURIComponent('[' + cat.name + '] ')}`
      + `&body=${encodeURIComponent(STAR_TEMPLATE)}`;
    $('#catWriteBtn').href = writeUrl;
    $('#catListBtn').href = `${REPO.discussionsUrl}?discussions_q=${encodeURIComponent('label:' + cat.slug)}`;

    $('#catModalStats').innerHTML = [
      `<span>글 ${st.count}개</span>`,
      `<span>${st.avg ? '평균 ★ ' + st.avg.toFixed(1) + ' / 5' : '아직 별점 없음'}</span>`,
      `<span>👍 도움 ${st.thumbs}</span>`,
      `<span>게시판 GitHub에 올리기</span>`
    ].join('');

    const ul = $('#catPosts');
    if (!st.posts.length) {
      ul.innerHTML = `<li class="post-empty">아직 이 카테고리에 글이 없어요. <strong>첫 찐 후기</strong>를 남겨 주세요! (↑ 글쓰기 버튼)</li>`;
    } else {
      ul.innerHTML = st.posts.map(d => {
        const r = d.reactions;
        const rate = d.rating ? ` · <span class="stars">${starStr(d.rating)}</span>` : '';
        return `<li class="post-item">
          <a class="post-title" href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a>
          <div class="post-meta">
            <span>💬 댓글 ${d.comments}</span>
            <span>👍 ${r.plus}</span><span>❤️ ${r.heart}</span><span>🚀 ${r.rocket}</span>${rate}
          </div>
        </li>`;
      }).join('');
    }

    openModal('catModal');
    // 같은 카테고리를 다시 열 때 Giscus가 중복 로드되지 않도록 초기화 후 마운트
    mountGiscus($('#catGiscus'), `${cat.emoji} ${cat.name} — 한줄 후기·댓글`);
  }

  /* ---------- 별점 · 후기 작성 모달 ---------- */
  let selectedStar = 4;

  function buildReviewUrl() {
    const sel = $('#reviewCategory');
    const cat = catOf(sel.value) || CATEGORIES[0];
    const titleInput = $('#reviewTitle').value.trim();
    const bodyInput = $('#reviewBody').value.trim();
    const stars = starStr(selectedStar);
    const title = `[${cat.name}] ${stars} ${titleInput || '한줄 후기'}`;
    const now = new Date();
    const ymd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const body = [
      `⭐ 별점: ${stars}`,
      `후기: ${titleInput || ''}`,
      bodyInput ? `\n${bodyInput}` : '',
      `\n---\n오토머니노트 홈페이지에서 작성 (${ymd})`
    ].join('\n').trim();
    const url = `${REPO.discussionsUrl}/new?category=${encodeURIComponent(macroSlugOf(cat))}`
      + `&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
    return { url, title, body };
  }

  function refreshReviewModal() {
    const { url, body } = buildReviewUrl();
    $('#reviewGithubBtn').href = url;
    $('#reviewPreview').textContent = body;
    $$('#starPicker button').forEach(b => b.classList.toggle('on', Number(b.dataset.star) <= selectedStar));
    $('#starValue').textContent = selectedStar + '점 ' + starStr(selectedStar);
  }

  function initReviewModal() {
    const sel = $('#reviewCategory');
    if (!sel) return;
    sel.innerHTML = GROUPS.map(g => {
      const opts = CATEGORIES.filter(c => c.group === g.id)
        .map(c => `<option value="${c.slug}">${c.emoji} ${esc(c.name)}</option>`).join('');
      return `<optgroup label="${g.emoji} ${esc(g.name)}">${opts}</optgroup>`;
    }).join('');
    // 앱 건의를 기본 선택지로 (가장 문의가 많은 곳)
    sel.value = 'app-feedback';

    $('#starPicker').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-star]');
      if (!b) return;
      selectedStar = Number(b.dataset.star);
      refreshReviewModal();
    });
    ['#reviewCategory', '#reviewTitle', '#reviewBody'].forEach(s => {
      const el = $(s);
      if (el) el.addEventListener('input', refreshReviewModal);
    });
    $('#reviewCopyBtn').addEventListener('click', async () => {
      const ok = await copyText(buildReviewUrl().body);
      toast(ok ? '후기 내용을 복사했어요. GitHub 새 글 본문에 붙여넣으세요!' : '복사에 실패했어요. 미리보기 내용을 직접 선택해 복사해 주세요.');
    });
    refreshReviewModal();
  }

  /* ---------- 이벤트 연결 ---------- */
  function bindEvents() {
    // 모바일 메뉴
    const navToggle = $('#navToggle');
    const nav = $('#mainNav');
    if (navToggle && nav) {
      navToggle.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(open));
      });
      nav.addEventListener('click', (ev) => {
        if (ev.target.closest('a')) {
          nav.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // 카테고리 카드 클릭 → 모달
    const grid = $('#catGrid');
    if (grid) {
      grid.addEventListener('click', (ev) => {
        const card = ev.target.closest('.cat-card');
        if (card) openCategory(card.dataset.slug);
      });
    }

    // 모달 닫기 (배경·X·ESC)
    document.addEventListener('click', (ev) => {
      const closer = ev.target.closest('[data-close]');
      if (closer) closeModal(closer.dataset.close);
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        $$('.modal:not([hidden])').forEach(m => closeModal(m.id));
      }
    });

    // 카테고리 모달의 템플릿 복사
    const catCopy = $('#catCopyTemplate');
    if (catCopy) {
      catCopy.addEventListener('click', async () => {
        const cat = currentCat;
        const prefix = cat ? `[${cat.name}] ` : '';
        const ok = await copyText(prefix + '\n' + STAR_TEMPLATE);
        toast(ok ? '별점 템플릿을 복사했어요!' : '복사에 실패했어요.');
      });
    }

    // 별점·후기 작성 모달 열기
    const openReview = $('#openReviewModal');
    if (openReview) {
      openReview.addEventListener('click', () => {
        if (currentCat) $('#reviewCategory').value = currentCat.slug;
        refreshReviewModal();
        openModal('reviewModal');
      });
    }
    // 가이드 모달
    const openGuide = $('#openGuideBtn');
    if (openGuide) {
      openGuide.addEventListener('click', () => {
        const tpl = $('#templateBox');
        if (tpl) tpl.textContent = STAR_TEMPLATE;
        openModal('guideModal');
      });
    }
    const guideCopy = $('#guideCopyBtn');
    if (guideCopy) {
      guideCopy.addEventListener('click', async () => {
        const ok = await copyText(STAR_TEMPLATE);
        toast(ok ? '템플릿을 복사했어요. 새 글에 붙여넣어 주세요!' : '복사에 실패했어요.');
      });
    }
  }

  /* ---------- 시작 ---------- */
  function renderStatic() {
    // 가이드 모달 안의 새 글 링크에 템플릿 채우기
    const gLink = $('#guideModal a.btn-outline');
    if (gLink) {
      gLink.href = `${REPO.discussionsUrl}/new?category=${encodeURIComponent('자유-정보-공유')}`
        + `&title=${encodeURIComponent('[자유 수다] ')}&body=${encodeURIComponent(STAR_TEMPLATE)}`;
    }
    renderFilters();
    renderCards();
  }

  async function init() {
    renderStatic();
    bindEvents();
    initReviewModal();

    // 방명록 Giscus
    mountGiscus($('#guestbookGiscus'), '⭐ 오토머니노트 찐 후기 · 한줄 방명록');

    state.discussions = await fetchDiscussions();
    state.loaded = true;
    computeStats();
    renderTotals();
    renderCards();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
