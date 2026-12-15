let lampInitialized = false;
let lampLit = false;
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
    <div class="ambient-room"></div>
    <canvas id="lampParticles"></canvas>
    <button type="button" class="lamp-back-btn" id="lampBackBtn">← Back to GameZone</button>

    <main class="stage">
      <section class="lamp-container" id="lampContainer">
        <div class="light-cone"></div>

        <div class="shade-wrapper" id="shadeWrapper" title="Click or pull the chain to toggle light">
          <div class="finial"></div>
          <div class="shade"></div>
          <div class="shade-bottom-glow"></div>
        </div>

        <div class="stem-upper"></div>
        <div class="stem-collar"></div>

        <div class="tripod">
          <div class="leg left"></div>
          <div class="leg center"></div>
          <div class="leg right"></div>
        </div>
        <div class="floor-shadow"></div>

        <canvas id="chainCanvas" width="160" height="260"></canvas>
        <button type="button" class="pull-hint" id="pullHint">PULL THE CHAIN</button>
      </section>

      <section class="login-card" id="lampAuthCard">
        <div class="card-header">
          <div class="brand">
            <div class="brand-icon">✦</div>
            <span>GAMEZONE STUDIO</span>
          </div>
          <div class="status-pill">
            <span class="status-dot"></span>
            <span id="lampStatusText">LIT</span>
          </div>
        </div>

        <div id="lampAuthBody"></div>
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
  const ownerEmailAddress = deps.ownerEmail || 'rb610883@gmail.com';
  const isOwnerMatch = Boolean(user && typeof deps.isOwnerEmail === 'function' && deps.isOwnerEmail(user.email));
  const isOwner = Boolean(
    user &&
    (typeof deps.isVerifiedOwner === 'function'
      ? deps.isVerifiedOwner(user)
      : isOwnerMatch && user.emailVerified === true)
  );

  if (user) {
    const safeName = (user.displayName || user.email || 'Player').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
    const safeEmail = (user.email || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
    bodyEl.innerHTML = `
      <h1>
        Welcome back.
        <span>${isOwner ? 'Owner Studio unlocked.' : 'You’re already signed in.'}</span>
      </h1>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <div class="signed-in-panel">
        <div class="signed-in-email">
          Signed in as <strong>${safeName}</strong><br>
          <span style="opacity:0.7;font-size:0.82rem;">${safeEmail}</span>
        </div>
        ${isOwnerMatch && !isOwner ? `
        <div style="font-size:0.82rem;color:#fca5a5;margin-bottom:8px;">
          Verify <strong>${ownerEmailAddress}</strong> or sign in with Google to unlock Owner Studio.
        </div>
        <button type="button" class="btn-secondary" id="lampVerifyOwnerBtn">Resend Verification Email</button>` : ''}
        ${isOwner ? `
        <button type="button" class="btn-submit" id="lampGoOwnerBtn">
          <span>Open Owner Dashboard</span>
          <span>→</span>
        </button>` : ''}
        <button type="button" class="${isOwner ? 'btn-secondary' : 'btn-submit'}" id="lampGoProfileBtn">
          <span>Open Player Profile</span>
          <span>→</span>
        </button>
        <button type="button" class="btn-secondary" id="lampSignOutBtn">Sign Out</button>
      </div>
    `;

    document.getElementById('lampVerifyOwnerBtn')?.addEventListener('click', async () => {
      try {
        await deps.sendEmailVerification(user);
        showFeedback(`Verification email sent to ${ownerEmailAddress}.`, 'success');
      } catch (err) {
        showFeedback(err.message || 'Could not send verification email.');
      }
    });

    document.getElementById('lampGoOwnerBtn')?.addEventListener('click', () => {
      closeAuthLamp();
      if (typeof deps.onOpenOwnerDashboard === 'function') {
        deps.onOpenOwnerDashboard();
      }
    });

    document.getElementById('lampGoProfileBtn')?.addEventListener('click', () => {
      closeAuthLamp();
      if (typeof deps.onOpenProfile === 'function') {
        deps.onOpenProfile();
      }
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
      <div class="auth-mode-tabs auth-mode-tabs-3" role="tablist">
        <button type="button" class="auth-mode-tab ${currentAuthMode === 'login' ? 'active' : ''}" data-mode="login">Login</button>
        <button type="button" class="auth-mode-tab ${currentAuthMode === 'signup' ? 'active' : ''}" data-mode="signup">Sign Up</button>
        <button type="button" class="auth-mode-tab ${currentAuthMode === 'owner' ? 'active' : ''}" data-mode="owner">Owner</button>
      </div>
    `
    : '';

  if (currentAuthMode === 'login') {
    bodyEl.innerHTML = `
      ${tabsHtml}
      <h1>
        Welcome back.
        <span>The light’s on for you.</span>
      </h1>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <form id="lampLoginForm">
        <div class="field">
          <label for="lampLoginEmail">EMAIL</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            <input id="lampLoginEmail" type="email" placeholder="you@gamezone.com" required />
          </div>
        </div>

        <div class="field">
          <label for="lampLoginPassword">PASSWORD</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <input id="lampLoginPassword" type="password" placeholder="••••••••••" required />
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
          <span>Sign in</span>
          <span>→</span>
        </button>

        <div class="divider">OR CONTINUE WITH</div>

        <button type="button" class="btn-google" id="lampGoogleBtn">
          <span>Continue with Google</span>
        </button>

        <p class="card-footer">
          New to GameZone? <button type="button" id="lampToSignupBtn">Create an account</button>
        </p>
      </form>
    `;
  } else if (currentAuthMode === 'owner') {
    bodyEl.innerHTML = `
      ${tabsHtml}
      <h1>
        Owner Studio.
        <span>Single owner: ${ownerEmailAddress}</span>
      </h1>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <form id="lampLoginForm">
        <div class="field">
          <label for="lampLoginEmail">OWNER EMAIL</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            <input id="lampLoginEmail" type="email" value="${ownerEmailAddress}" readonly required />
          </div>
        </div>

        <div class="field">
          <label for="lampLoginPassword">PASSWORD</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <input id="lampLoginPassword" type="password" placeholder="••••••••••" required />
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
          <span>Sign in as Owner</span>
          <span>→</span>
        </button>

        <div class="divider">OR SIGN IN WITH GOOGLE</div>

        <button type="button" class="btn-google" id="lampGoogleBtn">
          <span>Continue with Google (Owner)</span>
        </button>

        <p class="card-footer">
          Regular player? <button type="button" id="lampToLoginBtn">Player Sign in</button>
        </p>
      </form>
    `;
  } else if (currentAuthMode === 'signup') {
    bodyEl.innerHTML = `
      ${tabsHtml}
      <h1>
        Join GameZone.
        <span>Step into the arena.</span>
      </h1>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <form id="lampSignupForm">
        <div class="field">
          <label for="lampSignupUsername">PLAYER NAME</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <input id="lampSignupUsername" type="text" placeholder="ShadowBlade" required minlength="2" />
          </div>
        </div>

        <div class="field">
          <label for="lampSignupEmail">EMAIL</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            <input id="lampSignupEmail" type="email" placeholder="you@gmail.com" required />
          </div>
        </div>

        <div class="field">
          <label for="lampSignupPassword">PASSWORD</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <input id="lampSignupPassword" type="password" placeholder="At least 6 characters" required minlength="6" />
            <button type="button" class="toggle-pass" data-target="lampSignupPassword" aria-label="Show password">👁</button>
          </div>
        </div>

        <button type="submit" class="btn-submit" id="lampSubmitBtn">
          <span>Create account</span>
          <span>→</span>
        </button>

        <div class="divider">OR CONTINUE WITH</div>

        <button type="button" class="btn-google" id="lampGoogleBtn">
          <span>Continue with Google</span>
        </button>

        <p class="card-footer">
          Already have an account? <button type="button" id="lampToLoginBtn">Sign in</button>
        </p>
      </form>
    `;
  } else {
    bodyEl.innerHTML = `
      <h1>
        Reset password.
        <span>We’ll send a recovery link.</span>
      </h1>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <form id="lampForgotForm">
        <div class="field">
          <label for="lampForgotEmail">EMAIL</label>
          <div class="input-wrap">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            <input id="lampForgotEmail" type="email" placeholder="you@gamezone.com" required />
          </div>
        </div>

        <button type="submit" class="btn-submit" id="lampSubmitBtn">
          <span>Send reset link</span>
          <span>→</span>
        </button>

        <p class="card-footer">
          Remembered your password? <button type="button" id="lampToLoginBtn">Back to Sign in</button>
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

  const ownerEmailAddress = deps.ownerEmail || 'rb610883@gmail.com';
  const googleBtn = document.getElementById('lampGoogleBtn');
  if (googleBtn) {
    googleBtn.addEventListener('click', async () => {
      clearFeedback();
      googleBtn.disabled = true;
      try {
        const provider = new deps.GoogleAuthProvider();
        if (currentAuthMode === 'owner') {
          provider.setCustomParameters({ login_hint: ownerEmailAddress });
        }
        const result = await deps.signInWithPopup(deps.auth, provider);
        const user = result.user;
        const isOwnerAccount = Boolean(
          typeof deps.isOwnerEmail === 'function' && deps.isOwnerEmail(user?.email)
        );

        if (currentAuthMode === 'owner' && !isOwnerAccount) {
          const msg = `Access denied: Only ${ownerEmailAddress} is the owner of GameZone.`;
          pendingFeedback = { message: msg, type: 'error' };
          await deps.signOut(deps.auth);
          showFeedback(msg);
          return;
        }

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

        if (!existingSnap || !existingSnap.exists()) {
          try {
            await deps.setDoc(userRef, {
              uid: user.uid,
              username: safeUsername,
              email: safeEmail,
              createdAt: deps.serverTimestamp(),
              updatedAt: deps.serverTimestamp(),
            });
          } catch (fsErr) {
            deps.handleFirestoreError(fsErr, deps.OperationType.CREATE, userPath);
          }
        } else {
          try {
            await deps.updateDoc(userRef, {
              username: safeUsername,
              email: safeEmail,
              updatedAt: deps.serverTimestamp(),
            });
          } catch (fsErr) {
            deps.handleFirestoreError(fsErr, deps.OperationType.UPDATE, userPath);
          }
        }
        closeAuthLamp();
        if (currentAuthMode === 'owner' && isOwnerAccount) {
          if (typeof deps.onOpenOwnerDashboard === 'function') {
            deps.onOpenOwnerDashboard();
          }
        }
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

      if (currentAuthMode === 'owner' && !(typeof deps.isOwnerEmail === 'function' && deps.isOwnerEmail(email))) {
        showFeedback(`Access denied: Only ${ownerEmailAddress} is authorized as Owner.`);
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      try {
        if (deps.setPersistence && deps.browserLocalPersistence && deps.browserSessionPersistence) {
          await deps.setPersistence(
            deps.auth,
            keepSignedIn ? deps.browserLocalPersistence : deps.browserSessionPersistence
          );
        }
        const cred = await deps.signInWithEmailAndPassword(deps.auth, email, password);
        const signedInOwner = Boolean(
          typeof deps.isVerifiedOwner === 'function'
            ? deps.isVerifiedOwner(cred.user)
            : (typeof deps.isOwnerEmail === 'function' && deps.isOwnerEmail(cred.user?.email) && cred.user?.emailVerified === true)
        );
        const isOwnerMatch = Boolean(
          typeof deps.isOwnerEmail === 'function' && deps.isOwnerEmail(cred.user?.email)
        );

        if (currentAuthMode === 'owner' && !isOwnerMatch) {
          const msg = `Access denied: Only ${ownerEmailAddress} is authorized as Owner.`;
          pendingFeedback = { message: msg, type: 'error' };
          await deps.signOut(deps.auth);
          showFeedback(msg);
        } else if (isOwnerMatch && !signedInOwner) {
          showFeedback(`Please verify ${ownerEmailAddress} or sign in with Google to unlock Owner Studio.`);
        } else {
          showFeedback(
            signedInOwner ? 'Owner Studio unlocked! Opening dashboard...' : 'Signed in! Returning to GameZone...',
            'success'
          );
          setTimeout(() => {
            closeAuthLamp();
            if (signedInOwner && typeof deps.onOpenOwnerDashboard === 'function') {
              deps.onOpenOwnerDashboard();
            }
          }, 650);
        }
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
        showFeedback(`The address ${ownerEmailAddress} is reserved for the site owner. Use the Owner tab with Google Sign-In.`);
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
            createdAt: deps.serverTimestamp(),
            updatedAt: deps.serverTimestamp(),
          });
        } catch (fsErr) {
          deps.handleFirestoreError(fsErr, deps.OperationType.CREATE, userPath);
        }
        deps.sendEmailVerification(user).catch(() => {});
        showFeedback('Account created! Welcome to GameZone.', 'success');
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
  const pullHint = document.getElementById('pullHint');
  const shadeWrapper = document.getElementById('shadeWrapper');
  const chainCanvas = document.getElementById('chainCanvas');
  const cCtx = chainCanvas.getContext('2d');
  const pCanvas = document.getElementById('lampParticles');
  const pCtx = pCanvas.getContext('2d');

  function setLit(nextLit) {
    lampLit = Boolean(nextLit);
    overlay.classList.toggle('lit', lampLit);
    if (pullHint) {
      pullHint.textContent = lampLit ? 'PULL AGAIN TO DIM' : 'PULL THE CHAIN';
    }
  }

  function toggleLamp() {
    setLit(!lampLit);
  }

  pullHint?.addEventListener('click', toggleLamp);
  shadeWrapper?.addEventListener('click', toggleLamp);

  document.getElementById('lampBackBtn')?.addEventListener('click', closeAuthLamp);

  window.addEventListener('mousemove', (e) => {
    if (!overlay.classList.contains('open') || !shadeWrapper) return;
    const normX = (e.clientX / window.innerWidth - 0.5) * 2;
    const normY = (e.clientY / window.innerHeight - 0.5) * 2;
    shadeWrapper.style.transform = `rotate(${normX * 2.2}deg) translateY(${normY * 2}px)`;
  });

  // Verlet Physics Pull-Chain
  const numNodes = 14;
  const segmentLength = 10;
  const anchor = { x: 20, y: 8 };
  const nodes = Array.from({ length: numNodes }, (_, i) => ({
    x: anchor.x + i * 2.5,
    y: anchor.y + i * segmentLength,
    oldX: anchor.x + i * 2.5,
    oldY: anchor.y + i * segmentLength,
  }));

  let isDragging = false;
  let hasTriggeredPull = false;
  let pointer = { x: 0, y: 0 };

  function getMousePos(evt) {
    const rect = chainCanvas.getBoundingClientRect();
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  function startDrag(e) {
    const pos = getMousePos(e);
    const tip = nodes[nodes.length - 1];
    const dist = Math.hypot(pos.x - tip.x, pos.y - tip.y);
    if (dist < 75 || (pos.x < 100 && pos.y < 230)) {
      isDragging = true;
      hasTriggeredPull = false;
      pointer = pos;
    }
  }

  function moveDrag(e) {
    if (!isDragging) return;
    pointer = getMousePos(e);
    const tip = nodes[nodes.length - 1];
    const pullDistance = tip.y - anchor.y;
    if (pullDistance > 168 && !hasTriggeredPull) {
      hasTriggeredPull = true;
      toggleLamp();
    }
  }

  function endDrag() {
    if (isDragging) {
      const tip = nodes[nodes.length - 1];
      if (!hasTriggeredPull && Math.hypot(pointer.x - tip.x, pointer.y - tip.y) < 65) {
        toggleLamp();
      }
      isDragging = false;
    }
  }

  chainCanvas.addEventListener('mousedown', startDrag);
  window.addEventListener('mousemove', moveDrag);
  window.addEventListener('mouseup', endDrag);

  chainCanvas.addEventListener('touchstart', startDrag, { passive: true });
  window.addEventListener('touchmove', moveDrag, { passive: true });
  window.addEventListener('touchend', endDrag);

  function updateChain() {
    for (let i = 1; i < numNodes; i++) {
      const n = nodes[i];
      const vx = (n.x - n.oldX) * 0.94;
      const vy = (n.y - n.oldY) * 0.94;
      n.oldX = n.x;
      n.oldY = n.y;
      n.x += vx;
      n.y += vy + 0.45;
    }

    if (isDragging) {
      const tip = nodes[numNodes - 1];
      tip.x = Math.max(5, Math.min(145, pointer.x));
      tip.y = Math.max(40, Math.min(225, pointer.y));
    }

    for (let iter = 0; iter < 6; iter++) {
      nodes[0].x = anchor.x;
      nodes[0].y = anchor.y;

      for (let i = 0; i < numNodes - 1; i++) {
        const n1 = nodes[i];
        const n2 = nodes[i + 1];
        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const diff = (segmentLength - dist) / dist;
        const offsetX = dx * diff * 0.5;
        const offsetY = dy * diff * 0.5;

        if (i !== 0) {
          n1.x -= offsetX;
          n1.y -= offsetY;
        }
        if (!(isDragging && i + 1 === numNodes - 1)) {
          n2.x += offsetX;
          n2.y += offsetY;
        }
      }
    }
  }

  function drawChain() {
    cCtx.clearRect(0, 0, chainCanvas.width, chainCanvas.height);

    cCtx.beginPath();
    cCtx.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i < numNodes; i++) {
      cCtx.lineTo(nodes[i].x, nodes[i].y);
    }
    cCtx.strokeStyle = lampLit ? '#f7d399' : '#8c7a6b';
    cCtx.lineWidth = 1.6;
    cCtx.stroke();

    for (let i = 1; i < numNodes - 1; i++) {
      cCtx.beginPath();
      cCtx.arc(nodes[i].x, nodes[i].y, 1.8, 0, Math.PI * 2);
      cCtx.fillStyle = lampLit ? '#ffe6ba' : '#a89482';
      cCtx.fill();
    }

    const tip = nodes[numNodes - 1];
    cCtx.beginPath();
    cCtx.arc(tip.x, tip.y, 4.5, 0, Math.PI * 2);
    cCtx.fillStyle = lampLit ? '#ffcf87' : '#bfa68a';
    cCtx.shadowColor = lampLit ? '#f5b368' : 'transparent';
    cCtx.shadowBlur = lampLit ? 10 : 0;
    cCtx.fill();
    cCtx.shadowBlur = 0;
  }

  let width = 0;
  let height = 0;
  function resizeParticles() {
    width = pCanvas.width = window.innerWidth;
    height = pCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeParticles);
  resizeParticles();

  const particles = Array.from({ length: 34 }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: i < 8 ? Math.random() * 26 + 12 : Math.random() * 2 + 0.8,
    isBokeh: i < 8,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -Math.random() * 0.25 - 0.08,
    alpha: Math.random() * 0.4 + 0.1,
  }));

  function drawParticles() {
    pCtx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -40) p.y = height + 40;
      if (p.x < -40) p.x = width + 40;
      if (p.x > width + 40) p.x = -40;

      pCtx.beginPath();
      pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

      if (p.isBokeh) {
        pCtx.fillStyle = lampLit
          ? `rgba(245, 179, 104, ${p.alpha * 0.22})`
          : `rgba(255, 255, 255, ${p.alpha * 0.04})`;
        pCtx.fill();
        pCtx.strokeStyle = lampLit
          ? `rgba(255, 215, 160, ${p.alpha * 0.28})`
          : `rgba(255, 255, 255, ${p.alpha * 0.06})`;
        pCtx.lineWidth = 1;
        pCtx.stroke();
      } else {
        pCtx.fillStyle = lampLit
          ? `rgba(255, 224, 175, ${p.alpha})`
          : `rgba(255, 255, 255, ${p.alpha * 0.25})`;
        pCtx.fill();
      }
    }
  }

  function animate() {
    if (!overlay.classList.contains('open')) {
      animFrameId = null;
      return;
    }
    updateChain();
    drawChain();
    drawParticles();
    animFrameId = requestAnimationFrame(animate);
  }

  overlay._startLoop = () => {
    resizeParticles();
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
  currentAuthMode = mode;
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

