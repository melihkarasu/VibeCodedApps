(() => {
  const cards = new Map(Array.from(document.querySelectorAll('article[data-app-id]'), card => [card.dataset.appId, card]));
  const STAR_OUTLINE_SVG = document.querySelector('[data-favorite] span')?.innerHTML || '';
  let developerRecommendationsCache = JSON.parse(document.getElementById('devrec-cards-grid').dataset.recommended);

  function copyCard(id, favorite) {
    const card = cards.get(id).cloneNode(true);
    card.removeAttribute('style');
    card.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
    const button = card.querySelector('[data-favorite]');
    button.classList.toggle('is-favorited', favorite);
    button.querySelector('span').innerHTML = favorite ? STAR_SOLID_SVG : STAR_OUTLINE_SVG;
    return card;
  }

  const STAR_SOLID_SVG = '<svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  let activeCategoryFilter = 'all';

  function getVitrinUser() {
    try {
      const raw = localStorage.getItem('vibe_user');
      return raw ? JSON.parse(raw) : null;
    } catch(e) {
      return null;
    }
  }

  // Canlı Omni-Search & Kategori Filtreleme
  window.filterByCategory = function(catId) {
    activeCategoryFilter = catId || 'all';
    document.querySelectorAll('.vibe-cat-pill').forEach(function(btn) {
      btn.classList.toggle('is-active', btn.id === 'cat-pill-' + activeCategoryFilter);
    });
    filterVitrinApps();
  };

  window.clearVitrinSearch = function() {
    var inp = document.getElementById('vitrin-search-input');
    if (inp) inp.value = '';
    filterByCategory('all');
  };

  window.filterVitrinApps = function() {
    var inp = document.getElementById('vitrin-search-input');
    var clearBtn = document.getElementById('vitrin-search-clear');
    var noRes = document.getElementById('vitrin-no-results');
    var q = (inp ? inp.value : '').trim().toLowerCase();
    if (clearBtn) clearBtn.classList.toggle('hidden', !q);

    document.getElementById('accordions-container').classList.toggle('vitrin-filtered', Boolean(q) || activeCategoryFilter !== 'all');
    var visibleCats = 0;
    document.querySelectorAll('[id^="cat-section-"]').forEach(function(sec) {
      var cId = sec.getAttribute('data-cat-id');
      var catMatches = (activeCategoryFilter === 'all' || activeCategoryFilter === cId);
      if (!catMatches) {
        sec.style.display = 'none';
        return;
      }
      var cards = sec.querySelectorAll('.vibe-app-card');
      var visibleInCat = 0;
      cards.forEach(function(card) {
        var hay = (card.getAttribute('data-search') || '').toLowerCase();
        var match = !q || hay.indexOf(q) !== -1;
        card.style.display = match ? 'flex' : 'none';
        if (match) visibleInCat++;
      });
      if (visibleInCat > 0) {
        sec.style.display = 'block';
        visibleCats++;
        if (q || activeCategoryFilter !== 'all') {
          var body = document.getElementById('acc-body-' + cId);
          var chev = document.getElementById('chevron-' + cId);
          if (body) { body.style.display = 'block'; body.classList.remove('hidden'); }
          document.getElementById('acc-btn-' + cId)?.setAttribute('aria-expanded', 'true');
          if (chev) chev.style.transform = 'rotate(180deg)';
        }
      } else {
        sec.style.display = 'none';
      }
    });

    if (noRes) {
      noRes.classList.toggle('hidden', visibleCats > 0);
    }
  };

  // Favoriler bellekte (in-memory) tutulur; kalıcı kaynak yalnızca PostgreSQL (user_favorites tablosu)
  let favoritesCache = null;
  let isFetchingFavorites = false;

  async function fetchFavoritesFromAPI() {
    const user = getVitrinUser();
    if (!user) {
      favoritesCache = [];
      updateFavoriteUI();
      return;
    }
    const token = localStorage.getItem('vibe_token');
    if (!token) return;

    if (isFetchingFavorites) return;
    isFetchingFavorites = true;

    try {
      const res = await fetch('/api/favorites', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.favorites)) {
          favoritesCache = data.favorites.filter(function(id) { return cards.has(id); });
          updateFavoriteUI();
        }
      }
    } catch(err) {
      console.warn('Favoriler veritabanından çekilemedi:', err.message);
    } finally {
      isFetchingFavorites = false;
    }
  }

  // ===== GELİŞTİRİCİ ÖNERİLERİ =====
  let isFetchingDeveloperRecommendations = false;

  async function fetchDeveloperRecommendations() {
    updateDeveloperRecommendationsUI();
    if (isFetchingDeveloperRecommendations) return;
    isFetchingDeveloperRecommendations = true;

    try {
      const res = await fetch('/api/developer-recommendations');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.apps)) {
          developerRecommendationsCache = data.apps;
          updateDeveloperRecommendationsUI();
        }
      }
    } catch(err) {
      console.warn('Geliştirici önerileri yüklenemedi:', err.message);
    } finally {
      isFetchingDeveloperRecommendations = false;
    }
  }

  function updateDeveloperRecommendationsUI() {
    const grid = document.getElementById('devrec-cards-grid');
    const emptyState = document.getElementById('devrec-empty-state');
    const badge = document.getElementById('devrec-badge-count');
    const section = document.getElementById('section-developer-recommendations');

    if (!grid || !emptyState || !badge || !section) return;

    const validIds = (developerRecommendationsCache || []).filter(function(id) { return cards.has(id); });
    badge.innerText = validIds.length + ' Uygulama';

    if (validIds.length === 0) {
      section.classList.add('hidden');
      section.style.display = 'none';
      emptyState.classList.remove('hidden');
      grid.classList.add('hidden');
      grid.classList.remove('grid');
      grid.innerHTML = '';
      return;
    }

    section.classList.remove('hidden');
    section.style.display = 'block';
    emptyState.classList.add('hidden');
    grid.classList.remove('hidden');
    grid.classList.add('grid');

    const favs = getFavorites();
    grid.replaceChildren(...validIds.map(id => copyCard(id, favs.includes(id))));
  }

  function getFavorites() {
    const user = getVitrinUser();
    if (!user) return [];
    return favoritesCache || [];
  }

  async function saveFavoritesToAPI(appId, action) {
    const token = localStorage.getItem('vibe_token');
    if (!token) return false;
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({ app_id: appId, action: action })
      });
      return res.ok;
    } catch(err) {
      console.warn('Favori PostgreSQL veritabanına kaydedilemedi:', err.message);
      return false;
    }
  }

  async function toggleFav(e, appId) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const user = getVitrinUser();
    if (!user) {
      openVitrinAuthModal(cards.get(appId)?.querySelector('h3')?.textContent.trim() || 'Uygulama', window.location.href);
      return;
    }

    let favs = [...getFavorites()];
    const idx = favs.indexOf(appId);
    const isAdding = idx < 0;

    // Optimistik UI güncellemesi
    if (isAdding) {
      favs.unshift(appId);
      if (window.showToast) window.showToast('Favorilere eklendi!');
    } else {
      favs.splice(idx, 1);
      if (window.showToast) window.showToast('Favorilerden kaldırıldı');
    }

    favoritesCache = favs;
    updateFavoriteUI();

    // Kalıcı kayıt doğrudan PostgreSQL veritabanına yapılır (localStorage kullanılmaz)
    const ok = await saveFavoritesToAPI(appId, isAdding ? 'add' : 'remove');
    if (!ok) {
      // Hata durumunda UI'ı geri al
      fetchFavoritesFromAPI();
    }
  }

  function updateFavoriteUI() {
    const user = getVitrinUser();
    const secFav = document.getElementById('section-favorites');

    if (!user) {
      favoritesCache = null;
      if (secFav) {
        secFav.classList.add('hidden');
        secFav.style.display = 'none';
      }
      Array.from(cards.keys()).forEach(id => {
        const btn = document.getElementById('star-btn-' + id);
        const icon = document.getElementById('star-icon-' + id);
        if (btn && icon) {
          btn.className = 'vibe-fav-btn';
          icon.innerHTML = STAR_OUTLINE_SVG;
        }
      });
      return;
    }

    const favs = getFavorites();
    const badge = document.getElementById('fav-badge-count');
    const emptyState = document.getElementById('fav-empty-state');
    const grid = document.getElementById('fav-cards-grid');

    if (badge) {
      badge.innerText = favs.length + ' Uygulama';
    }

    Array.from(cards.keys()).forEach(id => {
      const btn = document.getElementById('star-btn-' + id);
      const icon = document.getElementById('star-icon-' + id);
      const isFav = favs.includes(id);

      if (btn && icon) {
        btn.className = isFav ? 'vibe-fav-btn is-favorited' : 'vibe-fav-btn';
        icon.innerHTML = isFav ? STAR_SOLID_SVG : STAR_OUTLINE_SVG;
      }
    });

    if (!emptyState || !grid) return;

    if (favs.length === 0) {
      if (secFav) {
        secFav.classList.add('hidden');
        secFav.style.display = 'none';
      }
      emptyState.classList.remove('hidden');
      emptyState.style.display = 'block';
      grid.classList.add('hidden');
      grid.classList.remove('grid');
      grid.style.display = 'none';
      grid.innerHTML = '';
    } else {
      if (secFav) {
        secFav.classList.remove('hidden');
        secFav.style.display = 'block';
      }
      emptyState.classList.add('hidden');
      emptyState.style.display = 'none';
      grid.classList.remove('hidden');
      grid.classList.add('grid');
      grid.style.display = 'grid';

      grid.replaceChildren(...favs.filter(id => cards.has(id)).map(id => copyCard(id, true)));
    }
  }

  window.addEventListener('vibe_auth_change', function() {
    fetchFavoritesFromAPI();
    updateFavoriteUI();
  });

  window.addEventListener('storage', function(e) {
    if (e.key === 'vibe_user') {
      fetchFavoritesFromAPI();
    }
  });

  window.toggleAccordion = function(catId) {
    var body = document.getElementById("acc-body-" + catId);
    var chevron = document.getElementById("chevron-" + catId);
    var btn = document.getElementById("acc-btn-" + catId);

    if (!body) return;

    var isHidden = body.style.display === "none" || body.classList.contains("hidden");

    if (isHidden) {
      body.style.display = "block";
      body.classList.remove("hidden");
      body.classList.add("block");
      if (chevron) chevron.style.transform = "rotate(180deg)";
      if (btn) btn.setAttribute("aria-expanded", "true");
    } else {
      body.style.display = "none";
      body.classList.remove("block");
      body.classList.add("hidden");
      if (chevron) chevron.style.transform = "rotate(0deg)";
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  };

  window.expandAllAccordions = function() {
    document.querySelectorAll(".accordion-content").forEach(function(b) {
      b.style.display = "block";
      b.classList.remove("hidden");
      b.classList.add("block");
    });
    document.querySelectorAll("[id^='chevron-']").forEach(function(c) {
      c.style.transform = "rotate(180deg)";
    });
    document.querySelectorAll("[id^='acc-btn-']").forEach(function(btn) {
      btn.setAttribute("aria-expanded", "true");
    });
  };

  window.collapseAllAccordions = function() {
    document.querySelectorAll(".accordion-content").forEach(function(b) {
      b.style.display = "none";
      b.classList.remove("block");
      b.classList.add("hidden");
    });
    document.querySelectorAll("[id^='chevron-']").forEach(function(c) {
      c.style.transform = "rotate(0deg)";
    });
    document.querySelectorAll("[id^='acc-btn-']").forEach(function(btn) {
      btn.setAttribute("aria-expanded", "false");
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    updateFavoriteUI();
    fetchFavoritesFromAPI();
    fetchDeveloperRecommendations();

    document.addEventListener('click', function(e) {
      var cardLink = e.target.closest('a.vibe-card-cta[href^="/"], a[href^="/app/"]');
      if (cardLink && !cardLink.getAttribute('href').includes('/auth')) {
        var user = getVitrinUser();
        if (!user) {
          e.preventDefault();
          e.stopPropagation();
          var targetUrl = cardLink.getAttribute('href');
          var appCard = cardLink.closest('.group');
          var appName = appCard ? (appCard.querySelector('h3')?.innerText || 'Uygulama') : 'Uygulama';
          openVitrinAuthModal(appName, targetUrl);
        }
      }
    });
  });

  function openVitrinAuthModal(appName, targetUrl) {
    var modal = document.getElementById('vitrin-auth-modal');
    var nameEl = document.getElementById('vitrin-modal-app-name');
    var gh = document.getElementById('vitrin-modal-gh-btn');
    var gg = document.getElementById('vitrin-modal-gg-btn');

    if (nameEl) nameEl.innerText = appName;
    var encodedTarget = encodeURIComponent(targetUrl);
    if (gh) gh.href = '/auth/v1/authorize?provider=github&redirect_to=' + encodedTarget;
    if (gg) gg.href = '/auth/v1/authorize?provider=google&redirect_to=' + encodedTarget;

    if (window.openVibeDialog) {
      window.openVibeDialog(modal);
    } else if (modal && typeof modal.showModal === 'function') {
      modal.showModal();
    }
  }

  function closeVitrinAuthModal() {
    var modal = document.getElementById('vitrin-auth-modal');
    if (window.closeVibeDialog) {
      window.closeVibeDialog(modal);
    } else if (modal && typeof modal.close === 'function') {
      modal.close();
    }
  }

  window.closeVitrinAuthModal = closeVitrinAuthModal;

  updateFavoriteUI();
  fetchFavoritesFromAPI();

  document.getElementById('vitrin-search-input').addEventListener('input', filterVitrinApps);
  document.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-filter-category')) return filterByCategory(btn.dataset.filterCategory);
    if (btn.hasAttribute('data-accordion')) return toggleAccordion(btn.dataset.accordion);
    if (btn.hasAttribute('data-favorite')) return toggleFav(event, btn.dataset.favorite);
    switch (btn.dataset.vitrinAction) {
      case 'clearVitrinSearch': return clearVitrinSearch();
      case 'expandAllAccordions': return expandAllAccordions();
      case 'collapseAllAccordions': return collapseAllAccordions();
      case 'closeVitrinAuthModal': return closeVitrinAuthModal();
    }
  });
})();
