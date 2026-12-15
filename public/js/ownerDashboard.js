export const OWNER_EMAIL = 'rb610883@gmail.com';

export function isOwnerEmail(email) {
  return typeof email === 'string' && email.trim().toLowerCase() === OWNER_EMAIL;
}

export function isVerifiedOwner(user) {
  return Boolean(user && isOwnerEmail(user.email) && user.emailVerified === true);
}

export const DEFAULT_SITE_CONFIG = {
  welcomePrefix: 'Welcome to ',
  brandHighlight: 'GameZone!',
  aboutText:
    "Don't have a high-budget PC? No problem! Dive into the heart of true gaming at GameZone right there in Bilaspur, Koni.",
  catalogTitle: 'Available Games',
  gamezoneSectionTitle: 'GameZone Games',
  footerText: '© Copyright Game Zone. All Rights Reserved',
  adsenseClientId: 'ca-pub-4868529078599636',
};

export const DEFAULT_AD_SLOTS = {
  top_banner: {
    slotId: 'top_banner',
    label: 'Top Leaderboard Banner',
    enabled: true,
    adsenseSlotId: '',
    customHeadline: 'Ad Space · Top Banner',
    customBody: 'AdSense ca-pub-4868529078599636 ready. Configure a Slot ID or custom sponsor in Owner Dashboard.',
    customCta: '',
    customUrl: '',
  },
  mid_catalog: {
    slotId: 'mid_catalog',
    label: 'Mid-Catalog Banner',
    enabled: true,
    adsenseSlotId: '',
    customHeadline: 'Ad Space · In-Catalog Slot',
    customBody: 'Dedicated placement inside the game catalog for AdSense or sponsor creatives.',
    customCta: '',
    customUrl: '',
  },
  footer_banner: {
    slotId: 'footer_banner',
    label: 'Footer Banner',
    enabled: true,
    adsenseSlotId: '',
    customHeadline: 'Ad Space · Footer Banner',
    customBody: 'Dedicated bottom banner slot ready for AdSense ca-pub-4868529078599636.',
    customCta: '',
    customUrl: '',
  },
};

export function slugifyGameId(title) {
  const slug = String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return slug || `game-${Date.now()}`;
}

export function createOwnerController(ctx) {
  let siteConfig = { ...DEFAULT_SITE_CONFIG };
  let adSlots = {
    top_banner: { ...DEFAULT_AD_SLOTS.top_banner },
    mid_catalog: { ...DEFAULT_AD_SLOTS.mid_catalog },
    footer_banner: { ...DEFAULT_AD_SLOTS.footer_banner },
  };
  let firestoreGamesById = new Map();
  let activeTab = 'site';
  let editingGameId = null;

  function getSiteConfig() {
    return siteConfig;
  }

  function applySiteConfigToDom() {
    const prefixEl = document.getElementById('welcome-prefix');
    const brandEl = document.getElementById('gamezone-text');
    const aboutEl = document.getElementById('about-text');
    const footerEl = document.getElementById('footer-copyright-text');

    if (prefixEl) prefixEl.textContent = siteConfig.welcomePrefix;
    if (brandEl) brandEl.textContent = siteConfig.brandHighlight;
    if (aboutEl) aboutEl.textContent = siteConfig.aboutText;
    if (footerEl) footerEl.textContent = siteConfig.footerText;

    const availableEl = document.getElementById('available-text');
    if (availableEl) {
      if (ctx.isShowingGameZoneGames && ctx.isShowingGameZoneGames()) {
        availableEl.textContent = siteConfig.gamezoneSectionTitle;
      } else {
        availableEl.textContent = siteConfig.catalogTitle;
      }
    }
  }

  function renderAdSlots() {
    const ownerActive = isVerifiedOwner(ctx.auth.currentUser);
    const clientId = (siteConfig.adsenseClientId || 'ca-pub-4868529078599636').trim();

    Object.values(adSlots).forEach((slot) => {
      const section = document.getElementById(`ad-section-${slot.slotId}`);
      const container = document.getElementById(`ad-slot-${slot.slotId}`);
      if (!section || !container) return;

      if (!slot.enabled && !ownerActive) {
        section.style.display = 'none';
        return;
      }

      section.style.display = 'flex';
      const safeLabel = ctx.escapeHtml(slot.label);
      const safeClient = ctx.escapeHtml(clientId);
      const ownerBtn = ownerActive
        ? `<button type="button" class="inline-owner-edit-btn ad-slot-edit-btn" data-slot="${ctx.escapeHtml(slot.slotId)}">Edit Ad Slot</button>`
        : '';

      if (!slot.enabled && ownerActive) {
        container.innerHTML = `
          <div class="gz-ad-meta">
            <span>${safeLabel} (Hidden from visitors)</span>
            ${ownerBtn}
          </div>
        `;
      } else if (slot.adsenseSlotId && /^[0-9]+$/.test(slot.adsenseSlotId.trim())) {
        const safeSlotCode = ctx.escapeHtml(slot.adsenseSlotId.trim());
        container.innerHTML = `
          <div class="gz-ad-meta">
            <span>Advertisement · ${safeLabel}</span>
            ${ownerBtn}
          </div>
          <ins class="adsbygoogle"
            style="display:block;width:100%;"
            data-ad-client="${safeClient}"
            data-ad-slot="${safeSlotCode}"
            data-ad-format="auto"
            data-full-width-responsive="true"></ins>
        `;
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch {
          // AdSense script handles lazy initialization
        }
      } else {
        const safeHeadline = ctx.escapeHtml(slot.customHeadline || slot.label);
        const safeBody = ctx.escapeHtml(slot.customBody || '');
        const safeCta = ctx.escapeHtml(slot.customCta || '');
        const safeUrl = slot.customUrl ? ctx.escapeHtml(ctx.normalizeSiteUrl(slot.customUrl)) : '';

        container.innerHTML = `
          <div class="gz-ad-meta">
            <span>Advertisement · ${safeClient}</span>
            ${ownerBtn}
          </div>
          <div class="gz-ad-body">
            <p class="gz-ad-headline">${safeHeadline}</p>
            ${safeBody ? `<p class="gz-ad-copy">${safeBody}</p>` : ''}
            ${safeCta && safeUrl ? `<a class="gz-ad-cta" href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeCta} ↗</a>` : ''}
          </div>
        `;
      }

      const editSlotBtn = container.querySelector('.ad-slot-edit-btn');
      if (editSlotBtn) {
        editSlotBtn.addEventListener('click', () => {
          openOwnerDashboard('ads');
        });
      }
    });
  }

  async function loadPublicFirestoreData() {
    try {
      const cfgSnap = await ctx.getDoc(ctx.doc(ctx.db, 'siteConfig', 'main'));
      if (cfgSnap.exists()) {
        siteConfig = { ...DEFAULT_SITE_CONFIG, ...cfgSnap.data() };
      }
    } catch (err) {
      console.warn('Using default siteConfig:', err?.message || err);
    }

    try {
      const adsQuery = ctx.query(ctx.collection(ctx.db, 'adSlots'), ctx.limit(10));
      const adsSnap = await ctx.getDocs(adsQuery);
      adsSnap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data && data.slotId && adSlots[data.slotId]) {
          adSlots[data.slotId] = { ...adSlots[data.slotId], ...data };
        }
      });
    } catch (err) {
      console.warn('Using default adSlots:', err?.message || err);
    }

    try {
      const gamesQuery = ctx.query(ctx.collection(ctx.db, 'games'), ctx.limit(100));
      const gamesSnap = await ctx.getDocs(gamesQuery);
      firestoreGamesById = new Map();
      gamesSnap.forEach((docSnap) => {
        firestoreGamesById.set(docSnap.id, { ...docSnap.data(), id: docSnap.id, fromFirestore: true });
      });
    } catch (err) {
      console.warn('Using default games catalog:', err?.message || err);
    }

    applySiteConfigToDom();
    renderAdSlots();
    ctx.rebuildCatalogFromSources(firestoreGamesById);
  }

  function showDashboardFeedback(message, type = 'success') {
    const el = document.getElementById('ownerDashFeedback');
    if (!el) return;
    el.textContent = message;
    el.className = `owner-dash-feedback ${type}`;
  }

  function clearDashboardFeedback() {
    const el = document.getElementById('ownerDashFeedback');
    if (!el) return;
    el.textContent = '';
    el.className = 'owner-dash-feedback';
  }

  function openOwnerDashboard(tab = 'site', gameIdToEdit = null) {
    const user = ctx.auth.currentUser;
    if (!isVerifiedOwner(user)) {
      ctx.openAuthLamp('owner');
      return;
    }

    activeTab = tab;
    editingGameId = gameIdToEdit;
    ctx.hideAllPlaces();
    const container = document.getElementById('place-for-owner-dashboard');
    if (!container) return;
    container.style.display = 'block';
    renderDashboard();
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderDashboard() {
    const container = document.getElementById('place-for-owner-dashboard');
    const user = ctx.auth.currentUser;
    if (!container || !isVerifiedOwner(user)) return;

    const emailWarning = user.emailVerified === false
      ? `<div class="owner-dash-feedback error" style="display:block;">Your owner email is not yet verified in Firebase Auth. Please verify <strong>${ctx.escapeHtml(OWNER_EMAIL)}</strong> or sign in via Google so Firestore saves are authorized.</div>`
      : '';

    container.innerHTML = `
      <div class="owner-dashboard">
        <div class="owner-dash-header">
          <div>
            <h2>Owner Editable Dashboard</h2>
            <p class="owner-dash-subtitle">Signed in as ${ctx.escapeHtml(user.email || OWNER_EMAIL)} · Live changes sync to Firebase Firestore</p>
          </div>
          <div class="owner-actions-row" style="margin-top:0;">
            <button type="button" class="owner-secondary-btn" id="ownerBackToCatalogBtn">View Live Site</button>
          </div>
        </div>

        ${emailWarning}
        <div id="ownerDashFeedback" class="owner-dash-feedback"></div>

        <div class="owner-dash-tabs" role="tablist">
          <button type="button" class="owner-dash-tab ${activeTab === 'site' ? 'active' : ''}" data-tab="site">Site &amp; Hero Content</button>
          <button type="button" class="owner-dash-tab ${activeTab === 'games' ? 'active' : ''}" data-tab="games">Games Catalog</button>
          <button type="button" class="owner-dash-tab ${activeTab === 'ads' ? 'active' : ''}" data-tab="ads">Ad Slots (${ctx.escapeHtml(siteConfig.adsenseClientId)})</button>
          <button type="button" class="owner-dash-tab ${activeTab === 'users' ? 'active' : ''}" data-tab="users">Players</button>
        </div>

        <div id="ownerDashBody"></div>
      </div>
    `;

    document.getElementById('ownerBackToCatalogBtn')?.addEventListener('click', () => {
      ctx.hideAllPlaces();
      document.getElementById('all-games-place').style.display = 'block';
    });

    container.querySelectorAll('.owner-dash-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab') || 'site';
        editingGameId = null;
        clearDashboardFeedback();
        renderDashboard();
      });
    });

    const body = document.getElementById('ownerDashBody');
    if (!body) return;

    if (activeTab === 'site') {
      renderSiteTab(body);
    } else if (activeTab === 'games') {
      renderGamesTab(body);
    } else if (activeTab === 'ads') {
      renderAdsTab(body);
    } else if (activeTab === 'users') {
      renderUsersTab(body);
    }
  }

  function renderSiteTab(body) {
    body.innerHTML = `
      <form id="ownerSiteForm" class="owner-form-grid">
        <div class="owner-field">
          <label for="cfgWelcomePrefix">Welcome Prefix</label>
          <input id="cfgWelcomePrefix" type="text" maxlength="100" required value="${ctx.escapeHtml(siteConfig.welcomePrefix)}">
        </div>
        <div class="owner-field">
          <label for="cfgBrandHighlight">Brand Highlight</label>
          <input id="cfgBrandHighlight" type="text" maxlength="60" required value="${ctx.escapeHtml(siteConfig.brandHighlight)}">
        </div>
        <div class="owner-field owner-form-full">
          <label for="cfgAboutText">Hero About Description</label>
          <textarea id="cfgAboutText" rows="3" maxlength="500" required>${ctx.escapeHtml(siteConfig.aboutText)}</textarea>
        </div>
        <div class="owner-field">
          <label for="cfgCatalogTitle">Home Catalog Heading</label>
          <input id="cfgCatalogTitle" type="text" maxlength="100" required value="${ctx.escapeHtml(siteConfig.catalogTitle)}">
        </div>
        <div class="owner-field">
          <label for="cfgGamezoneTitle">GameZone Games Heading</label>
          <input id="cfgGamezoneTitle" type="text" maxlength="100" required value="${ctx.escapeHtml(siteConfig.gamezoneSectionTitle)}">
        </div>
        <div class="owner-field">
          <label for="cfgFooterText">Footer Copyright Text</label>
          <input id="cfgFooterText" type="text" maxlength="200" required value="${ctx.escapeHtml(siteConfig.footerText)}">
        </div>
        <div class="owner-field">
          <label for="cfgAdsenseClient">Google AdSense Publisher ID</label>
          <input id="cfgAdsenseClient" type="text" maxlength="64" value="${ctx.escapeHtml(siteConfig.adsenseClientId)}">
        </div>
        <div class="owner-actions-row owner-form-full">
          <button type="submit" class="owner-primary-btn">Save Site Content</button>
          <button type="button" id="ownerResetSiteBtn" class="owner-secondary-btn">Reset to Defaults</button>
        </div>
      </form>
    `;

    document.getElementById('ownerResetSiteBtn')?.addEventListener('click', () => {
      siteConfig = { ...DEFAULT_SITE_CONFIG };
      renderSiteTab(body);
    });

    document.getElementById('ownerSiteForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearDashboardFeedback();
      const user = ctx.auth.currentUser;
      if (!isVerifiedOwner(user)) return;

      const payload = {
        welcomePrefix: document.getElementById('cfgWelcomePrefix').value.trim().slice(0, 100) || DEFAULT_SITE_CONFIG.welcomePrefix,
        brandHighlight: document.getElementById('cfgBrandHighlight').value.trim().slice(0, 60) || DEFAULT_SITE_CONFIG.brandHighlight,
        aboutText: document.getElementById('cfgAboutText').value.trim().slice(0, 500) || DEFAULT_SITE_CONFIG.aboutText,
        catalogTitle: document.getElementById('cfgCatalogTitle').value.trim().slice(0, 100) || DEFAULT_SITE_CONFIG.catalogTitle,
        gamezoneSectionTitle: document.getElementById('cfgGamezoneTitle').value.trim().slice(0, 100) || DEFAULT_SITE_CONFIG.gamezoneSectionTitle,
        footerText: document.getElementById('cfgFooterText').value.trim().slice(0, 200) || DEFAULT_SITE_CONFIG.footerText,
        adsenseClientId: document.getElementById('cfgAdsenseClient').value.trim().slice(0, 64),
        updatedBy: user.uid,
        updatedAt: ctx.serverTimestamp(),
      };

      try {
        await ctx.setDoc(ctx.doc(ctx.db, 'siteConfig', 'main'), payload);
        siteConfig = { ...siteConfig, ...payload };
        applySiteConfigToDom();
        renderAdSlots();
        showDashboardFeedback('Site content saved to Firebase and updated live.', 'success');
      } catch (err) {
        try {
          ctx.handleFirestoreError(err, ctx.OperationType.WRITE, 'siteConfig/main');
        } catch (wrapped) {
          showDashboardFeedback(wrapped.message || 'Could not save site config.', 'error');
        }
      }
    });
  }

  function renderGamesTab(body) {
    const allCatalog = ctx.getAllCatalogForOwner();
    const editingGame = editingGameId
      ? allCatalog.find((g) => g.id === editingGameId) || {
          id: '',
          title: '',
          description: '',
          pc: 'Web Browser',
          siteUrl: '',
          thumbnail: '',
          videoId: '',
          genre: '',
          ageRating: '12',
          isGameZone: true,
          hidden: false,
        }
      : null;

    const editorHtml = editingGame
      ? `
        <form id="ownerGameForm" class="owner-form-grid" style="margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid #cbd5e1;">
          <div class="owner-field owner-form-full">
            <h3 style="margin:0;">${editingGameId === '__new__' ? 'Add Global Game' : `Edit Game: ${ctx.escapeHtml(editingGame.title)}`}</h3>
          </div>
          <div class="owner-field">
            <label for="ogTitle">Game Title *</label>
            <input id="ogTitle" type="text" maxlength="120" required value="${ctx.escapeHtml(editingGame.title)}">
          </div>
          <div class="owner-field">
            <label for="ogPc">Platform / PC</label>
            <input id="ogPc" type="text" maxlength="160" value="${ctx.escapeHtml(editingGame.pc || '')}">
          </div>
          <div class="owner-field owner-form-full">
            <label for="ogDesc">Description *</label>
            <textarea id="ogDesc" rows="3" maxlength="1000" required>${ctx.escapeHtml(editingGame.description)}</textarea>
          </div>
          <div class="owner-field">
            <label for="ogSiteUrl">Game Website URL (optional)</label>
            <input id="ogSiteUrl" type="text" maxlength="500" placeholder="https://..." value="${ctx.escapeHtml(editingGame.siteUrl || '')}">
          </div>
          <div class="owner-field">
            <label for="ogThumb">Cover Image URL</label>
            <input id="ogThumb" type="text" maxlength="1000" value="${ctx.escapeHtml(editingGame.thumbnail || '')}">
          </div>
          <div class="owner-field">
            <label for="ogVideo">YouTube Video URL or ID</label>
            <input id="ogVideo" type="text" maxlength="100" value="${ctx.escapeHtml(editingGame.videoId || '')}">
          </div>
          <div class="owner-field">
            <label for="ogGenre">Genre</label>
            <input id="ogGenre" type="text" maxlength="160" value="${ctx.escapeHtml(editingGame.genre || '')}">
          </div>
          <div class="owner-field">
            <label for="ogAge">Age Rating</label>
            <select id="ogAge">
              <option value="8" ${String(editingGame.ageRating) === '8' ? 'selected' : ''}>8+</option>
              <option value="12" ${String(editingGame.ageRating) === '12' ? 'selected' : ''}>12+ / Child</option>
              <option value="13" ${String(editingGame.ageRating) === '13' ? 'selected' : ''}>13+</option>
              <option value="16" ${String(editingGame.ageRating) === '16' ? 'selected' : ''}>16+</option>
              <option value="17" ${String(editingGame.ageRating) === '17' ? 'selected' : ''}>17+</option>
              <option value="18" ${String(editingGame.ageRating) === '18' ? 'selected' : ''}>18+</option>
            </select>
          </div>
          <div class="owner-field" style="display:flex;align-items:center;gap:18px;padding-top:22px;">
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input id="ogIsGameZone" type="checkbox" style="width:auto;" ${editingGame.isGameZone || editingGame.trending ? 'checked' : ''}>
              Show in GameZone Games
            </label>
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input id="ogHidden" type="checkbox" style="width:auto;" ${editingGame.hidden ? 'checked' : ''}>
              Hide from visitors
            </label>
          </div>
          <div class="owner-actions-row owner-form-full">
            <button type="submit" class="owner-primary-btn">Save Game</button>
            <button type="button" id="ogCancelBtn" class="owner-secondary-btn">Cancel</button>
          </div>
        </form>
      `
      : '';

    const rowsHtml = allCatalog
      .map(
        (g) => `
          <tr>
            <td><strong>${ctx.escapeHtml(g.title)}</strong></td>
            <td>${ctx.escapeHtml(g.ageRating || '12')}+</td>
            <td>${g.isGameZone || g.trending ? 'GameZone Games' : 'Standard'}</td>
            <td>${g.hidden ? 'Hidden' : 'Visible'}</td>
            <td>
              <div class="owner-row-actions">
                <button type="button" class="owner-mini-btn og-row-edit" data-id="${ctx.escapeHtml(g.id)}">Edit</button>
                <button type="button" class="owner-mini-btn og-row-toggle" data-id="${ctx.escapeHtml(g.id)}">${g.hidden ? 'Show' : 'Hide'}</button>
                ${g.fromFirestore ? `<button type="button" class="owner-mini-btn danger og-row-delete" data-id="${ctx.escapeHtml(g.id)}">Reset/Delete</button>` : ''}
              </div>
            </td>
          </tr>
        `
      )
      .join('');

    body.innerHTML = `
      ${editorHtml}
      <div class="owner-actions-row" style="margin-top:0;justify-content:space-between;">
        <span style="font-size:0.9rem;font-weight:600;font-variant-numeric:tabular-nums;">${allCatalog.length} Games in Catalog</span>
        <button type="button" id="ogNewBtn" class="owner-primary-btn">+ Add Global Game</button>
      </div>
      <div class="owner-table-wrap">
        <table class="owner-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Age</th>
              <th>Collection</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;

    document.getElementById('ogNewBtn')?.addEventListener('click', () => {
      editingGameId = '__new__';
      renderGamesTab(body);
    });

    document.getElementById('ogCancelBtn')?.addEventListener('click', () => {
      editingGameId = null;
      renderGamesTab(body);
    });

    document.getElementById('ownerGameForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearDashboardFeedback();
      const user = ctx.auth.currentUser;
      if (!isVerifiedOwner(user)) return;

      const title = document.getElementById('ogTitle').value.trim().slice(0, 120);
      const description = document.getElementById('ogDesc').value.trim().slice(0, 1000);
      const pc = document.getElementById('ogPc').value.trim().slice(0, 160);
      const rawSite = document.getElementById('ogSiteUrl').value.trim();
      const siteUrl = rawSite ? ctx.normalizeSiteUrl(rawSite).slice(0, 500) : '';
      const thumbnail = document.getElementById('ogThumb').value.trim().slice(0, 1000);
      const videoId = ctx.extractYouTubeId(document.getElementById('ogVideo').value.trim()).slice(0, 32);
      const genre = document.getElementById('ogGenre').value.trim().slice(0, 160);
      const ageRating = document.getElementById('ogAge').value.trim().slice(0, 16) || '12';
      const isGameZone = document.getElementById('ogIsGameZone').checked;
      const hidden = document.getElementById('ogHidden').checked;

      if (!title || !description) {
        showDashboardFeedback('Game title and description are required.', 'error');
        return;
      }

      const targetId = editingGameId === '__new__' ? slugifyGameId(title) : editingGameId;
      const existingFs = firestoreGamesById.get(targetId);

      const docRef = ctx.doc(ctx.db, 'games', targetId);
      try {
        if (existingFs) {
          const updatePayload = {
            id: targetId,
            title,
            description,
            pc,
            siteUrl,
            thumbnail,
            videoId,
            genre,
            ageRating,
            isGameZone,
            hidden,
            updatedBy: user.uid,
            createdAt: existingFs.createdAt || ctx.serverTimestamp(),
            updatedAt: ctx.serverTimestamp(),
          };
          await ctx.updateDoc(docRef, {
            title,
            description,
            pc,
            siteUrl,
            thumbnail,
            videoId,
            genre,
            ageRating,
            isGameZone,
            hidden,
            updatedBy: user.uid,
            updatedAt: ctx.serverTimestamp(),
          });
          firestoreGamesById.set(targetId, { ...updatePayload, fromFirestore: true });
        } else {
          const createPayload = {
            id: targetId,
            title,
            description,
            pc,
            siteUrl,
            thumbnail,
            videoId,
            genre,
            ageRating,
            isGameZone,
            hidden,
            updatedBy: user.uid,
            createdAt: ctx.serverTimestamp(),
            updatedAt: ctx.serverTimestamp(),
          };
          await ctx.setDoc(docRef, createPayload);
          const fresh = await ctx.getDoc(docRef);
          firestoreGamesById.set(targetId, { ...(fresh.exists() ? fresh.data() : createPayload), id: targetId, fromFirestore: true });
        }

        editingGameId = null;
        ctx.rebuildCatalogFromSources(firestoreGamesById);
        renderGamesTab(body);
        showDashboardFeedback(`Saved "${title}" to Firebase.`, 'success');
      } catch (err) {
        try {
          ctx.handleFirestoreError(err, existingFs ? ctx.OperationType.UPDATE : ctx.OperationType.CREATE, `games/${targetId}`);
        } catch (wrapped) {
          showDashboardFeedback(wrapped.message || 'Could not save game.', 'error');
        }
      }
    });

    body.querySelectorAll('.og-row-edit').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingGameId = btn.getAttribute('data-id');
        renderGamesTab(body);
      });
    });

    body.querySelectorAll('.og-row-toggle').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const item = allCatalog.find((g) => g.id === id);
        const user = ctx.auth.currentUser;
        if (!item || !isVerifiedOwner(user)) return;

        const nextHidden = !item.hidden;
        const docRef = ctx.doc(ctx.db, 'games', id);
        const existingFs = firestoreGamesById.get(id);

        try {
          if (existingFs) {
            await ctx.updateDoc(docRef, {
              hidden: nextHidden,
              updatedBy: user.uid,
              updatedAt: ctx.serverTimestamp(),
            });
            firestoreGamesById.set(id, { ...existingFs, hidden: nextHidden, fromFirestore: true });
          } else {
            const payload = {
              id,
              title: String(item.title || '').slice(0, 120),
              description: String(item.description || '').slice(0, 1000),
              pc: String(item.pc || '').slice(0, 160),
              siteUrl: String(item.siteUrl || '').slice(0, 500),
              thumbnail: String(item.thumbnail || '').slice(0, 1000),
              videoId: String(item.videoId || '').slice(0, 32),
              genre: String(item.genre || '').slice(0, 160),
              ageRating: String(item.ageRating || '12').slice(0, 16),
              isGameZone: Boolean(item.isGameZone || item.trending),
              hidden: nextHidden,
              updatedBy: user.uid,
              createdAt: ctx.serverTimestamp(),
              updatedAt: ctx.serverTimestamp(),
            };
            await ctx.setDoc(docRef, payload);
            const fresh = await ctx.getDoc(docRef);
            firestoreGamesById.set(id, { ...(fresh.exists() ? fresh.data() : payload), id, fromFirestore: true });
          }
          ctx.rebuildCatalogFromSources(firestoreGamesById);
          renderGamesTab(body);
          showDashboardFeedback(`Updated visibility for "${item.title}".`, 'success');
        } catch (err) {
          try {
            ctx.handleFirestoreError(err, ctx.OperationType.UPDATE, `games/${id}`);
          } catch (wrapped) {
            showDashboardFeedback(wrapped.message || 'Could not update game visibility.', 'error');
          }
        }
      });
    });

    body.querySelectorAll('.og-row-delete').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        if (!id) return;
        try {
          await ctx.deleteDoc(ctx.doc(ctx.db, 'games', id));
          firestoreGamesById.delete(id);
          ctx.rebuildCatalogFromSources(firestoreGamesById);
          renderGamesTab(body);
          showDashboardFeedback('Removed custom Firestore override/game.', 'success');
        } catch (err) {
          try {
            ctx.handleFirestoreError(err, ctx.OperationType.DELETE, `games/${id}`);
          } catch (wrapped) {
            showDashboardFeedback(wrapped.message || 'Could not delete game.', 'error');
          }
        }
      });
    });
  }

  function renderAdsTab(body) {
    const slotList = Object.values(adSlots);
    body.innerHTML = slotList
      .map(
        (slot) => `
        <form class="owner-form-grid owner-ad-form" data-slot="${ctx.escapeHtml(slot.slotId)}" style="margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid #cbd5e1;">
          <div class="owner-field owner-form-full" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <h3 style="margin:0;">${ctx.escapeHtml(slot.label)}</h3>
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input type="checkbox" class="ad-enabled-input" style="width:auto;" ${slot.enabled ? 'checked' : ''}>
              Enabled
            </label>
          </div>
          <div class="owner-field">
            <label>Slot Label</label>
            <input type="text" class="ad-label-input" maxlength="80" required value="${ctx.escapeHtml(slot.label)}">
          </div>
          <div class="owner-field">
            <label>Google AdSense Slot ID (numeric data-ad-slot)</label>
            <input type="text" class="ad-slotid-input" maxlength="64" placeholder="e.g. 1234567890 (leave blank for custom banner)" value="${ctx.escapeHtml(slot.adsenseSlotId || '')}">
          </div>
          <div class="owner-field">
            <label>Custom Headline (fallback when no AdSense Slot ID)</label>
            <input type="text" class="ad-headline-input" maxlength="120" value="${ctx.escapeHtml(slot.customHeadline || '')}">
          </div>
          <div class="owner-field">
            <label>Custom CTA Button Label</label>
            <input type="text" class="ad-cta-input" maxlength="50" placeholder="e.g. Sponsor Now" value="${ctx.escapeHtml(slot.customCta || '')}">
          </div>
          <div class="owner-field">
            <label>Custom Banner Copy</label>
            <input type="text" class="ad-body-input" maxlength="280" value="${ctx.escapeHtml(slot.customBody || '')}">
          </div>
          <div class="owner-field">
            <label>Custom Destination URL</label>
            <input type="text" class="ad-url-input" maxlength="500" placeholder="https://..." value="${ctx.escapeHtml(slot.customUrl || '')}">
          </div>
          <div class="owner-actions-row owner-form-full" style="margin-top:4px;">
            <button type="submit" class="owner-primary-btn">Save ${ctx.escapeHtml(slot.label)}</button>
          </div>
        </form>
      `
      )
      .join('');

    body.querySelectorAll('.owner-ad-form').forEach((form) => {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearDashboardFeedback();
        const user = ctx.auth.currentUser;
        if (!isVerifiedOwner(user)) return;

        const slotId = form.getAttribute('data-slot');
        const payload = {
          slotId,
          label: form.querySelector('.ad-label-input').value.trim().slice(0, 80) || slotId,
          enabled: form.querySelector('.ad-enabled-input').checked,
          adsenseSlotId: form.querySelector('.ad-slotid-input').value.trim().slice(0, 64),
          customHeadline: form.querySelector('.ad-headline-input').value.trim().slice(0, 120),
          customBody: form.querySelector('.ad-body-input').value.trim().slice(0, 280),
          customCta: form.querySelector('.ad-cta-input').value.trim().slice(0, 50),
          customUrl: form.querySelector('.ad-url-input').value.trim().slice(0, 500),
          updatedBy: user.uid,
          updatedAt: ctx.serverTimestamp(),
        };

        try {
          await ctx.setDoc(ctx.doc(ctx.db, 'adSlots', slotId), payload);
          adSlots[slotId] = { ...adSlots[slotId], ...payload };
          renderAdSlots();
          showDashboardFeedback(`Saved "${payload.label}" ad placement.`, 'success');
        } catch (err) {
          try {
            ctx.handleFirestoreError(err, ctx.OperationType.WRITE, `adSlots/${slotId}`);
          } catch (wrapped) {
            showDashboardFeedback(wrapped.message || 'Could not save ad slot.', 'error');
          }
        }
      });
    });
  }

  async function renderUsersTab(body) {
    body.innerHTML = '<p>Loading registered players...</p>';
    try {
      const snap = await ctx.getDocs(ctx.query(ctx.collection(ctx.db, 'users'), ctx.limit(50)));
      const users = [];
      snap.forEach((docSnap) => users.push(docSnap.data()));

      if (users.length === 0) {
        body.innerHTML = '<p>No registered player profiles found yet.</p>';
        return;
      }

      const rows = users
        .map(
          (u) => `
          <tr>
            <td><strong>${ctx.escapeHtml(u.username || 'Player')}</strong></td>
            <td>${ctx.escapeHtml(u.email || '')}</td>
            <td style="font-family:monospace;font-size:0.78rem;">${ctx.escapeHtml(u.uid || '')}</td>
          </tr>
        `
        )
        .join('');

      body.innerHTML = `
        <p style="margin-top:0;font-size:0.9rem;font-variant-numeric:tabular-nums;"><strong>${users.length}</strong> player profiles loaded</p>
        <div class="owner-table-wrap">
          <table class="owner-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>UID</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    } catch (err) {
      try {
        ctx.handleFirestoreError(err, ctx.OperationType.LIST, 'users');
      } catch (wrapped) {
        body.innerHTML = `<p style="color:#dc2626;">Could not load players: ${ctx.escapeHtml(wrapped.message)}</p>`;
      }
    }
  }

  return {
    getSiteConfig,
    applySiteConfigToDom,
    renderAdSlots,
    loadPublicFirestoreData,
    openOwnerDashboard,
  };
}
