let lampInitialized = false;
let lampLit = true; // Default to powered ON gaming rig so the gamer immediately sees the red and green lights
let animFrameId = null;
let currentAuthMode = 'login';
let deps = null;
let pendingFeedback = null;

function createOverlayMarkup() {
  let overlay = document.getElementById('lampAuthOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'lampAuthOverlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <!-- Dual-tone blurred red & green ambient room light -->
    <div class="ambient-room">
      <div class="glow-orb red-blur"></div>
      <div class="glow-orb green-blur"></div>
      <div class="glow-orb under-desk-blur"></div>
      <div class="ambient-grid"></div>
    </div>

    <!-- Cyber sparks & RGB dust canvas -->
    <canvas id="lampParticles"></canvas>

    <button type="button" class="lamp-back-btn" id="lampBackBtn" aria-label="Back to GameZone">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 12H5M12 19l-7-7 7-7"/>
      </svg>
      <span>Back to GameZone</span>
    </button>

    <main class="stage">
      <!-- Left: Interactive Gaming PC Rig -->
      <section class="pc-rig-container" id="pcRigContainer">
        <!-- Desk Surface with LED Edge Strip -->
        <div class="desk-mat">
          <div class="mat-led-strip"></div>
        </div>

        <!-- Gaming PC Tower Chassis -->
        <div class="gaming-pc" id="gamingPcChassis" title="Click Power Button or PC Case to toggle rig power">
          <!-- Top I/O Panel -->
          <div class="pc-top-panel">
            <button type="button" class="pc-power-btn" id="pcPowerBtn" title="Power On / Boot Rig" aria-label="Power Button">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path>
                <line x1="12" y1="2" x2="12" y2="12"></line>
              </svg>
            </button>
            <div class="pc-top-mesh"></div>
            <div class="pc-io-ports">
              <span class="io-port"></span>
              <span class="io-port"></span>
              <span class="io-jack red"></span>
              <span class="io-jack green"></span>
            </div>
          </div>

          <div class="pc-body">
            <!-- Front Panel with 3 Triple RGB Intake Fans -->
            <div class="pc-front-panel">
              <div class="front-grille">
                <!-- Fan 1: Vibrant Red Ring -->
                <div class="rgb-fan fan-top" data-accent="red">
                  <div class="fan-glow-ring red-ring"></div>
                  <div class="fan-blades"></div>
                  <div class="fan-hub"></div>
                </div>
                <!-- Fan 2: Vibrant Green Ring -->
                <div class="rgb-fan fan-mid" data-accent="green">
                  <div class="fan-glow-ring green-ring"></div>
                  <div class="fan-blades"></div>
                  <div class="fan-hub"></div>
                </div>
                <!-- Fan 3: Dual Red / Green Sync Ring -->
                <div class="rgb-fan fan-bot" data-accent="dual">
                  <div class="fan-glow-ring dual-ring"></div>
                  <div class="fan-blades"></div>
                  <div class="fan-hub"></div>
                </div>
              </div>
              <div class="front-rgb-slash"></div>
            </div>

            <!-- Tempered Glass Window with Liquid Cooling & Components -->
            <div class="pc-glass-panel">
              <div class="glass-reflection"></div>
              <div class="internal-hardware">
                <!-- Motherboard & Liquid Cooler -->
                <div class="mobo-area">
                  <div class="aio-pump">
                    <div class="aio-ring aio-green"></div>
                    <div class="aio-core aio-red"></div>
                  </div>
                  <!-- Liquid Cooling Tubes (Neon Green and Red Coolant) -->
                  <div class="liquid-tubes">
                    <div class="tube tube-green"></div>
                    <div class="tube tube-red"></div>
                  </div>
                  <!-- High-speed RGB RAM -->
                  <div class="ram-slots">
                    <span class="ram-stick ram-red"></span>
                    <span class="ram-stick ram-green"></span>
                  </div>
                </div>

                <!-- RTX Gaming GPU with RGB Backplate -->
                <div class="gpu-unit">
                  <div class="gpu-backplate">
                    <span class="gpu-logo">RTX GAMING</span>
                    <span class="gpu-led-line"></span>
                  </div>
                  <div class="gpu-fans">
                    <span class="gpu-mini-fan"></span>
                    <span class="gpu-mini-fan"></span>
                  </div>
                </div>

                <!-- PSU Shroud with Branding -->
                <div class="psu-shroud">
                  <span class="shroud-badge">GAMEZONE RIG 850W</span>
                  <div class="shroud-led-strip"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Base with Cyber Feet & Underglow -->
          <div class="pc-base">
            <div class="pc-foot left"></div>
            <div class="pc-underglow"></div>
            <div class="pc-foot right"></div>
          </div>
        </div>

        <!-- Interactive Boot Switch -->
        <button type="button" class="rig-boot-hint" id="rigBootHint">
          <span class="boot-icon">⚡</span>
          <span class="boot-label" id="rigBootLabel">RIG ONLINE • CLICK TO TOGGLE</span>
        </button>
      </section>

      <!-- Right: Gaming Monitor Console Auth Card -->
      <section class="login-card" id="lampAuthCard">
        <div class="monitor-bezel-accent"></div>
        <div class="card-header">
          <div class="brand">
            <div class="brand-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="6" width="20" height="12" rx="3"/>
                <path d="M6 12h4m-2-2v4m7-3h.01m3 2h.01"/>
              </svg>
            </div>
            <div class="brand-info">
              <span class="brand-title">GAMEZONE RIG</span>
              <span class="brand-sub">BATTLESTATION CONSOLE</span>
            </div>
          </div>
          <div class="status-pill" id="pcStatusPill">
            <span class="status-dot"></span>
            <span id="lampStatusText">ONLINE</span>
          </div>
        </div>

        <div id="lampAuthBody"></div>
        <div class="monitor-chin"></div>
      </section>
    </main>
  `;

  return overlay;
}

function showFeedback(message, type = 'error') {
  const el = document.getElementById('lampAuthFeedback');
  if (!el) return;
  el.textContent = message;
  el.className = `auth-feedback ${type}`;
}

function clearFeedback() {
  const el = document.getElementById('lampAuthFeedback');
  if (!el) return;
  el.textContent = '';
  el.className = 'auth-feedback';
}

function renderCardContent() {
  const bodyEl = document.getElementById('lampAuthBody');
  if (!bodyEl || !deps) return;

  const user = deps.auth.currentUser;

  if (user) {
    const safeName = (user.displayName || 'Player').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));

    bodyEl.innerHTML = `
      <div class="console-greet">
        <h1>
          Player Connected.
          <span>You’re ready to game.</span>
        </h1>
      </div>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <div class="signed-in-panel">
        <div class="signed-in-email">
          <div class="player-avatar-mini">🎮</div>
          <div class="player-info-text">
            <strong>${safeName}</strong>
          </div>
        </div>
        <button type="button" class="btn-submit" id="lampGoSiteBtn">
          <span>Back to GameZone</span>
          <span>→</span>
        </button>
        <button type="button" class="btn-secondary" id="lampSignOutBtn">Sign Out</button>
      </div>
    `;

    document.getElementById('lampGoSiteBtn')?.addEventListener('click', () => {
      closeAuthLamp();
    });

    document.getElementById('lampSignOutBtn')?.addEventListener('click', async () => {
      try {
        await deps.signOut(deps.auth);
        renderCardContent();
      } catch (err) {
        console.error('Sign out error:', err);
      }
    });
    return;
  }

  const tabsHtml = currentAuthMode !== 'forgot'
    ? `
      <div class="auth-mode-tabs auth-mode-tabs-2" role="tablist">
        <button type="button" class="auth-mode-tab ${currentAuthMode === 'login' ? 'active' : ''}" data-mode="login">
          <span>Login</span>
        </button>
        <button type="button" class="auth-mode-tab ${currentAuthMode === 'signup' ? 'active' : ''}" data-mode="signup">
          <span>Sign Up</span>
        </button>
      </div>
    `
    : '';

  if (currentAuthMode === 'login') {
    bodyEl.innerHTML = `
      ${tabsHtml}
      <div class="console-greet">
        <h1>
          Boot Into GameZone.
          <span>Rig initialized & ready.</span>
        </h1>
      </div>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <form id="lampLoginForm">
        <div class="field">
          <label for="lampLoginEmail">EMAIL ADDRESS</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            <input id="lampLoginEmail" type="email" placeholder="gamer@gamezone.com" required autocomplete="email" />
          </div>
        </div>

        <div class="field">
          <label for="lampLoginPassword">PASSWORD</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <input id="lampLoginPassword" type="password" placeholder="••••••••••" required autocomplete="current-password" />
            <button type="button" class="toggle-pass" data-target="lampLoginPassword" aria-label="Show password">👁</button>
          </div>
        </div>

        <div class="row-options">
          <label class="switch-label">
            <input type="checkbox" id="lampKeepSignedIn" checked />
            <span class="switch-track"></span>
            <span>Keep me signed in</span>
          </label>
          <button type="button" class="forgot-link" id="lampToForgotBtn">Forgot password?</button>
        </div>

        <button type="submit" class="btn-submit" id="lampSubmitBtn">
          <span>Power On & Sign In</span>
          <span>→</span>
        </button>

        <div class="divider"><span>OR QUICK CONNECT WITH</span></div>

        <button type="button" class="btn-google" id="lampGoogleBtn">
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
          </svg>
          <span>Continue with Google</span>
        </button>

        <p class="card-footer">
          New player? <button type="button" id="lampToSignupBtn">Create Rig Profile</button>
        </p>
      </form>
    `;
  } else if (currentAuthMode === 'signup') {
    bodyEl.innerHTML = `
      ${tabsHtml}
      <div class="console-greet">
        <h1>
          Create Player Rig.
          <span>Step into the battle arena.</span>
        </h1>
      </div>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <form id="lampSignupForm">
        <div class="field">
          <label for="lampSignupUsername">GAMER HANDLE / NAME</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <input id="lampSignupUsername" type="text" placeholder="CyberStriker" required minlength="2" autocomplete="nickname" />
          </div>
        </div>

        <div class="field">
          <label for="lampSignupEmail">EMAIL ADDRESS</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            <input id="lampSignupEmail" type="email" placeholder="you@gamezone.com" required autocomplete="email" />
          </div>
        </div>

        <div class="field">
          <label for="lampSignupPassword">RIG PASSWORD</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <input id="lampSignupPassword" type="password" placeholder="At least 6 characters" required minlength="6" autocomplete="new-password" />
            <button type="button" class="toggle-pass" data-target="lampSignupPassword" aria-label="Show password">👁</button>
          </div>
        </div>

        <button type="submit" class="btn-submit" id="lampSubmitBtn">
          <span>Create Account & Play</span>
          <span>→</span>
        </button>

        <div class="divider"><span>OR QUICK CONNECT WITH</span></div>

        <button type="button" class="btn-google" id="lampGoogleBtn">
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
          </svg>
          <span>Continue with Google</span>
        </button>

        <p class="card-footer">
          Already an active player? <button type="button" id="lampToLoginBtn">Sign In</button>
        </p>
      </form>
    `;
  } else {
    bodyEl.innerHTML = `
      <div class="console-greet">
        <h1>
          Recover Rig Access.
          <span>We’ll send a secure password reset link.</span>
        </h1>
      </div>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <form id="lampForgotForm">
        <div class="field">
          <label for="lampForgotEmail">YOUR REGISTERED EMAIL</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            <input id="lampForgotEmail" type="email" placeholder="gamer@gamezone.com" required autocomplete="email" />
          </div>
        </div>

        <button type="submit" class="btn-submit" id="lampSubmitBtn">
          <span>Send Recovery Email</span>
          <span>→</span>
        </button>

        <p class="card-footer">
          Remembered your password? <button type="button" id="lampToLoginBtn">Return to Sign In</button>
        </p>
      </form>
    `;
  }

  wireCardEvents();
  if (pendingFeedback) {
    showFeedback(pendingFeedback.message, pendingFeedback.type);
    pendingFeedback = null;
  }
}

function wireCardEvents() {
  document.querySelectorAll('#lampAuthOverlay .auth-mode-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentAuthMode = btn.getAttribute('data-mode') || 'login';
      clearFeedback();
      renderCardContent();
    });
  });

  document.querySelectorAll('#lampAuthOverlay .toggle-pass').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = targetId ? document.getElementById(targetId) : null;
      if (input) {
        input.type = input.type === 'password' ? 'text' : 'password';
      }
    });
  });

  document.getElementById('lampToForgotBtn')?.addEventListener('click', () => {
    currentAuthMode = 'forgot';
    renderCardContent();
  });

  document.getElementById('lampToSignupBtn')?.addEventListener('click', () => {
    currentAuthMode = 'signup';
    renderCardContent();
  });

  document.getElementById('lampToLoginBtn')?.addEventListener('click', () => {
    currentAuthMode = 'login';
    renderCardContent();
  });

  const googleBtn = document.getElementById('lampGoogleBtn');
  if (googleBtn) {
    googleBtn.addEventListener('click', async () => {
      clearFeedback();
      googleBtn.disabled = true;
      try {
        const provider = new deps.GoogleAuthProvider();
        const result = await deps.signInWithPopup(deps.auth, provider);
        const user = result.user;

        const userPath = `users/${user.uid}`;
        const userRef = deps.doc(deps.db, 'users', user.uid);
        const safeUsername = deps.capitalizeFirstLetter(
          (user.displayName || user.email?.split('@')[0] || 'Player').trim()
        ).slice(0, 80) || 'Player';
        const safeEmail = (user.email || '').trim().slice(0, 254);

        let existingSnap = null;
        try {
          existingSnap = await deps.getDoc(userRef);
        } catch (fsErr) {
          deps.handleFirestoreError(fsErr, deps.OperationType.GET, userPath);
        }

        const isBootstrapped =
          typeof deps.isOwnerEmail === 'function' &&
          deps.isOwnerEmail(safeEmail) &&
          user.emailVerified === true;
        const defaultRole = isBootstrapped ? 'owner' : 'user';

        if (!existingSnap || !existingSnap.exists()) {
          try {
            await deps.setDoc(userRef, {
              uid: user.uid,
              username: safeUsername,
              email: safeEmail,
              role: defaultRole,
              createdAt: deps.serverTimestamp(),
              updatedAt: deps.serverTimestamp(),
            });
          } catch (fsErr) {
            deps.handleFirestoreError(fsErr, deps.OperationType.CREATE, userPath);
          }
        } else {
          const existingData = existingSnap.data() || {};
          const updatePayload = {
            username: safeUsername,
            email: safeEmail,
            updatedAt: deps.serverTimestamp(),
          };
          if (!existingData.role || (isBootstrapped && existingData.role !== 'owner')) {
            updatePayload.role = defaultRole;
          }
          try {
            await deps.updateDoc(userRef, updatePayload);
          } catch (fsErr) {
            deps.handleFirestoreError(fsErr, deps.OperationType.UPDATE, userPath);
          }
        }
        closeAuthLamp();
      } catch (error) {
        console.error('Google sign-in error:', error);
        showFeedback(error.message || 'Google sign-in failed.');
      } finally {
        googleBtn.disabled = false;
      }
    });
  }

  const loginForm = document.getElementById('lampLoginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearFeedback();
      const email = document.getElementById('lampLoginEmail').value.trim();
      const password = document.getElementById('lampLoginPassword').value;
      const keepSignedIn = document.getElementById('lampKeepSignedIn')?.checked ?? true;
      const submitBtn = document.getElementById('lampSubmitBtn');

      if (submitBtn) submitBtn.disabled = true;
      try {
        if (deps.setPersistence && deps.browserLocalPersistence && deps.browserSessionPersistence) {
          await deps.setPersistence(
            deps.auth,
            keepSignedIn ? deps.browserLocalPersistence : deps.browserSessionPersistence
          );
        }
        await deps.signInWithEmailAndPassword(deps.auth, email, password);
        showFeedback('Rig connected! Welcome to Game Zone Dabra...', 'success');
        setTimeout(() => {
          closeAuthLamp();
        }, 650);
      } catch (error) {
        console.error('Login error:', error.code, error.message);
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
          showFeedback('Incorrect email or password. Please try again.');
        } else {
          showFeedback(error.message || 'Login failed.');
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const signupForm = document.getElementById('lampSignupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearFeedback();
      const username = document.getElementById('lampSignupUsername').value.trim();
      const email = document.getElementById('lampSignupEmail').value.trim();
      const password = document.getElementById('lampSignupPassword').value;
      const submitBtn = document.getElementById('lampSubmitBtn');

      if (typeof deps.isOwnerEmail === 'function' && deps.isOwnerEmail(email)) {
        showFeedback('That email is already registered. Please sign in instead.');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      try {
        const userCredential = await deps.createUserWithEmailAndPassword(deps.auth, email, password);
        const user = userCredential.user;
        const safeUsername = deps.capitalizeFirstLetter(username).slice(0, 80) || 'Player';
        const safeEmail = (user.email || email).trim().slice(0, 254);
        await deps.updateProfile(user, { displayName: safeUsername });
        const userPath = `users/${user.uid}`;
        try {
          await deps.setDoc(deps.doc(deps.db, 'users', user.uid), {
            uid: user.uid,
            username: safeUsername,
            email: safeEmail,
            role: 'user',
            createdAt: deps.serverTimestamp(),
            updatedAt: deps.serverTimestamp(),
          });
        } catch (fsErr) {
          deps.handleFirestoreError(fsErr, deps.OperationType.CREATE, userPath);
        }
        deps.sendEmailVerification(user).catch(() => {});
        showFeedback('Player account created! Welcome to GameZone.', 'success');
        setTimeout(() => {
          closeAuthLamp();
        }, 900);
      } catch (error) {
        console.error('Signup error:', error.code, error.message);
        if (error.code === 'auth/email-already-in-use') {
          showFeedback('That email is already registered. Try logging in instead.');
        } else if (error.code === 'auth/weak-password') {
          showFeedback('Password must be at least 6 characters.');
        } else {
          showFeedback(error.message || 'Could not create account.');
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const forgotForm = document.getElementById('lampForgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearFeedback();
      const email = document.getElementById('lampForgotEmail').value.trim();
      const submitBtn = document.getElementById('lampSubmitBtn');

      if (submitBtn) submitBtn.disabled = true;
      try {
        await deps.sendPasswordResetEmail(deps.auth, email);
        showFeedback('Password reset link sent! Check your inbox.', 'success');
      } catch (error) {
        console.error('Password reset error:', error.code, error.message);
        showFeedback(error.message || 'Failed to send reset link.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
}

function setupLampPhysicsAndParticles() {
  const overlay = document.getElementById('lampAuthOverlay');
  const pcPowerBtn = document.getElementById('pcPowerBtn');
  const rigBootHint = document.getElementById('rigBootHint');
  const rigBootLabel = document.getElementById('rigBootLabel');
  const gamingPcChassis = document.getElementById('gamingPcChassis');
  const pcStatusText = document.getElementById('lampStatusText');
  const pCanvas = document.getElementById('lampParticles');
  const pCtx = pCanvas.getContext('2d');

  function setLit(nextLit) {
    lampLit = Boolean(nextLit);
    overlay.classList.toggle('lit', lampLit);
    if (rigBootLabel) {
      rigBootLabel.textContent = lampLit ? 'RIG ONLINE • CLICK TO TOGGLE' : 'RIG STANDBY • CLICK TO POWER ON';
    }
    if (pcStatusText) {
      pcStatusText.textContent = lampLit ? 'ONLINE' : 'STANDBY';
    }
    if (pcPowerBtn) {
      pcPowerBtn.classList.toggle('active', lampLit);
    }
  }

  function togglePower() {
    setLit(!lampLit);
  }

  // Set initial lit state
  setLit(true);

  pcPowerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePower();
  });

  rigBootHint?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePower();
  });

  gamingPcChassis?.addEventListener('click', (e) => {
    // If not clicking a button directly, toggle power
    if (!e.target.closest('button')) {
      togglePower();
    }
  });

  document.getElementById('lampBackBtn')?.addEventListener('click', closeAuthLamp);

  // Subtle 3D tilt tracking for mouse on gaming rig
  window.addEventListener('mousemove', (e) => {
    if (!overlay.classList.contains('open') || !gamingPcChassis) return;
    const normX = (e.clientX / window.innerWidth - 0.5) * 2;
    const normY = (e.clientY / window.innerHeight - 0.5) * 2;
    gamingPcChassis.style.transform = `perspective(1000px) rotateY(${normX * 6}deg) rotateX(${-normY * 4}deg)`;
  });

  // Cyber Sparks & Floating RGB Embers in Neon Red and Neon Green
  let width = 0;
  let height = 0;
  function resizeParticles() {
    width = pCanvas.width = window.innerWidth;
    height = pCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeParticles);
  resizeParticles();

  // Create dual-colored cyber embers: alternating red (#ff2a5f) and green (#00ff88)
  const particles = Array.from({ length: 42 }, (_, i) => {
    const isRed = i % 2 === 0;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: i < 10 ? Math.random() * 22 + 10 : Math.random() * 2.4 + 1.2,
      isBokeh: i < 10,
      isRed: isRed,
      colorHex: isRed ? '#ff2a5f' : '#00ff88',
      vx: (Math.random() - 0.5) * 0.45,
      vy: -Math.random() * 0.45 - 0.15,
      alpha: Math.random() * 0.45 + 0.15,
      pulseSpeed: Math.random() * 0.03 + 0.015,
      pulseOffset: Math.random() * Math.PI * 2,
    };
  });

  let tick = 0;
  function drawParticles() {
    pCtx.clearRect(0, 0, width, height);
    tick += 0.03;

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -40) p.y = height + 40;
      if (p.x < -40) p.x = width + 40;
      if (p.x > width + 40) p.x = -40;

      const dynamicAlpha = lampLit
        ? p.alpha * (0.8 + 0.2 * Math.sin(tick + p.pulseOffset))
        : p.alpha * 0.15;

      pCtx.beginPath();
      pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

      if (p.isBokeh) {
        if (lampLit) {
          pCtx.fillStyle = p.isRed
            ? `rgba(255, 42, 95, ${dynamicAlpha * 0.18})`
            : `rgba(0, 255, 136, ${dynamicAlpha * 0.18})`;
          pCtx.fill();
          pCtx.strokeStyle = p.isRed
            ? `rgba(255, 80, 130, ${dynamicAlpha * 0.25})`
            : `rgba(50, 255, 170, ${dynamicAlpha * 0.25})`;
          pCtx.lineWidth = 1;
          pCtx.stroke();
        } else {
          pCtx.fillStyle = `rgba(255, 255, 255, ${dynamicAlpha * 0.05})`;
          pCtx.fill();
        }
      } else {
        if (lampLit) {
          pCtx.fillStyle = p.isRed
            ? `rgba(255, 70, 110, ${dynamicAlpha * 0.9})`
            : `rgba(40, 255, 160, ${dynamicAlpha * 0.9})`;
          pCtx.shadowColor = p.colorHex;
          pCtx.shadowBlur = 8;
        } else {
          pCtx.fillStyle = `rgba(255, 255, 255, ${dynamicAlpha * 0.25})`;
          pCtx.shadowColor = 'transparent';
          pCtx.shadowBlur = 0;
        }
        pCtx.fill();
        pCtx.shadowBlur = 0;
      }
    }
  }

  function animate() {
    if (!overlay.classList.contains('open')) {
      animFrameId = null;
      return;
    }
    drawParticles();
    animFrameId = requestAnimationFrame(animate);
  }

  overlay._startLoop = () => {
    resizeParticles();
    setLit(true);
    if (!animFrameId) {
      animFrameId = requestAnimationFrame(animate);
    }
  };

  overlay._setLit = setLit;

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('open')) {
      closeAuthLamp();
    }
  });
}

export function initAuthLamp(firebaseDeps) {
  deps = firebaseDeps;
  if (lampInitialized) return;
  lampInitialized = true;
  createOverlayMarkup();
  setupLampPhysicsAndParticles();
}

export function openAuthLamp(mode = 'login') {
  if (!lampInitialized) return;
  currentAuthMode = mode === 'signup' || mode === 'forgot' ? mode : 'login';
  const overlay = document.getElementById('lampAuthOverlay');
  renderCardContent();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  if (typeof overlay._startLoop === 'function') {
    overlay._startLoop();
  }
}

export function closeAuthLamp() {
  const overlay = document.getElementById('lampAuthOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }
}

export function refreshAuthLamp() {
  const overlay = document.getElementById('lampAuthOverlay');
  if (!lampInitialized || !overlay || !overlay.classList.contains('open')) return;
  renderCardContent();
}
