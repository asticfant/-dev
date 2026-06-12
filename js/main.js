document.addEventListener('DOMContentLoaded', () => {
  initGlobalNav();
  initGlobalSearch();
  initAccount();
  initModalGlobals();
  initPageComponents();
});

function initPageComponents() {
  initModalTriggers();
  initPoll();
  initFilterTabs();
  initPagination();
  updateWatchlistUI();
}

const StateManager = {
  getWatchlist: () => JSON.parse(localStorage.getItem('cinema_watchlist')) || [],
  
  toggleMovie: (title) => {
    let list = StateManager.getWatchlist();
    if (list.includes(title)) {
      list = list.filter(item => item !== title); 
    } else {
      list.push(title); 
    }
    localStorage.setItem('cinema_watchlist', JSON.stringify(list));
    updateWatchlistUI();
  },
  
  isSaved: (title) => StateManager.getWatchlist().includes(title)
};

function updateWatchlistUI() {
  document.querySelectorAll('#app-content .card').forEach(card => {
    const titleEl = card.querySelector('.card__title');
    if (!titleEl) return;
    
    const titleText = titleEl.textContent.replace(' ★', ''); 
    if (StateManager.isSaved(titleText)) {
      titleEl.textContent = titleText + ' ★'; 
      titleEl.style.color = 'var(--primary)';
    } else {
      titleEl.textContent = titleText;
      titleEl.style.color = '';
    }
  });
}

function initGlobalSearch() {
  const overlay  = document.getElementById('search-overlay');
  const openBtns = document.querySelectorAll('[data-search-open]');
  const closeBtn = overlay?.querySelector('.search-overlay__close');
  const input    = overlay?.querySelector('.search-overlay__input');
  
  if (!overlay) return;

  function openSearch() {
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => input?.focus(), 50);
  }
  
  function closeSearch() {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  openBtns.forEach(btn => btn.addEventListener('click', openSearch));
  if (closeBtn) closeBtn.addEventListener('click', closeSearch);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeSearch(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSearch(); });

  if (input) {
    input.addEventListener('input', (e) => {
      const searchTerm = e.target.value.toLowerCase();
      const cards = document.querySelectorAll('#app-content .card');
      
      cards.forEach(card => {
        const title = card.querySelector('.card__title')?.textContent.toLowerCase() || '';
        const tag = card.querySelector('.card__tag')?.textContent.toLowerCase() || '';
        
        if (title.includes(searchTerm) || tag.includes(searchTerm)) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }
}

function initAccount() {
  const accountBtn = document.querySelector('.nav__icon[aria-label="Account"]');
  if (accountBtn) {
    accountBtn.addEventListener('click', () => {
      alert("Kullanıcı profili ve hesap ayarları yapım aşamasındadır.");
    });
  }
}

function initGlobalNav() {
  const hamburger = document.querySelector('.nav__hamburger');
  const mobileNav = document.querySelector('.nav__mobile');
  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('is-open');
    hamburger.setAttribute('aria-expanded', String(open));
  });
}

function initModalGlobals() {
  const bg = document.getElementById('modal-bg');
  if (!bg) return;
  
  const closeBtn = bg.querySelector('.modal__close');
  
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  bg.addEventListener('click', e => { if (e.target === bg) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  
  let watchBtn = bg.querySelector('.modal__watch-btn');
  if (!watchBtn) {
    watchBtn = document.createElement('button');
    watchBtn.className = 'btn btn--outline modal__watch-btn';
    watchBtn.style.marginLeft = '10px';
    bg.querySelector('.modal__foot').insertBefore(watchBtn, closeBtn);
  }
}

function closeModal() {
  const bg = document.getElementById('modal-bg');
  if (bg) {
    bg.classList.remove('is-open');
    document.body.style.overflow = '';
  }
}

function initModalTriggers() {
  const bg = document.getElementById('modal-bg');
  if (!bg) return;

  const imgEl     = bg.querySelector('.modal__img');
  const tagEl     = bg.querySelector('.modal__tag');
  const titleEl   = bg.querySelector('.modal__title');
  const excerptEl = bg.querySelector('.modal__excerpt');
  const metaEl    = bg.querySelector('.modal__meta');
  const readBtn   = bg.querySelector('.modal__read-btn');
  const watchBtn  = bg.querySelector('.modal__watch-btn');

  document.querySelectorAll('#app-content [data-modal]').forEach(trigger => {
    trigger.addEventListener('click', e => {
      e.preventDefault();
      
      const title = trigger.dataset.title || '';
      if (imgEl)     { imgEl.src = trigger.dataset.img || ''; imgEl.alt = title; }
      if (tagEl)     tagEl.textContent  = trigger.dataset.tag || '';
      if (titleEl)   titleEl.textContent = title;
      if (excerptEl) excerptEl.textContent = trigger.dataset.excerpt || '';
      if (metaEl)    metaEl.textContent  = trigger.dataset.meta || '';
      if (readBtn)   readBtn.href = trigger.dataset.href || '#';
      
      if (watchBtn) {
        const isSaved = StateManager.isSaved(title);
        watchBtn.textContent = isSaved ? 'Remove from Watchlist' : 'Add to Watchlist';
        watchBtn.onclick = () => {
          StateManager.toggleMovie(title);
          watchBtn.textContent = StateManager.isSaved(title) ? 'Remove from Watchlist' : 'Add to Watchlist';
        };
      }

      bg.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });
}

function initPoll() {
  document.querySelectorAll('#app-content .poll').forEach(poll => {
    const options = poll.querySelectorAll('.poll__option');
    const btn     = poll.querySelector('.poll__btn');

    options.forEach(opt => {
      opt.addEventListener('click', () => {
        options.forEach(o => o.classList.remove('is-selected'));
        opt.classList.add('is-selected');
      });
    });

    if (btn) {
      btn.addEventListener('click', () => {
        if (!poll.querySelector('.is-selected')) return;
        btn.textContent = 'Vote recorded!';
        btn.disabled = true;
        options.forEach(o => o.style.pointerEvents = 'none');
      });
    }
  });
}

function initFilterTabs() {
  document.querySelectorAll('#app-content .filter-tabs').forEach(tabBar => {
    const tabs  = tabBar.querySelectorAll('.filter-tab');
    const group = tabBar.dataset.group;

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('is-active'));
        tab.classList.add('is-active');

        if (group) {
          const filter = tab.dataset.filter || 'all';
          document.querySelectorAll(`[data-group="${group}"]`).forEach(item => {
            if (filter === 'all' || item.dataset.category === filter) {
              item.style.display = '';
            } else {
              item.style.display = 'none';
            }
          });
        }
      });
    });
  });
}

function initPagination() {
  document.querySelectorAll('#app-content .pagination__btn').forEach(btn => {
    btn.addEventListener('click', function() {
      this.closest('.pagination')
          ?.querySelectorAll('.pagination__btn')
          .forEach(b => b.classList.remove('is-active'));
      this.classList.add('is-active');
    });
  });
}

document.addEventListener('click', async (e) => {
  const link = e.target.closest('a.nav__link, a.nav__logo');
  if (!link) return;

  const href = link.getAttribute('href');
  
  if (href && !href.startsWith('http') && !href.startsWith('#')) {
    e.preventDefault(); 
    window.history.pushState({}, '', href);

    try {
      const response = await fetch(href);
      const htmlText = await response.text();

      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlText, 'text/html');

      const elementsToRemove = doc.body.querySelectorAll('nav.nav, footer.footer, #search-overlay, #modal-bg');
      elementsToRemove.forEach(el => el.remove());

      document.getElementById('app-content').innerHTML = doc.body.innerHTML;

      initPageComponents();

      const mobileNav = document.querySelector('.nav__mobile');
      const hamburger = document.querySelector('.nav__hamburger');
      if (mobileNav && mobileNav.classList.contains('is-open')) {
        mobileNav.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
      }

      document.querySelectorAll('.nav__link').forEach(l => l.classList.remove('is-active'));
      if(link.classList.contains('nav__link')) {
        link.classList.add('is-active');
      } else {
        const path = href.split('/').pop() || 'index.html';
        document.querySelectorAll('.nav__link').forEach(l => {
          if ((l.getAttribute('href') || '') === path) {
            l.classList.add('is-active');
          }
        });
      }

    } catch (error) {
      console.error("Fetch Error:", error);
    }
  }
});

window.addEventListener('popstate', () => window.location.reload());