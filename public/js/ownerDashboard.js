export const OWNER_EMAIL = 'rb610883@gmail.com';

export const USER_ROLES = Object.freeze({
  USER: 'user',
  OWNER: 'owner',
});

export const PLATFORM_OPTIONS = ['PC 1', 'PC 2', 'PC 3', 'PC 4', 'Laptop'];

let activeUserRole = USER_ROLES.USER;

export function normalizeUserRole(role) {
  return String(role || '').trim().toLowerCase() === USER_ROLES.OWNER
    ? USER_ROLES.OWNER
    : USER_ROLES.USER;
}

export function setActiveUserRole(role) {
  activeUserRole = normalizeUserRole(role);
}

export function getActiveUserRole() {
  return activeUserRole;
}

export function isOwnerEmail(email) {
  return typeof email === 'string' && email.trim().toLowerCase() === OWNER_EMAIL;
}

export function isVerifiedOwner(user, roleOverride = null) {
  if (!user || user.emailVerified !== true) return false;
  if (isOwnerEmail(user.email)) return true;
  const effectiveRole = roleOverride !== null ? normalizeUserRole(roleOverride) : activeUserRole;
  return effectiveRole === USER_ROLES.OWNER;
}

export function parseSelectedPlatforms(pcString) {
  const raw = String(pcString || '').trim().toLowerCase();
  if (!raw) return [];
  const selected = [];
  if (/\bpc\s*1\b/.test(raw)) selected.push('PC 1');
  if (/\bpc\s*2\b/.test(raw)) selected.push('PC 2');
  if (/\bpc\s*3\b/.test(raw)) selected.push('PC 3');
  if (/\bpc\s*4\b/.test(raw)) selected.push('PC 4');
  if (/\blaptop\b/.test(raw)) selected.push('Laptop');
  return selected;
}

export function formatSelectedPlatforms(selected) {
  return Array.isArray(selected) ? selected.filter(Boolean).join(' | ') : '';
}

function normalizeBrandDisplay(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 'Game Zone Dabra';
  const compact = trimmed.toLowerCase().replace(/\s+/g, '');
  if (compact === 'gamezonedabhra' || compact === 'gamezonedabhara' || compact === 'gamezonedabra') {
    return 'Game Zone Dabra';
  }
  return trimmed;
}

export const DEFAULT_SITE_CONFIG = {
  welcomePrefix: 'Welcome To ',
  brandHighlight: 'Game Zone Dabra',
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
    customBody: 'AdSense ca-pub-4868529078599636 ready. Configure a Slot ID or custom sponsor.',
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
  let editingGameId = null;

  function getSiteConfig() {
    return siteConfig;
  }

  function applySiteConfigToDom() {
    const prefixEl = document.getElementById('welcome-prefix');
    const brandEl = document.getElementById('gamezone-text');
    const aboutEl = document.getElementById('about-text');
    const footerEl = document.getElementById('footer-copyright-text');

    const normalizedPrefix = `${String(siteConfig.welcomePrefix || DEFAULT_SITE_CONFIG.welcomePrefix).trim()} `;
    const normalizedBrand = normalizeBrandDisplay(siteConfig.brandHighlight);

    if (prefixEl) prefixEl.textContent = normalizedPrefix;
    if (brandEl) brandEl.textContent = normalizedBrand;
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
          openInlineEditor('ads', slot.slotId);
        });
      }
    });
  }

  async function loadPublicFirestoreData() {
    try {
      const cfgSnap = await ctx.getDoc(ctx.doc(ctx.db, 'siteConfig', 'main'));
      if (cfgSnap.exists()) {
        const data = cfgSnap.data();
        siteConfig = {
          ...DEFAULT_SITE_CONFIG,
          ...data,
          welcomePrefix: `${String(data.welcomePrefix || DEFAULT_SITE_CONFIG.welcomePrefix).trim()} `,
          brandHighlight: normalizeBrandDisplay(data.brandHighlight),
        };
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
      console.warn('Could not fetch games from Firebase:', err?.message || err);
    }

    applySiteConfigToDom();
    renderAdSlots();
    ctx.rebuildCatalogFromSources(firestoreGamesById, { loaded: true });
  }

  function showEditorFeedback(message, type = 'success') {
    const el = document.getElementById('inlineEditorFeedback');
    if (!el) return;
    el.textContent = message;
    el.className = `owner-dash-feedback ${type}`;
  }

  function formatSaveErrorMessage(err, fallback) {
    const raw = err instanceof Error ? err.message : String(err || '');
    const lower = raw.toLowerCase();
    if (lower.includes('permission') || lower.includes('insufficient')) {
      return 'Permission denied. Make sure your account has role "owner" in Firebase and a verified email.';
    }
    if (lower.includes('quota')) {
      return 'Daily database quota exceeded. Please try again tomorrow.';
    }
    if (lower.includes('offline') || lower.includes('network')) {
      return 'Network error. Please check your connection and try again.';
    }
    return fallback;
  }

  function clearEditorFeedback() {
    const el = document.getElementById('inlineEditorFeedback');
    if (!el) return;
    el.textContent = '';
    el.className = 'owner-dash-feedback';
  }

  function closeInlineEditor() {
    editingGameId = null;
    ctx.hideAllPlaces();
    const allGamesPlace = document.getElementById('all-games-place');
    if (allGamesPlace) allGamesPlace.style.display = 'block';
  }

  function openInlineEditor(mode = 'site', targetId = null) {
    const user = ctx.auth.currentUser;
    if (!isVerifiedOwner(user)) return;

    const container = document.getElementById('place-for-owner-dashboard');
    if (!container) return;

    ctx.hideAllPlaces();
    container.style.display = 'block';

    if (mode === 'games') {
      editingGameId = targetId || '__new__';
      renderGameEditor(container);
    } else if (mode === 'ads') {
      renderAdSlotEditor(container, targetId);
    } else {
      renderSiteEditor(container);
    }

    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderSiteEditor(container) {
    container.innerHTML = `
      <div class="owner-dashboard">
        <div class="owner-dash-header">
          <div>
            <h2>Edit Site Content</h2>
          </div>
          <div class="owner-actions-row" style="margin-top:0;">
            <button type="button" class="owner-secondary-btn" id="inlineEditorBackBtn">Close</button>
          </div>
        </div>
        <div id="inlineEditorFeedback" class="owner-dash-feedback"></div>
        <form id="ownerSiteForm" class="owner-form-grid">
          <div class="owner-field">
            <label for="cfgWelcomePrefix">Welcome Prefix</label>
            <input id="cfgWelcomePrefix" type="text" maxlength="100" required value="${ctx.escapeHtml(siteConfig.welcomePrefix)}">
          </div>
          <div class="owner-field">
            <label for="cfgBrandHighlight">Brand Highlight</label>
            <input id="cfgBrandHighlight" type="text" maxlength="60" required value="${ctx.escapeHtml(normalizeBrandDisplay(siteConfig.brandHighlight))}">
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
            <button type="submit" class="owner-primary-btn">Save Changes</button>
            <button type="button" id="ownerResetSiteBtn" class="owner-secondary-btn">Reset to Defaults</button>
            <button type="button" id="ownerCancelSiteBtn" class="owner-secondary-btn">Cancel</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById('inlineEditorBackBtn')?.addEventListener('click', closeInlineEditor);
    document.getElementById('ownerCancelSiteBtn')?.addEventListener('click', closeInlineEditor);
    document.getElementById('ownerResetSiteBtn')?.addEventListener('click', () => {
      siteConfig = { ...DEFAULT_SITE_CONFIG };
      renderSiteEditor(container);
    });

    document.getElementById('ownerSiteForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearEditorFeedback();
      const user = ctx.auth.currentUser;
      if (!isVerifiedOwner(user)) return;

      const rawPrefix = document.getElementById('cfgWelcomePrefix').value.trim();
      const payload = {
        welcomePrefix: `${rawPrefix || DEFAULT_SITE_CONFIG.welcomePrefix.trim()} `.slice(0, 100),
        brandHighlight: normalizeBrandDisplay(document.getElementById('cfgBrandHighlight').value).slice(0, 60),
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
        showEditorFeedback('Site content saved.', 'success');
      } catch (err) {
        try {
          ctx.handleFirestoreError(err, ctx.OperationType.WRITE, 'siteConfig/main');
        } catch {
          showEditorFeedback(formatSaveErrorMessage(err, 'Could not save site content.'), 'error');
        }
      }
    });
  }

  function renderGameEditor(container) {
    const allCatalog = ctx.getAllCatalogForOwner();
    const isNew = editingGameId === '__new__';
    const editingGame = isNew
      ? {
          id: '',
          title: '',
          description: '',
          pc: '',
          siteUrl: '',
          thumbnail: '',
          videoId: '',
          genre: '',
          ageRating: '12',
          isGameZone: false,
          hidden: false,
        }
      : allCatalog.find((g) => g.id === editingGameId) || {
          id: '',
          title: '',
          description: '',
          pc: '',
          siteUrl: '',
          thumbnail: '',
          videoId: '',
          genre: '',
          ageRating: '12',
          isGameZone: false,
          hidden: false,
        };

    const selectedPlatforms = parseSelectedPlatforms(editingGame.pc);
    const platformCheckboxesHtml = PLATFORM_OPTIONS.map((platform, idx) => {
      const isChecked = selectedPlatforms.includes(platform);
      const id = `ogPlatform_${idx}`;
      return `
        <label class="platform-checkbox-option" for="${id}">
          <input id="${id}" type="checkbox" class="og-platform-checkbox" value="${ctx.escapeHtml(platform)}" ${isChecked ? 'checked' : ''}>
          <span>${ctx.escapeHtml(platform)}</span>
        </label>
      `;
    }).join('');

    const initialSelectedText = selectedPlatforms.length > 0
      ? selectedPlatforms.join(', ')
      : 'No platform selected';

    container.innerHTML = `
      <div class="owner-dashboard">
        <div class="owner-dash-header">
          <div>
            <h2>${isNew ? 'Add Game' : `Edit Game: ${ctx.escapeHtml(editingGame.title)}`}</h2>
          </div>
          <div class="owner-actions-row" style="margin-top:0;">
            <button type="button" class="owner-secondary-btn" id="inlineEditorBackBtn">Close</button>
          </div>
        </div>
        <div id="inlineEditorFeedback" class="owner-dash-feedback"></div>
        <form id="ownerGameForm" class="owner-form-grid">
          <div class="owner-field">
            <label for="ogTitle">Game Title *</label>
            <input id="ogTitle" type="text" maxlength="120" required value="${ctx.escapeHtml(editingGame.title)}">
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
          <div class="owner-field owner-form-full">
            <label>Platform</label>
            <div class="platform-checkbox-group" role="group" aria-label="Select platforms">
              ${platformCheckboxesHtml}
            </div>
            <div class="platform-selected-display" id="ogPlatformPreview">Selected: <span>${ctx.escapeHtml(initialSelectedText)}</span></div>
            <input id="ogPc" type="hidden" value="${ctx.escapeHtml(formatSelectedPlatforms(selectedPlatforms))}">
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
          <div class="owner-field owner-form-full" style="display:flex;align-items:center;gap:22px;flex-wrap:wrap;padding-top:6px;">
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input id="ogIsGameZone" type="checkbox" style="width:auto;" ${editingGame.isGameZone === true ? 'checked' : ''}>
              In Game Zone Games
            </label>
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input id="ogHidden" type="checkbox" style="width:auto;" ${editingGame.hidden === true ? 'checked' : ''}>
              Hide from visitors
            </label>
          </div>
          <div class="owner-actions-row owner-form-full">
            <button type="submit" class="owner-primary-btn">Save Game</button>
            <button type="button" id="ogCancelBtn" class="owner-secondary-btn">Cancel</button>
            ${!isNew && editingGame.fromFirestore ? `<button type="button" id="ogDeleteBtn" class="owner-mini-btn danger" style="padding:10px 14px;">Delete Game</button>` : ''}
          </div>
        </form>
      </div>
    `;

    document.getElementById('inlineEditorBackBtn')?.addEventListener('click', closeInlineEditor);
    document.getElementById('ogCancelBtn')?.addEventListener('click', closeInlineEditor);

    const platformInputs = container.querySelectorAll('.og-platform-checkbox');
    const platformPreview = container.querySelector('#ogPlatformPreview span');
    const hiddenPcInput = document.getElementById('ogPc');

    function syncSelectedPlatformsUI() {
      const checked = Array.from(platformInputs)
        .filter((el) => el.checked)
        .map((el) => el.value);
      if (platformPreview) {
        platformPreview.textContent = checked.length > 0 ? checked.join(', ') : 'No platform selected';
      }
      if (hiddenPcInput) {
        hiddenPcInput.value = formatSelectedPlatforms(checked);
      }
    }

    platformInputs.forEach((checkbox) => {
      checkbox.addEventListener('change', syncSelectedPlatformsUI);
    });
    syncSelectedPlatformsUI();

    document.getElementById('ogDeleteBtn')?.addEventListener('click', async () => {
      if (!editingGameId || editingGameId === '__new__') return;
      clearEditorFeedback();
      try {
        await ctx.deleteDoc(ctx.doc(ctx.db, 'games', editingGameId));
        firestoreGamesById.delete(editingGameId);
        ctx.rebuildCatalogFromSources(firestoreGamesById);
        closeInlineEditor();
      } catch (err) {
        try {
          ctx.handleFirestoreError(err, ctx.OperationType.DELETE, `games/${editingGameId}`);
        } catch {
          showEditorFeedback(formatSaveErrorMessage(err, 'Could not delete game.'), 'error');
        }
      }
    });

    document.getElementById('ownerGameForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearEditorFeedback();
      const user = ctx.auth.currentUser;
      if (!isVerifiedOwner(user)) return;

      const title = document.getElementById('ogTitle').value.trim().slice(0, 120);
      const description = document.getElementById('ogDesc').value.trim().slice(0, 1000);
      const checkedPlatforms = Array.from(platformInputs)
        .filter((el) => el.checked)
        .map((el) => el.value);
      const pc = formatSelectedPlatforms(checkedPlatforms).slice(0, 160);
      const rawSite = document.getElementById('ogSiteUrl').value.trim();
      const siteUrl = rawSite ? ctx.normalizeSiteUrl(rawSite).slice(0, 500) : '';
      const thumbnail = document.getElementById('ogThumb').value.trim().slice(0, 1000);
      const videoId = ctx.extractYouTubeId(document.getElementById('ogVideo').value.trim()).slice(0, 32);
      const genre = document.getElementById('ogGenre').value.trim().slice(0, 160);
      const ageRating = document.getElementById('ogAge').value.trim().slice(0, 16) || '12';
      const isGameZone = document.getElementById('ogIsGameZone').checked;
      const hidden = document.getElementById('ogHidden').checked;

      if (!title || !description) {
        showEditorFeedback('Game title and description are required.', 'error');
        return;
      }

      const targetId = isNew ? slugifyGameId(title) : editingGameId;
      const docRef = ctx.doc(ctx.db, 'games', targetId);
      let isUpdateOp = Boolean(firestoreGamesById.has(targetId));

      try {
        if (!isUpdateOp) {
          const snap = await ctx.getDoc(docRef);
          if (snap.exists()) {
            isUpdateOp = true;
            firestoreGamesById.set(targetId, { ...snap.data(), id: targetId, fromFirestore: true });
          }
        }

        const ALLOWED_GAME_KEYS = new Set([
          'id', 'title', 'description', 'pc', 'siteUrl', 'thumbnail',
          'videoId', 'genre', 'ageRating', 'isGameZone', 'hidden',
          'updatedBy', 'createdAt', 'updatedAt', 'fromFirestore',
        ]);
        const existingFs = firestoreGamesById.get(targetId);
        const hasLegacyOrMissing =
          !existingFs ||
          !existingFs.id ||
          !existingFs.createdAt ||
          Object.keys(existingFs).some((k) => !ALLOWED_GAME_KEYS.has(k));

        if (isUpdateOp && existingFs && !hasLegacyOrMissing) {
          const patch = {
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
          };
          await ctx.updateDoc(docRef, patch);
          firestoreGamesById.set(targetId, {
            ...existingFs,
            ...patch,
            id: targetId,
            fromFirestore: true,
          });
        } else {
          const preservedCreatedAt =
            isUpdateOp && existingFs && existingFs.createdAt
              ? existingFs.createdAt
              : ctx.serverTimestamp();
          const fullPayload = {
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
            createdAt: preservedCreatedAt,
            updatedAt: ctx.serverTimestamp(),
          };
          await ctx.setDoc(docRef, fullPayload);
          let savedData = fullPayload;
          try {
            const fresh = await ctx.getDoc(docRef);
            if (fresh.exists()) {
              savedData = fresh.data();
            }
          } catch {
            // Keep optimistic payload if re-read fails after a successful write
          }
          firestoreGamesById.set(targetId, {
            ...savedData,
            id: targetId,
            fromFirestore: true,
          });
        }

        ctx.rebuildCatalogFromSources(firestoreGamesById);
        showEditorFeedback(`Saved "${title}".`, 'success');
        setTimeout(() => {
          closeInlineEditor();
        }, 450);
      } catch (err) {
        try {
          ctx.handleFirestoreError(
            err,
            isUpdateOp ? ctx.OperationType.UPDATE : ctx.OperationType.CREATE,
            `games/${targetId}`
          );
        } catch {
          showEditorFeedback(formatSaveErrorMessage(err, 'Could not save game.'), 'error');
        }
      }
    });
  }

  function renderAdSlotEditor(container, slotId) {
    const slot = adSlots[slotId] || Object.values(adSlots)[0];
    if (!slot) return;

    container.innerHTML = `
      <div class="owner-dashboard">
        <div class="owner-dash-header">
          <div>
            <h2>Edit Ad Slot: ${ctx.escapeHtml(slot.label)}</h2>
          </div>
          <div class="owner-actions-row" style="margin-top:0;">
            <button type="button" class="owner-secondary-btn" id="inlineEditorBackBtn">Close</button>
          </div>
        </div>
        <div id="inlineEditorFeedback" class="owner-dash-feedback"></div>
        <form class="owner-form-grid" id="ownerAdForm" data-slot="${ctx.escapeHtml(slot.slotId)}">
          <div class="owner-field owner-form-full" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input type="checkbox" id="adEnabledInput" style="width:auto;" ${slot.enabled ? 'checked' : ''}>
              Enabled
            </label>
          </div>
          <div class="owner-field">
            <label for="adLabelInput">Slot Label</label>
            <input type="text" id="adLabelInput" maxlength="80" required value="${ctx.escapeHtml(slot.label)}">
          </div>
          <div class="owner-field">
            <label for="adSlotIdInput">Google AdSense Slot ID</label>
            <input type="text" id="adSlotIdInput" maxlength="64" placeholder="e.g. 1234567890" value="${ctx.escapeHtml(slot.adsenseSlotId || '')}">
          </div>
          <div class="owner-field">
            <label for="adHeadlineInput">Custom Headline</label>
            <input type="text" id="adHeadlineInput" maxlength="120" value="${ctx.escapeHtml(slot.customHeadline || '')}">
          </div>
          <div class="owner-field">
            <label for="adCtaInput">Custom CTA Button Label</label>
            <input type="text" id="adCtaInput" maxlength="50" value="${ctx.escapeHtml(slot.customCta || '')}">
          </div>
          <div class="owner-field">
            <label for="adBodyInput">Custom Banner Copy</label>
            <input type="text" id="adBodyInput" maxlength="280" value="${ctx.escapeHtml(slot.customBody || '')}">
          </div>
          <div class="owner-field">
            <label for="adUrlInput">Custom Destination URL</label>
            <input type="text" id="adUrlInput" maxlength="500" placeholder="https://..." value="${ctx.escapeHtml(slot.customUrl || '')}">
          </div>
          <div class="owner-actions-row owner-form-full">
            <button type="submit" class="owner-primary-btn">Save Ad Slot</button>
            <button type="button" id="adCancelBtn" class="owner-secondary-btn">Cancel</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById('inlineEditorBackBtn')?.addEventListener('click', closeInlineEditor);
    document.getElementById('adCancelBtn')?.addEventListener('click', closeInlineEditor);

    document.getElementById('ownerAdForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearEditorFeedback();
      const user = ctx.auth.currentUser;
      if (!isVerifiedOwner(user)) return;

      const payload = {
        slotId: slot.slotId,
        label: document.getElementById('adLabelInput').value.trim().slice(0, 80) || slot.slotId,
        enabled: document.getElementById('adEnabledInput').checked,
        adsenseSlotId: document.getElementById('adSlotIdInput').value.trim().slice(0, 64),
        customHeadline: document.getElementById('adHeadlineInput').value.trim().slice(0, 120),
        customBody: document.getElementById('adBodyInput').value.trim().slice(0, 280),
        customCta: document.getElementById('adCtaInput').value.trim().slice(0, 50),
        customUrl: document.getElementById('adUrlInput').value.trim().slice(0, 500),
        updatedBy: user.uid,
        updatedAt: ctx.serverTimestamp(),
      };

      try {
        await ctx.setDoc(ctx.doc(ctx.db, 'adSlots', slot.slotId), payload);
        adSlots[slot.slotId] = { ...adSlots[slot.slotId], ...payload };
        renderAdSlots();
        showEditorFeedback(`Saved "${payload.label}".`, 'success');
      } catch (err) {
        try {
          ctx.handleFirestoreError(err, ctx.OperationType.WRITE, `adSlots/${slot.slotId}`);
        } catch {
          showEditorFeedback(formatSaveErrorMessage(err, 'Could not save ad slot.'), 'error');
        }
      }
    });
  }

  return {
    getSiteConfig,
    applySiteConfigToDom,
    renderAdSlots,
    loadPublicFirestoreData,
    setCurrentUserRole: setActiveUserRole,
    getCurrentUserRole: getActiveUserRole,
    openOwnerDashboard: openInlineEditor,
    openInlineEditor,
  };
}
