(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Nav background once you scroll
  const nav = document.querySelector('.nav');
  if (nav && !nav.classList.contains('solid')) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Respect reduced motion: don't autoplay videos, show controls instead
  if (reduce) {
    document.querySelectorAll('video[autoplay]').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  }

    // Copy email button
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Copied ✓'; }
      catch { btn.textContent = btn.dataset.copy; }
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = label; btn.classList.remove('copied'); }, 1800);
    });
  });

  // Split hero name into letters for the slide-up reveal
  document.querySelectorAll('[data-split]').forEach((el) => {
    let i = 0;
    el.querySelectorAll('.line').forEach((line) => {
      const text = line.textContent;
      line.textContent = '';
      for (const c of text) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.style.setProperty('--i', i++);
        s.textContent = c === ' ' ? ' ' : c;
        line.appendChild(s);
      }
    });
  });

  // Reveal-on-scroll
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // Statement: words light up as you scroll through it
  const statement = document.querySelector('[data-words]');
  let words = [];
  if (statement && !reduce) {
    const html = statement.innerHTML;
    // wrap each word, keeping <em> tags intact
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const wrapText = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span');
            s.className = 'w';
            s.textContent = part;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else {
          wrapText(n);
        }
      });
    };
    wrapText(tmp);
    statement.innerHTML = tmp.innerHTML;
    words = [...statement.querySelectorAll('.w')];
  }

  // Timeline fill + lit dots
  const xp = document.querySelector('.xp');
  const fill = xp && xp.querySelector('.fill');
  const xpItems = xp ? [...xp.querySelectorAll(':scope > li')] : [];

  const onScrollFx = () => {
    const vh = window.innerHeight;
    if (words.length) {
      const r = statement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = p * words.length;
      words.forEach((w, i) => { w.style.opacity = Math.max(0.15, Math.min(1, lit - i + 1)); });
    }
    if (fill) {
      const r = xp.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      fill.style.setProperty('--p', reduce ? 1 : p);
      xpItems.forEach((li) => {
        li.classList.toggle('lit', reduce || li.getBoundingClientRect().top < vh * 0.6);
      });
    }
  };
  onScrollFx();
  window.addEventListener('scroll', () => requestAnimationFrame(onScrollFx), { passive: true });
  window.addEventListener('resize', onScrollFx);

  if (!finePointer || reduce) return;

  // Hero cursor glow
  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
      hero.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }

  // Project card spotlight + glowing border
  document.querySelectorAll('.pcard').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Portrait tilts slightly toward the cursor
  const pw = document.querySelector('.portrait-wrap .portrait');
  if (pw && hero) {
    hero.addEventListener('pointermove', (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      pw.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    hero.addEventListener('pointerleave', () => { pw.style.transform = ''; });
    pw.style.transition = 'transform 0.4s cubic-bezier(.2,.8,.2,1)';
  }
})();
