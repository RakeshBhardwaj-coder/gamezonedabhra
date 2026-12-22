import{initializeApp as e}from"https://www.gstatic.com/firebasejs/11.5.0/firebase-app.js";import{GoogleAuthProvider as t,browserLocalPersistence as n,browserSessionPersistence as r,createUserWithEmailAndPassword as i,getAuth as a,onAuthStateChanged as o,sendEmailVerification as s,sendPasswordResetEmail as c,setPersistence as l,signInWithEmailAndPassword as u,signInWithPopup as d,signOut as f,updateProfile as p}from"https://www.gstatic.com/firebasejs/11.5.0/firebase-auth.js";import{collection as m,deleteDoc as h,doc as g,getDoc as _,getDocFromServer as ee,getDocs as te,getFirestore as ne,limit as re,query as v,serverTimestamp as y,setDoc as b,updateDoc as ie}from"https://www.gstatic.com/firebasejs/11.5.0/firebase-firestore.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var ae={projectId:`gamezonedabhara`,appId:`1:893450050638:web:6fb193ba2d29d845c0771f`,apiKey:`AIzaSyC61AvxL1hr4rObTIddwpbjDsP0GD7ORlE`,authDomain:`gamezonedabhara.firebaseapp.com`,firestoreDatabaseId:`ai-studio-gamezone-2aaf7ab9-aa26-4c27-99b5-f9f8cb6ad1a6`,storageBucket:`gamezonedabhara.firebasestorage.app`,messagingSenderId:`893450050638`,measurementId:``,oAuthClientId:`893450050638-7b4fv26cbggh1t9a50che8nnatokf5gq.apps.googleusercontent.com`,recaptchaSiteKey:``},oe=!1,x=!0,se=null,S=`login`,C=null,ce=null;function le(){let e=document.getElementById(`lampAuthOverlay`);return e||(e=document.createElement(`div`),e.id=`lampAuthOverlay`,e.setAttribute(`aria-hidden`,`true`),document.body.appendChild(e)),e.innerHTML=`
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
  `,e}function w(e,t=`error`){let n=document.getElementById(`lampAuthFeedback`);n&&(n.textContent=e,n.className=`auth-feedback ${t}`)}function ue(){let e=document.getElementById(`lampAuthFeedback`);e&&(e.textContent=``,e.className=`auth-feedback`)}function T(){let e=document.getElementById(`lampAuthBody`);if(!e||!C)return;let t=C.auth.currentUser;if(t){e.innerHTML=`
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
            <strong>${(t.displayName||`Player`).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}</strong>
          </div>
        </div>
        <button type="button" class="btn-submit" id="lampGoSiteBtn">
          <span>Back to GameZone</span>
          <span>→</span>
        </button>
        <button type="button" class="btn-secondary" id="lampSignOutBtn">Sign Out</button>
      </div>
    `,document.getElementById(`lampGoSiteBtn`)?.addEventListener(`click`,()=>{D()}),document.getElementById(`lampSignOutBtn`)?.addEventListener(`click`,async()=>{try{await C.signOut(C.auth),T()}catch(e){console.error(`Sign out error:`,e)}});return}let n=S===`forgot`?``:`
      <div class="auth-mode-tabs auth-mode-tabs-2" role="tablist">
        <button type="button" class="auth-mode-tab ${S===`login`?`active`:``}" data-mode="login">
          <span>Login</span>
        </button>
        <button type="button" class="auth-mode-tab ${S===`signup`?`active`:``}" data-mode="signup">
          <span>Sign Up</span>
        </button>
      </div>
    `;e.innerHTML=S===`login`?`
      ${n}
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
    `:S===`signup`?`
      ${n}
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
    `:`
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
    `,de(),ce&&=(w(ce.message,ce.type),null)}function de(){document.querySelectorAll(`#lampAuthOverlay .auth-mode-tab`).forEach(e=>{e.addEventListener(`click`,()=>{S=e.getAttribute(`data-mode`)||`login`,ue(),T()})}),document.querySelectorAll(`#lampAuthOverlay .toggle-pass`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-target`),n=t?document.getElementById(t):null;n&&(n.type=n.type===`password`?`text`:`password`)})}),document.getElementById(`lampToForgotBtn`)?.addEventListener(`click`,()=>{S=`forgot`,T()}),document.getElementById(`lampToSignupBtn`)?.addEventListener(`click`,()=>{S=`signup`,T()}),document.getElementById(`lampToLoginBtn`)?.addEventListener(`click`,()=>{S=`login`,T()});let e=document.getElementById(`lampGoogleBtn`);e&&e.addEventListener(`click`,async()=>{ue(),e.disabled=!0;try{let e=new C.GoogleAuthProvider,t=(await C.signInWithPopup(C.auth,e)).user,n=`users/${t.uid}`,r=C.doc(C.db,`users`,t.uid),i=C.capitalizeFirstLetter((t.displayName||t.email?.split(`@`)[0]||`Player`).trim()).slice(0,80)||`Player`,a=(t.email||``).trim().slice(0,254),o=null;try{o=await C.getDoc(r)}catch(e){C.handleFirestoreError(e,C.OperationType.GET,n)}let s=typeof C.isOwnerEmail==`function`&&C.isOwnerEmail(a)&&t.emailVerified===!0,c=s?`owner`:`user`;if(!o||!o.exists())try{await C.setDoc(r,{uid:t.uid,username:i,email:a,role:c,createdAt:C.serverTimestamp(),updatedAt:C.serverTimestamp()})}catch(e){C.handleFirestoreError(e,C.OperationType.CREATE,n)}else{let e=o.data()||{},t={username:i,email:a,updatedAt:C.serverTimestamp()};(!e.role||s&&e.role!==`owner`)&&(t.role=c);try{await C.updateDoc(r,t)}catch(e){C.handleFirestoreError(e,C.OperationType.UPDATE,n)}}D()}catch(e){console.error(`Google sign-in error:`,e),w(e.message||`Google sign-in failed.`)}finally{e.disabled=!1}});let t=document.getElementById(`lampLoginForm`);t&&t.addEventListener(`submit`,async e=>{e.preventDefault(),ue();let t=document.getElementById(`lampLoginEmail`).value.trim(),n=document.getElementById(`lampLoginPassword`).value,r=document.getElementById(`lampKeepSignedIn`)?.checked??!0,i=document.getElementById(`lampSubmitBtn`);i&&(i.disabled=!0);try{C.setPersistence&&C.browserLocalPersistence&&C.browserSessionPersistence&&await C.setPersistence(C.auth,r?C.browserLocalPersistence:C.browserSessionPersistence),await C.signInWithEmailAndPassword(C.auth,t,n),w(`Rig connected! Welcome to Game Zone Dabra...`,`success`),setTimeout(()=>{D()},650)}catch(e){console.error(`Login error:`,e.code,e.message),e.code===`auth/invalid-credential`||e.code===`auth/wrong-password`||e.code===`auth/user-not-found`?w(`Incorrect email or password. Please try again.`):w(e.message||`Login failed.`)}finally{i&&(i.disabled=!1)}});let n=document.getElementById(`lampSignupForm`);n&&n.addEventListener(`submit`,async e=>{e.preventDefault(),ue();let t=document.getElementById(`lampSignupUsername`).value.trim(),n=document.getElementById(`lampSignupEmail`).value.trim(),r=document.getElementById(`lampSignupPassword`).value,i=document.getElementById(`lampSubmitBtn`);if(typeof C.isOwnerEmail==`function`&&C.isOwnerEmail(n))w(`That email is already registered. Please sign in instead.`);else{i&&(i.disabled=!0);try{let e=(await C.createUserWithEmailAndPassword(C.auth,n,r)).user,i=C.capitalizeFirstLetter(t).slice(0,80)||`Player`,a=(e.email||n).trim().slice(0,254);await C.updateProfile(e,{displayName:i});let o=`users/${e.uid}`;try{await C.setDoc(C.doc(C.db,`users`,e.uid),{uid:e.uid,username:i,email:a,role:`user`,createdAt:C.serverTimestamp(),updatedAt:C.serverTimestamp()})}catch(e){C.handleFirestoreError(e,C.OperationType.CREATE,o)}C.sendEmailVerification(e).catch(()=>{}),w(`Player account created! Welcome to GameZone.`,`success`),setTimeout(()=>{D()},900)}catch(e){console.error(`Signup error:`,e.code,e.message),e.code===`auth/email-already-in-use`?w(`That email is already registered. Try logging in instead.`):e.code===`auth/weak-password`?w(`Password must be at least 6 characters.`):w(e.message||`Could not create account.`)}finally{i&&(i.disabled=!1)}}});let r=document.getElementById(`lampForgotForm`);r&&r.addEventListener(`submit`,async e=>{e.preventDefault(),ue();let t=document.getElementById(`lampForgotEmail`).value.trim(),n=document.getElementById(`lampSubmitBtn`);n&&(n.disabled=!0);try{await C.sendPasswordResetEmail(C.auth,t),w(`Password reset link sent! Check your inbox.`,`success`)}catch(e){console.error(`Password reset error:`,e.code,e.message),w(e.message||`Failed to send reset link.`)}finally{n&&(n.disabled=!1)}})}function fe(){let e=document.getElementById(`lampAuthOverlay`),t=document.getElementById(`pcPowerBtn`),n=document.getElementById(`rigBootHint`),r=document.getElementById(`rigBootLabel`),i=document.getElementById(`gamingPcChassis`),a=document.getElementById(`lampStatusText`),o=document.getElementById(`lampParticles`),s=o.getContext(`2d`);function c(n){x=!!n,e.classList.toggle(`lit`,x),r&&(r.textContent=x?`RIG ONLINE • CLICK TO TOGGLE`:`RIG STANDBY • CLICK TO POWER ON`),a&&(a.textContent=x?`ONLINE`:`STANDBY`),t&&t.classList.toggle(`active`,x)}function l(){c(!x)}c(!0),t?.addEventListener(`click`,e=>{e.stopPropagation(),l()}),n?.addEventListener(`click`,e=>{e.stopPropagation(),l()}),i?.addEventListener(`click`,e=>{e.target.closest(`button`)||l()}),document.getElementById(`lampBackBtn`)?.addEventListener(`click`,D),window.addEventListener(`mousemove`,t=>{if(!e.classList.contains(`open`)||!i)return;let n=(t.clientX/window.innerWidth-.5)*2,r=(t.clientY/window.innerHeight-.5)*2;i.style.transform=`perspective(1000px) rotateY(${n*6}deg) rotateX(${-r*4}deg)`});let u=0,d=0;function f(){u=o.width=window.innerWidth,d=o.height=window.innerHeight}window.addEventListener(`resize`,f),f();let p=Array.from({length:42},(e,t)=>{let n=t%2==0;return{x:Math.random()*u,y:Math.random()*d,r:t<10?Math.random()*22+10:Math.random()*2.4+1.2,isBokeh:t<10,isRed:n,colorHex:n?`#ff2a5f`:`#00ff88`,vx:(Math.random()-.5)*.45,vy:-Math.random()*.45-.15,alpha:Math.random()*.45+.15,pulseSpeed:Math.random()*.03+.015,pulseOffset:Math.random()*Math.PI*2}}),m=0;function h(){s.clearRect(0,0,u,d),m+=.03;for(let e of p){e.x+=e.vx,e.y+=e.vy,e.y<-40&&(e.y=d+40),e.x<-40&&(e.x=u+40),e.x>u+40&&(e.x=-40);let t=x?e.alpha*(.8+.2*Math.sin(m+e.pulseOffset)):e.alpha*.15;s.beginPath(),s.arc(e.x,e.y,e.r,0,Math.PI*2),e.isBokeh?x?(s.fillStyle=e.isRed?`rgba(255, 42, 95, ${t*.18})`:`rgba(0, 255, 136, ${t*.18})`,s.fill(),s.strokeStyle=e.isRed?`rgba(255, 80, 130, ${t*.25})`:`rgba(50, 255, 170, ${t*.25})`,s.lineWidth=1,s.stroke()):(s.fillStyle=`rgba(255, 255, 255, ${t*.05})`,s.fill()):(x?(s.fillStyle=e.isRed?`rgba(255, 70, 110, ${t*.9})`:`rgba(40, 255, 160, ${t*.9})`,s.shadowColor=e.colorHex,s.shadowBlur=8):(s.fillStyle=`rgba(255, 255, 255, ${t*.25})`,s.shadowColor=`transparent`,s.shadowBlur=0),s.fill(),s.shadowBlur=0)}}function g(){e.classList.contains(`open`)?(h(),se=requestAnimationFrame(g)):se=null}e._startLoop=()=>{f(),c(!0),se||=requestAnimationFrame(g)},e._setLit=c,document.addEventListener(`keydown`,t=>{t.key===`Escape`&&e.classList.contains(`open`)&&D()})}function pe(e){C=e,oe||(oe=!0,le(),fe())}function E(e=`login`){if(!oe)return;S=e===`signup`||e===`forgot`?e:`login`;let t=document.getElementById(`lampAuthOverlay`);T(),t.classList.add(`open`),t.setAttribute(`aria-hidden`,`false`),document.body.style.overflow=`hidden`,typeof t._startLoop==`function`&&t._startLoop()}function D(){let e=document.getElementById(`lampAuthOverlay`);e&&(e.classList.remove(`open`),e.setAttribute(`aria-hidden`,`true`),document.body.style.overflow=``,se&&=(cancelAnimationFrame(se),null))}function me(){let e=document.getElementById(`lampAuthOverlay`);oe&&e&&e.classList.contains(`open`)&&T()}var he=`rb610883@gmail.com`,O=Object.freeze({USER:`user`,OWNER:`owner`}),ge=[`PC 1`,`PC 2`,`PC 3`,`PC 4`,`Laptop`],_e=O.USER;function ve(e){return String(e||``).trim().toLowerCase()===O.OWNER?O.OWNER:O.USER}function ye(e){_e=ve(e)}function be(){return _e}function xe(e){return typeof e==`string`&&e.trim().toLowerCase()===`rb610883@gmail.com`}function k(e,t=null){return!e||e.emailVerified!==!0?!1:xe(e.email)?!0:(t===null?_e:ve(t))===O.OWNER}function Se(e){let t=String(e||``).trim().toLowerCase();if(!t)return[];let n=[];return/\bpc\s*1\b/.test(t)&&n.push(`PC 1`),/\bpc\s*2\b/.test(t)&&n.push(`PC 2`),/\bpc\s*3\b/.test(t)&&n.push(`PC 3`),/\bpc\s*4\b/.test(t)&&n.push(`PC 4`),/\blaptop\b/.test(t)&&n.push(`Laptop`),n}function Ce(e){return Array.isArray(e)?e.filter(Boolean).join(` | `):``}function we(e){let t=String(e||``).trim();if(!t)return`Game Zone Dabra`;let n=t.toLowerCase().replace(/\s+/g,``);return n===`gamezonedabhra`||n===`gamezonedabhara`||n===`gamezonedabra`?`Game Zone Dabra`:t}var A={welcomePrefix:`Welcome To `,brandHighlight:`Game Zone Dabra`,aboutText:`Don't have a high-budget PC? No problem! Dive into the heart of true gaming at GameZone right there in Bilaspur, Koni.`,catalogTitle:`Available Games`,gamezoneSectionTitle:`GameZone Games`,footerText:`© Copyright Game Zone. All Rights Reserved`,adsenseClientId:`ca-pub-4868529078599636`},Te={top_banner:{slotId:`top_banner`,label:`Top Leaderboard Banner`,enabled:!0,adsenseSlotId:``,customHeadline:`Ad Space · Top Banner`,customBody:`AdSense ca-pub-4868529078599636 ready. Configure a Slot ID or custom sponsor.`,customCta:``,customUrl:``},mid_catalog:{slotId:`mid_catalog`,label:`Mid-Catalog Banner`,enabled:!0,adsenseSlotId:``,customHeadline:`Ad Space · In-Catalog Slot`,customBody:`Dedicated placement inside the game catalog for AdSense or sponsor creatives.`,customCta:``,customUrl:``},footer_banner:{slotId:`footer_banner`,label:`Footer Banner`,enabled:!0,adsenseSlotId:``,customHeadline:`Ad Space · Footer Banner`,customBody:`Dedicated bottom banner slot ready for AdSense ca-pub-4868529078599636.`,customCta:``,customUrl:``}};function Ee(e){return String(e||``).toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-+|-+$/g,``).slice(0,80)||`game-${Date.now()}`}function De(e){let t={...A},n={top_banner:{...Te.top_banner},mid_catalog:{...Te.mid_catalog},footer_banner:{...Te.footer_banner}},r=new Map,i=null;function a(){return t}function o(){let n=document.getElementById(`welcome-prefix`),r=document.getElementById(`gamezone-text`),i=document.getElementById(`about-text`),a=document.getElementById(`footer-copyright-text`),o=`${String(t.welcomePrefix||A.welcomePrefix).trim()} `,s=we(t.brandHighlight);n&&(n.textContent=o),r&&(r.textContent=s),i&&(i.textContent=t.aboutText),a&&(a.textContent=t.footerText);let c=document.getElementById(`available-text`);c&&(c.textContent=e.isShowingGameZoneGames&&e.isShowingGameZoneGames()?t.gamezoneSectionTitle:t.catalogTitle)}function s(){let r=k(e.auth.currentUser),i=(t.adsenseClientId||`ca-pub-4868529078599636`).trim();Object.values(n).forEach(t=>{let n=document.getElementById(`ad-section-${t.slotId}`),a=document.getElementById(`ad-slot-${t.slotId}`);if(!n||!a)return;if(!t.enabled&&!r){n.style.display=`none`;return}n.style.display=`flex`;let o=e.escapeHtml(t.label),s=e.escapeHtml(i),c=r?`<button type="button" class="inline-owner-edit-btn ad-slot-edit-btn" data-slot="${e.escapeHtml(t.slotId)}">Edit Ad Slot</button>`:``;if(!t.enabled&&r)a.innerHTML=`
          <div class="gz-ad-meta">
            <span>${o} (Hidden from visitors)</span>
            ${c}
          </div>
        `;else if(t.adsenseSlotId&&/^[0-9]+$/.test(t.adsenseSlotId.trim())){a.innerHTML=`
          <div class="gz-ad-meta">
            <span>Advertisement · ${o}</span>
            ${c}
          </div>
          <ins class="adsbygoogle"
            style="display:block;width:100%;"
            data-ad-client="${s}"
            data-ad-slot="${e.escapeHtml(t.adsenseSlotId.trim())}"
            data-ad-format="auto"
            data-full-width-responsive="true"></ins>
        `;try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch{}}else{let n=e.escapeHtml(t.customHeadline||t.label),r=e.escapeHtml(t.customBody||``),i=e.escapeHtml(t.customCta||``),o=t.customUrl?e.escapeHtml(e.normalizeSiteUrl(t.customUrl)):``;a.innerHTML=`
          <div class="gz-ad-meta">
            <span>Advertisement · ${s}</span>
            ${c}
          </div>
          <div class="gz-ad-body">
            <p class="gz-ad-headline">${n}</p>
            ${r?`<p class="gz-ad-copy">${r}</p>`:``}
            ${i&&o?`<a class="gz-ad-cta" href="${o}" target="_blank" rel="noopener noreferrer">${i} ↗</a>`:``}
          </div>
        `}let l=a.querySelector(`.ad-slot-edit-btn`);l&&l.addEventListener(`click`,()=>{p(`ads`,t.slotId)})})}async function c(){try{let n=await e.getDoc(e.doc(e.db,`siteConfig`,`main`));if(n.exists()){let e=n.data();t={...A,...e,welcomePrefix:`${String(e.welcomePrefix||A.welcomePrefix).trim()} `,brandHighlight:we(e.brandHighlight)}}}catch(e){console.warn(`Using default siteConfig:`,e?.message||e)}try{let t=e.query(e.collection(e.db,`adSlots`),e.limit(10));(await e.getDocs(t)).forEach(e=>{let t=e.data();t&&t.slotId&&n[t.slotId]&&(n[t.slotId]={...n[t.slotId],...t})})}catch(e){console.warn(`Using default adSlots:`,e?.message||e)}try{let t=e.query(e.collection(e.db,`games`),e.limit(100)),n=await e.getDocs(t);r=new Map,n.forEach(e=>{r.set(e.id,{...e.data(),id:e.id,fromFirestore:!0})})}catch(e){console.warn(`Could not fetch games from Firebase:`,e?.message||e)}o(),s(),e.rebuildCatalogFromSources(r,{loaded:!0})}function l(e,t=`success`){let n=document.getElementById(`inlineEditorFeedback`);n&&(n.textContent=e,n.className=`owner-dash-feedback ${t}`)}function u(e,t){let n=(e instanceof Error?e.message:String(e||``)).toLowerCase();return n.includes(`permission`)||n.includes(`insufficient`)?`Permission denied. Make sure your account has role "owner" in Firebase and a verified email.`:n.includes(`quota`)?`Daily database quota exceeded. Please try again tomorrow.`:n.includes(`offline`)||n.includes(`network`)?`Network error. Please check your connection and try again.`:t}function d(){let e=document.getElementById(`inlineEditorFeedback`);e&&(e.textContent=``,e.className=`owner-dash-feedback`)}function f(){i=null,e.hideAllPlaces();let t=document.getElementById(`all-games-place`);t&&(t.style.display=`block`)}function p(t=`site`,n=null){if(!k(e.auth.currentUser))return;let r=document.getElementById(`place-for-owner-dashboard`);r&&(e.hideAllPlaces(),r.style.display=`block`,t===`games`?(i=n||`__new__`,h(r)):t===`ads`?g(r,n):m(r),r.scrollIntoView({behavior:`smooth`,block:`start`}))}function m(n){n.innerHTML=`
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
            <input id="cfgWelcomePrefix" type="text" maxlength="100" required value="${e.escapeHtml(t.welcomePrefix)}">
          </div>
          <div class="owner-field">
            <label for="cfgBrandHighlight">Brand Highlight</label>
            <input id="cfgBrandHighlight" type="text" maxlength="60" required value="${e.escapeHtml(we(t.brandHighlight))}">
          </div>
          <div class="owner-field owner-form-full">
            <label for="cfgAboutText">Hero About Description</label>
            <textarea id="cfgAboutText" rows="3" maxlength="500" required>${e.escapeHtml(t.aboutText)}</textarea>
          </div>
          <div class="owner-field">
            <label for="cfgCatalogTitle">Home Catalog Heading</label>
            <input id="cfgCatalogTitle" type="text" maxlength="100" required value="${e.escapeHtml(t.catalogTitle)}">
          </div>
          <div class="owner-field">
            <label for="cfgGamezoneTitle">GameZone Games Heading</label>
            <input id="cfgGamezoneTitle" type="text" maxlength="100" required value="${e.escapeHtml(t.gamezoneSectionTitle)}">
          </div>
          <div class="owner-field">
            <label for="cfgFooterText">Footer Copyright Text</label>
            <input id="cfgFooterText" type="text" maxlength="200" required value="${e.escapeHtml(t.footerText)}">
          </div>
          <div class="owner-field">
            <label for="cfgAdsenseClient">Google AdSense Publisher ID</label>
            <input id="cfgAdsenseClient" type="text" maxlength="64" value="${e.escapeHtml(t.adsenseClientId)}">
          </div>
          <div class="owner-actions-row owner-form-full">
            <button type="submit" class="owner-primary-btn">Save Changes</button>
            <button type="button" id="ownerResetSiteBtn" class="owner-secondary-btn">Reset to Defaults</button>
            <button type="button" id="ownerCancelSiteBtn" class="owner-secondary-btn">Cancel</button>
          </div>
        </form>
      </div>
    `,document.getElementById(`inlineEditorBackBtn`)?.addEventListener(`click`,f),document.getElementById(`ownerCancelSiteBtn`)?.addEventListener(`click`,f),document.getElementById(`ownerResetSiteBtn`)?.addEventListener(`click`,()=>{t={...A},m(n)}),document.getElementById(`ownerSiteForm`)?.addEventListener(`submit`,async n=>{n.preventDefault(),d();let r=e.auth.currentUser;if(!k(r))return;let i={welcomePrefix:`${document.getElementById(`cfgWelcomePrefix`).value.trim()||A.welcomePrefix.trim()} `.slice(0,100),brandHighlight:we(document.getElementById(`cfgBrandHighlight`).value).slice(0,60),aboutText:document.getElementById(`cfgAboutText`).value.trim().slice(0,500)||A.aboutText,catalogTitle:document.getElementById(`cfgCatalogTitle`).value.trim().slice(0,100)||A.catalogTitle,gamezoneSectionTitle:document.getElementById(`cfgGamezoneTitle`).value.trim().slice(0,100)||A.gamezoneSectionTitle,footerText:document.getElementById(`cfgFooterText`).value.trim().slice(0,200)||A.footerText,adsenseClientId:document.getElementById(`cfgAdsenseClient`).value.trim().slice(0,64),updatedBy:r.uid,updatedAt:e.serverTimestamp()};try{await e.setDoc(e.doc(e.db,`siteConfig`,`main`),i),t={...t,...i},o(),s(),l(`Site content saved.`,`success`)}catch(t){try{e.handleFirestoreError(t,e.OperationType.WRITE,`siteConfig/main`)}catch{l(u(t,`Could not save site content.`),`error`)}}})}function h(t){let n=e.getAllCatalogForOwner(),a=i===`__new__`,o=a?{id:``,title:``,description:``,pc:``,siteUrl:``,thumbnail:``,videoId:``,genre:``,ageRating:`12`,isGameZone:!1,hidden:!1}:n.find(e=>e.id===i)||{id:``,title:``,description:``,pc:``,siteUrl:``,thumbnail:``,videoId:``,genre:``,ageRating:`12`,isGameZone:!1,hidden:!1},s=Se(o.pc),c=ge.map((t,n)=>{let r=s.includes(t),i=`ogPlatform_${n}`;return`
        <label class="platform-checkbox-option" for="${i}">
          <input id="${i}" type="checkbox" class="og-platform-checkbox" value="${e.escapeHtml(t)}" ${r?`checked`:``}>
          <span>${e.escapeHtml(t)}</span>
        </label>
      `}).join(``),p=s.length>0?s.join(`, `):`No platform selected`;t.innerHTML=`
      <div class="owner-dashboard">
        <div class="owner-dash-header">
          <div>
            <h2>${a?`Add Game`:`Edit Game: ${e.escapeHtml(o.title)}`}</h2>
          </div>
          <div class="owner-actions-row" style="margin-top:0;">
            <button type="button" class="owner-secondary-btn" id="inlineEditorBackBtn">Close</button>
          </div>
        </div>
        <div id="inlineEditorFeedback" class="owner-dash-feedback"></div>
        <form id="ownerGameForm" class="owner-form-grid">
          <div class="owner-field">
            <label for="ogTitle">Game Title *</label>
            <input id="ogTitle" type="text" maxlength="120" required value="${e.escapeHtml(o.title)}">
          </div>
          <div class="owner-field">
            <label for="ogAge">Age Rating</label>
            <select id="ogAge">
              <option value="8" ${String(o.ageRating)===`8`?`selected`:``}>8+</option>
              <option value="12" ${String(o.ageRating)===`12`?`selected`:``}>12+ / Child</option>
              <option value="13" ${String(o.ageRating)===`13`?`selected`:``}>13+</option>
              <option value="16" ${String(o.ageRating)===`16`?`selected`:``}>16+</option>
              <option value="17" ${String(o.ageRating)===`17`?`selected`:``}>17+</option>
              <option value="18" ${String(o.ageRating)===`18`?`selected`:``}>18+</option>
            </select>
          </div>
          <div class="owner-field owner-form-full">
            <label>Platform</label>
            <div class="platform-checkbox-group" role="group" aria-label="Select platforms">
              ${c}
            </div>
            <div class="platform-selected-display" id="ogPlatformPreview">Selected: <span>${e.escapeHtml(p)}</span></div>
            <input id="ogPc" type="hidden" value="${e.escapeHtml(Ce(s))}">
          </div>
          <div class="owner-field owner-form-full">
            <label for="ogDesc">Description *</label>
            <textarea id="ogDesc" rows="3" maxlength="1000" required>${e.escapeHtml(o.description)}</textarea>
          </div>
          <div class="owner-field">
            <label for="ogSiteUrl">Game Website URL (optional)</label>
            <input id="ogSiteUrl" type="text" maxlength="500" placeholder="https://..." value="${e.escapeHtml(o.siteUrl||``)}">
          </div>
          <div class="owner-field">
            <label for="ogThumb">Cover Image URL</label>
            <input id="ogThumb" type="text" maxlength="1000" value="${e.escapeHtml(o.thumbnail||``)}">
          </div>
          <div class="owner-field">
            <label for="ogVideo">YouTube Video URL or ID</label>
            <input id="ogVideo" type="text" maxlength="100" value="${e.escapeHtml(o.videoId||``)}">
          </div>
          <div class="owner-field">
            <label for="ogGenre">Genre</label>
            <input id="ogGenre" type="text" maxlength="160" value="${e.escapeHtml(o.genre||``)}">
          </div>
          <div class="owner-field owner-form-full" style="display:flex;align-items:center;gap:22px;flex-wrap:wrap;padding-top:6px;">
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input id="ogIsGameZone" type="checkbox" style="width:auto;" ${o.isGameZone===!0?`checked`:``}>
              In Game Zone Games
            </label>
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input id="ogHidden" type="checkbox" style="width:auto;" ${o.hidden===!0?`checked`:``}>
              Hide from visitors
            </label>
          </div>
          <div class="owner-actions-row owner-form-full">
            <button type="submit" class="owner-primary-btn">Save Game</button>
            <button type="button" id="ogCancelBtn" class="owner-secondary-btn">Cancel</button>
            ${!a&&o.fromFirestore?`<button type="button" id="ogDeleteBtn" class="owner-mini-btn danger" style="padding:10px 14px;">Delete Game</button>`:``}
          </div>
        </form>
      </div>
    `,document.getElementById(`inlineEditorBackBtn`)?.addEventListener(`click`,f),document.getElementById(`ogCancelBtn`)?.addEventListener(`click`,f);let m=t.querySelectorAll(`.og-platform-checkbox`),h=t.querySelector(`#ogPlatformPreview span`),g=document.getElementById(`ogPc`);function _(){let e=Array.from(m).filter(e=>e.checked).map(e=>e.value);h&&(h.textContent=e.length>0?e.join(`, `):`No platform selected`),g&&(g.value=Ce(e))}m.forEach(e=>{e.addEventListener(`change`,_)}),_(),document.getElementById(`ogDeleteBtn`)?.addEventListener(`click`,async()=>{if(i&&i!==`__new__`){d();try{await e.deleteDoc(e.doc(e.db,`games`,i)),r.delete(i),e.rebuildCatalogFromSources(r),f()}catch(t){try{e.handleFirestoreError(t,e.OperationType.DELETE,`games/${i}`)}catch{l(u(t,`Could not delete game.`),`error`)}}}}),document.getElementById(`ownerGameForm`)?.addEventListener(`submit`,async t=>{t.preventDefault(),d();let n=e.auth.currentUser;if(!k(n))return;let o=document.getElementById(`ogTitle`).value.trim().slice(0,120),s=document.getElementById(`ogDesc`).value.trim().slice(0,1e3),c=Ce(Array.from(m).filter(e=>e.checked).map(e=>e.value)).slice(0,160),p=document.getElementById(`ogSiteUrl`).value.trim(),h=p?e.normalizeSiteUrl(p).slice(0,500):``,g=document.getElementById(`ogThumb`).value.trim().slice(0,1e3),_=e.extractYouTubeId(document.getElementById(`ogVideo`).value.trim()).slice(0,32),ee=document.getElementById(`ogGenre`).value.trim().slice(0,160),te=document.getElementById(`ogAge`).value.trim().slice(0,16)||`12`,ne=document.getElementById(`ogIsGameZone`).checked,re=document.getElementById(`ogHidden`).checked;if(!o||!s){l(`Game title and description are required.`,`error`);return}let v=a?Ee(o):i,y=e.doc(e.db,`games`,v),b=!!r.has(v);try{if(!b){let t=await e.getDoc(y);t.exists()&&(b=!0,r.set(v,{...t.data(),id:v,fromFirestore:!0}))}let t=new Set([`id`,`title`,`description`,`pc`,`siteUrl`,`thumbnail`,`videoId`,`genre`,`ageRating`,`isGameZone`,`hidden`,`updatedBy`,`createdAt`,`updatedAt`,`fromFirestore`]),i=r.get(v),a=!i||!i.id||!i.createdAt||Object.keys(i).some(e=>!t.has(e));if(b&&i&&!a){let t={title:o,description:s,pc:c,siteUrl:h,thumbnail:g,videoId:_,genre:ee,ageRating:te,isGameZone:ne,hidden:re,updatedBy:n.uid,updatedAt:e.serverTimestamp()};await e.updateDoc(y,t),r.set(v,{...i,...t,id:v,fromFirestore:!0})}else{let t=b&&i&&i.createdAt?i.createdAt:e.serverTimestamp(),a={id:v,title:o,description:s,pc:c,siteUrl:h,thumbnail:g,videoId:_,genre:ee,ageRating:te,isGameZone:ne,hidden:re,updatedBy:n.uid,createdAt:t,updatedAt:e.serverTimestamp()};await e.setDoc(y,a);let l=a;try{let t=await e.getDoc(y);t.exists()&&(l=t.data())}catch{}r.set(v,{...l,id:v,fromFirestore:!0})}e.rebuildCatalogFromSources(r),l(`Saved "${o}".`,`success`),setTimeout(()=>{f()},450)}catch(t){try{e.handleFirestoreError(t,b?e.OperationType.UPDATE:e.OperationType.CREATE,`games/${v}`)}catch{l(u(t,`Could not save game.`),`error`)}}})}function g(t,r){let i=n[r]||Object.values(n)[0];i&&(t.innerHTML=`
      <div class="owner-dashboard">
        <div class="owner-dash-header">
          <div>
            <h2>Edit Ad Slot: ${e.escapeHtml(i.label)}</h2>
          </div>
          <div class="owner-actions-row" style="margin-top:0;">
            <button type="button" class="owner-secondary-btn" id="inlineEditorBackBtn">Close</button>
          </div>
        </div>
        <div id="inlineEditorFeedback" class="owner-dash-feedback"></div>
        <form class="owner-form-grid" id="ownerAdForm" data-slot="${e.escapeHtml(i.slotId)}">
          <div class="owner-field owner-form-full" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input type="checkbox" id="adEnabledInput" style="width:auto;" ${i.enabled?`checked`:``}>
              Enabled
            </label>
          </div>
          <div class="owner-field">
            <label for="adLabelInput">Slot Label</label>
            <input type="text" id="adLabelInput" maxlength="80" required value="${e.escapeHtml(i.label)}">
          </div>
          <div class="owner-field">
            <label for="adSlotIdInput">Google AdSense Slot ID</label>
            <input type="text" id="adSlotIdInput" maxlength="64" placeholder="e.g. 1234567890" value="${e.escapeHtml(i.adsenseSlotId||``)}">
          </div>
          <div class="owner-field">
            <label for="adHeadlineInput">Custom Headline</label>
            <input type="text" id="adHeadlineInput" maxlength="120" value="${e.escapeHtml(i.customHeadline||``)}">
          </div>
          <div class="owner-field">
            <label for="adCtaInput">Custom CTA Button Label</label>
            <input type="text" id="adCtaInput" maxlength="50" value="${e.escapeHtml(i.customCta||``)}">
          </div>
          <div class="owner-field">
            <label for="adBodyInput">Custom Banner Copy</label>
            <input type="text" id="adBodyInput" maxlength="280" value="${e.escapeHtml(i.customBody||``)}">
          </div>
          <div class="owner-field">
            <label for="adUrlInput">Custom Destination URL</label>
            <input type="text" id="adUrlInput" maxlength="500" placeholder="https://..." value="${e.escapeHtml(i.customUrl||``)}">
          </div>
          <div class="owner-actions-row owner-form-full">
            <button type="submit" class="owner-primary-btn">Save Ad Slot</button>
            <button type="button" id="adCancelBtn" class="owner-secondary-btn">Cancel</button>
          </div>
        </form>
      </div>
    `,document.getElementById(`inlineEditorBackBtn`)?.addEventListener(`click`,f),document.getElementById(`adCancelBtn`)?.addEventListener(`click`,f),document.getElementById(`ownerAdForm`)?.addEventListener(`submit`,async t=>{t.preventDefault(),d();let r=e.auth.currentUser;if(!k(r))return;let a={slotId:i.slotId,label:document.getElementById(`adLabelInput`).value.trim().slice(0,80)||i.slotId,enabled:document.getElementById(`adEnabledInput`).checked,adsenseSlotId:document.getElementById(`adSlotIdInput`).value.trim().slice(0,64),customHeadline:document.getElementById(`adHeadlineInput`).value.trim().slice(0,120),customBody:document.getElementById(`adBodyInput`).value.trim().slice(0,280),customCta:document.getElementById(`adCtaInput`).value.trim().slice(0,50),customUrl:document.getElementById(`adUrlInput`).value.trim().slice(0,500),updatedBy:r.uid,updatedAt:e.serverTimestamp()};try{await e.setDoc(e.doc(e.db,`adSlots`,i.slotId),a),n[i.slotId]={...n[i.slotId],...a},s(),l(`Saved "${a.label}".`,`success`)}catch(t){try{e.handleFirestoreError(t,e.OperationType.WRITE,`adSlots/${i.slotId}`)}catch{l(u(t,`Could not save ad slot.`),`error`)}}}))}return{getSiteConfig:a,applySiteConfigToDom:o,renderAdSlots:s,loadPublicFirestoreData:c,setCurrentUserRole:ye,getCurrentUserRole:be,openOwnerDashboard:p,openInlineEditor:p}}var Oe=e(ae),j=a(Oe),ke=ne(Oe,ae.firestoreDatabaseId),Ae=Object.freeze({CREATE:`create`,UPDATE:`update`,DELETE:`delete`,LIST:`list`,GET:`get`,WRITE:`write`});function je(e,t,n){let r={error:e instanceof Error?e.message:String(e),authInfo:{userId:j.currentUser?.uid??null,email:j.currentUser?.email??null,emailVerified:j.currentUser?.emailVerified??null,isAnonymous:j.currentUser?.isAnonymous??null,tenantId:j.currentUser?.tenantId??null,providerInfo:(j.currentUser?.providerData||[]).map(e=>({providerId:e.providerId,email:e.email}))},operationType:t,path:n};throw console.error(`Firestore Error: `,JSON.stringify(r)),Error(JSON.stringify(r))}async function Me(){try{await ee(g(ke,`test`,`connection`))}catch(e){e instanceof Error&&e.message.includes(`the client is offline`)&&console.error(`Please check your Firebase configuration.`)}}Me();var Ne=!1,M=`all`,N=`detail`,Pe=new Map,Fe=[];function Ie(e){return typeof e!=`string`||!e?e:e.charAt(0).toUpperCase()+e.slice(1)}function P(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function Le(e){let t=String(e||``).trim();if(!t)return``;let n=/^https?:\/\//i.test(t)?t:`https://${t}`;try{let e=new URL(n);if(e.protocol===`http:`||e.protocol===`https:`)return e.href}catch{return``}return``}function Re(e){let t=String(e||``).trim();return t?/^(img|icon|logo)\//i.test(t)?t:Le(t)||`img/GameZoneLogo.png`:`img/GameZoneLogo.png`}function ze(e){let t=String(e||``).trim();if(!t)return``;if(/^[a-zA-Z0-9_-]{11}$/.test(t))return t;try{let e=new URL(/^https?:\/\//i.test(t)?t:`https://${t}`);if(e.hostname.includes(`youtu.be`))return e.pathname.replace(/^\//,``).slice(0,11);if(e.searchParams.has(`v`))return e.searchParams.get(`v`).slice(0,11);let n=e.pathname.match(/\/(?:shorts|embed)\/([a-zA-Z0-9_-]{11})/);if(n)return n[1]}catch{return``}return``}function Be(e){return!!(Le(e?.siteUrl)||e?.isGameZone)}var Ve=document.getElementById(`pageUpButton`);Ve&&Ve.addEventListener(`click`,()=>{window.scrollTo({top:0,behavior:`smooth`})}),window.addEventListener(`scroll`,()=>{let e=document.getElementById(`pageUpButton`);e&&(window.scrollY>300?(e.classList.remove(`hidden`),e.classList.add(`visible`)):(e.classList.remove(`visible`),e.classList.add(`hidden`)))}),document.addEventListener(`DOMContentLoaded`,()=>{let e=document.getElementById(`pageUpButton`);e&&e.classList.add(`hidden`)});var He=document.querySelector(`#gamezone-logo img`),Ue=document.getElementById(`gamepad-logo`),We=document.querySelector(`.col-left a`),F=!1,Ge=200;function Ke(e){if(!Ue)return;let t=e?`10deg`:`0deg`;Ue.style.transition=`transform ${Ge/1e3}s ease`,Ue.style.transform=`rotate(${t})`}He&&We&&(He.addEventListener(`mouseenter`,()=>{F||Ke(!0)}),He.addEventListener(`mouseleave`,()=>{F||Ke(!1)}),He.addEventListener(`click`,()=>{F=!F,Ke(F),window.location.href=We.getAttribute(`href`)}),He.addEventListener(`touchstart`,e=>{e.preventDefault(),F=!F,Ke(F),setTimeout(()=>{window.location.href=We.getAttribute(`href`)},Ge)}));var I=document.getElementById(`search-input`),L=document.getElementById(`clear-button`),R=document.getElementById(`suggestions-box`),qe=document.getElementById(`suggestions-list`),Je=document.getElementById(`search-btn`);I&&R&&qe&&(I.addEventListener(`input`,()=>{L&&(L.style.display=I.value?`block`:`none`);let e=I.value.trim().toLowerCase();if(e){let t=Array.from(new Set(Fe.map(e=>e.title).filter(Boolean))).filter(t=>t.toLowerCase().includes(e));qe.innerHTML=``,t.length>0?(t.forEach(e=>{let t=document.createElement(`li`);t.textContent=e,t.addEventListener(`click`,()=>{I.value=e,R.style.display=`none`,Q()}),qe.appendChild(t)}),R.style.display=`block`):R.style.display=`none`}else R.style.display=`none`,Q()}),I.addEventListener(`keydown`,e=>{e.key===`Enter`&&(R.style.display=`none`,Tt({preserveSearch:!0}))}),I.addEventListener(`focusout`,function(){!this.value&&L&&(L.style.display=`none`)})),L&&I&&L.addEventListener(`click`,()=>{I.value=``,I.focus(),L.style.display=`none`,Q()}),Je&&Je.addEventListener(`click`,e=>{e.preventDefault(),R&&(R.style.display=`none`),Tt({preserveSearch:!0});let t=document.getElementById(`gameContainer`);t&&t.scrollIntoView({behavior:`smooth`,block:`start`})}),document.addEventListener(`click`,e=>{R&&!e.target.closest(`.search-bar`)&&(R.style.display=`none`);let t=document.getElementById(`userProfileContainer`);t&&!e.target.closest(`#userProfileContainer`)&&t.classList.remove(`open`)});var Ye=`gamezone_night_mode`,Xe=document.getElementById(`nightModeCheckbox`)||document.querySelector(`.switch input`);function Ze(e){let t=!!e;document.body.classList.toggle(`night-mode`,t),document.body.classList.toggle(`dark-mode`,t),Xe&&(Xe.checked=t)}try{Ze(localStorage.getItem(Ye)===`true`)}catch{Ze(!1)}Xe&&Xe.addEventListener(`change`,function(){Ze(this.checked);try{localStorage.setItem(Ye,String(this.checked))}catch{}});var Qe=document.querySelector(`.hamburger`),$e=document.querySelector(`.nav-links`),et=document.querySelectorAll(`.nav-links a`);Qe&&$e&&(Qe.addEventListener(`click`,()=>{Qe.classList.toggle(`active`),$e.classList.toggle(`active`)}),et.forEach(e=>{e.addEventListener(`click`,()=>{$e.classList.contains(`active`)&&(Qe.classList.remove(`active`),$e.classList.remove(`active`))})}));function z(){[`all-games-place`,`place-for-user-profile`,`place-for-owner-dashboard`,`place-for-add-game`].forEach(e=>{let t=document.getElementById(e);t&&(t.style.display=`none`)})}function tt(e){z();let t=document.getElementById(`place-for-user-profile`);t&&(t.innerHTML=e,t.style.display=`block`)}var nt=!1;try{localStorage.removeItem(`gamezone_custom_games`)}catch{}function rt(){let e=[];return Pe.forEach((t,n)=>{e.push({...t,id:n,fromFirestore:!0})}),e}function it(e,t={}){e instanceof Map&&(Pe=e),t.loaded===!0&&(nt=!0),Fe=rt().filter(e=>!e.hidden),Q()}var B=De({auth:j,db:ke,doc:g,getDoc:_,setDoc:b,updateDoc:ie,deleteDoc:h,collection:m,query:v,limit:re,getDocs:te,serverTimestamp:y,handleFirestoreError:je,OperationType:Ae,escapeHtml:P,normalizeSiteUrl:Le,extractYouTubeId:ze,openAuthLamp:E,hideAllPlaces:z,isShowingGameZoneGames:()=>M===`web`,rebuildCatalogFromSources:it,getAllCatalogForOwner:rt});document.getElementById(`inlineEditHeroBtn`)?.addEventListener(`click`,()=>{B.openInlineEditor(`site`)}),document.getElementById(`inlineEditCatalogBtn`)?.addEventListener(`click`,()=>{B.openInlineEditor(`site`)}),document.getElementById(`inlineAddGameBtn`)?.addEventListener(`click`,()=>{B.openInlineEditor(`games`,`__new__`)});var V=document.querySelector(`.user-name`),H=document.getElementById(`userProfileContainer`),at=document.getElementById(`userProfileTrigger`),U=document.getElementById(`userAvatarImg`),W=document.getElementById(`loginNavBtn`),ot=document.getElementById(`inlineEditHeroBtn`),st=document.getElementById(`inlineEditCatalogBtn`),ct=document.getElementById(`inlineAddGameBtn`);at&&H&&at.addEventListener(`click`,e=>{e.stopPropagation(),H.classList.toggle(`open`)}),U&&U.addEventListener(`error`,()=>{U.src=`icon/user.png`,U.classList.add(`is-default-icon`)}),o(j,async e=>{let t=O.USER;if(e){let n=xe(e.email)&&e.emailVerified===!0;n&&(t=O.OWNER),H&&(H.style.display=`inline-flex`);let r=!!e.photoURL;U&&(U.src=r?e.photoURL:`icon/user.png`,U.classList.toggle(`is-default-icon`,!r)),W&&(W.style.display=r?`none`:`inline-block`),V&&e.displayName&&(V.textContent=e.displayName);let i=`users/${e.uid}`,a=g(ke,`users`,e.uid);try{let r=await _(a);if(r.exists()){let i=r.data()||{};if(i.username&&V?V.textContent=i.username:!e.displayName&&V&&(V.textContent=`User`),t=n?O.OWNER:ve(i.role),!i.role||n&&i.role!==O.OWNER)try{await ie(a,{username:(i.username||e.displayName||`Player`).slice(0,80),email:(i.email||e.email||``).slice(0,254),role:t,updatedAt:y()})}catch(e){console.warn(`Could not sync user role field:`,e?.message||e)}}else if(!e.displayName&&V&&(V.textContent=`User`),n)try{await b(a,{uid:e.uid,username:Ie(e.displayName||`Owner`).slice(0,80),email:(e.email||``).trim().slice(0,254),role:O.OWNER,createdAt:y(),updatedAt:y()})}catch(e){console.warn(`Could not initialize owner profile role:`,e?.message||e)}}catch(t){!e.displayName&&V&&(V.textContent=`User`);try{je(t,Ae.GET,i)}catch(e){console.error(e)}}}else{H&&(H.style.display=`none`,H.classList.remove(`open`)),U&&(U.src=`icon/user.png`,U.classList.add(`is-default-icon`)),W&&(W.style.display=`inline-block`),V&&(V.textContent=`User`);let e=document.getElementById(`place-for-owner-dashboard`);if(e&&e.style.display!==`none`){z();let e=document.getElementById(`all-games-place`);e&&(e.style.display=`block`)}}B.setCurrentUserRole(t);let n=k(e,t);ot&&(ot.style.display=n?`inline-block`:`none`),st&&(st.style.display=n?`inline-block`:`none`),ct&&(ct.style.display=n?`inline-block`:`none`),me(),B.renderAdSlots(),Q()});var G=document.querySelector(`.center-text`),K=document.querySelector(`.sparkle`),q=[],J=document.querySelector(`.cursor`),lt=!1;function ut(){G&&K&&J&&(G.classList.add(`hovered`),K.style.opacity=`1`,J.style.display=`block`,lt=!0)}function dt(){G&&K&&J&&(G.classList.remove(`hovered`),K.style.opacity=`0`,J.style.display=`none`,lt=!1,q.forEach(e=>e.remove()),q.length=0)}function ft(e){if(!G||!K||!J)return;let t,n;e.touches?(t=e.touches[0].clientX,n=e.touches[0].clientY):(t=e.clientX,n=e.clientY);let r=G.getBoundingClientRect();if(t<r.left||t>r.right||n<r.top||n>r.bottom){dt();return}lt||ut(),K.style.left=`${t}px`,K.style.top=`${n}px`,J.style.left=`${t}px`,J.style.top=`${n}px`;let i=document.createElement(`div`);i.classList.add(`trail`),i.style.left=`${t}px`,i.style.top=`${n}px`,i.style.width=`5px`,i.style.height=`5px`,document.body.appendChild(i),q.push(i),q.length>20&&q.shift().remove(),q.forEach((e,t)=>{let n=5*(1+t/5);e.style.width=`${Math.min(10,n)}px`,e.style.height=`${Math.min(10,n)}px`,e.style.opacity=String(1-t/20)})}G&&K&&(G.addEventListener(`mouseenter`,ut),G.addEventListener(`touchstart`,ut),G.addEventListener(`mouseleave`,dt),G.addEventListener(`touchend`,dt),G.addEventListener(`touchcancel`,dt),G.addEventListener(`mousemove`,ft),G.addEventListener(`touchmove`,ft),K.style.opacity=`0`),document.getElementById(`logoutOption`)?.addEventListener(`click`,e=>{e.preventDefault(),f(j).then(()=>{z();let e=document.getElementById(`all-games-place`);e&&(e.style.display=`block`)}).catch(e=>{console.error(`Logout error:`,e)})}),document.getElementById(`userProfile`)?.addEventListener(`click`,e=>{e.preventDefault(),window.scrollBy({top:300,behavior:`smooth`}),fetch(`account/userProfile.html`).then(e=>e.text()).then(e=>{tt(e);let t=j.currentUser;t&&pt(t.uid)})});async function pt(e){function t(e){let t=document.getElementById(`dot`),n=document.getElementById(`active`);t&&(t.style.backgroundColor=e?`green`:`red`),n&&(n.textContent=e?`online`:`offline`)}let n=`users/${e}`;try{let n=await _(g(ke,`users`,e));if(n.exists()){let e=n.data(),r=e.gender||`N/A`,i=e.dob||`N/A`,a=e.dob?`${mt(e.dob)} yr`:`N/A`,o=e.paidAmount??0,s=e.totalHour??0,c=e.leftHour??0,l=e.usedHour??0,u=e.startDate||`N/A`,d=e.planForDays??0;document.getElementById(`userName`).textContent=e.username||j.currentUser?.displayName||`Username`;let f=document.getElementById(`email`);f&&(f.style.display=`none`),document.getElementById(`gender`).innerHTML=`<strong>Gender:</strong> ${P(r)}`,document.getElementById(`dob`).innerHTML=`<strong>DOB:</strong> ${P(i)}`,document.getElementById(`age`).innerHTML=`<strong>Age:</strong> ${P(a)}`,document.getElementById(`payingAmount`).innerHTML=`<strong>Paying Amount:</strong> ${P(o)}₹`,document.getElementById(`totalHour`).textContent=` ${s} Hr`,document.getElementById(`expiryDate`).textContent=`${ht(e.startDate,d)}`,document.getElementById(`startDate`).innerHTML=`<strong>Start Date:</strong> ${P(u)}`,document.getElementById(`planForDays`).innerHTML=`<strong>Plan For Days:</strong> ${P(d)}`,document.getElementById(`remainingDays`).innerHTML=`<strong>Remaining Days:</strong> ${P(gt(e.startDate,d))}`,document.getElementById(`leftHour`).textContent=`${c} Hr`,document.getElementById(`usedHour`).textContent=`${l} Hr`,document.getElementById(`profilePlan`).textContent=`Plan: ${e.plan||`Standard`}`,t(!!e.isActive)}else if(j.currentUser){document.getElementById(`userName`).textContent=j.currentUser.displayName||`Player`;let e=document.getElementById(`email`);e&&(e.style.display=`none`),t(!0)}}catch(e){try{je(e,Ae.GET,n)}catch(e){console.error(e)}}}function mt(e){if(!e||typeof e!=`string`)return`N/A`;let t=e.split(`/`);if(t.length<3)return`N/A`;let n=parseInt(t[0],10),r=parseInt(t[1],10)-1,i=parseInt(t[2],10),a=new Date(i,r,n);if(isNaN(a.getTime()))return`N/A`;let o=new Date,s=o.getFullYear()-a.getFullYear(),c=o.getMonth()-a.getMonth();return(c<0||c===0&&o.getDate()<a.getDate())&&s--,s}function ht(e,t){if(!e||typeof e!=`string`)return`N/A`;let n=e.split(`/`);if(n.length<3)return`N/A`;let[r,i,a]=n.map(Number),o=new Date(a,i-1,r);if(isNaN(o.getTime()))return`N/A`;let s=new Date(o.getTime()+t*24*60*60*1e3);return`${String(s.getDate()).padStart(2,`0`)}/${String(s.getMonth()+1).padStart(2,`0`)}/${s.getFullYear()}`}function gt(e,t){if(!e||typeof e!=`string`)return 0;let n=e.split(`/`);if(n.length<3)return 0;let[r,i,a]=n.map(Number),o=new Date(a,i-1,r);if(isNaN(o.getTime()))return 0;let s=new Date(o);s.setDate(o.getDate()+t);let c=s.getTime()-Date.now();return Math.ceil(c/864e5)}pe({auth:j,db:ke,doc:g,getDoc:_,setDoc:b,updateDoc:ie,serverTimestamp:y,handleFirestoreError:je,OperationType:Ae,signInWithEmailAndPassword:u,createUserWithEmailAndPassword:i,sendEmailVerification:s,updateProfile:p,sendPasswordResetEmail:c,GoogleAuthProvider:t,signInWithPopup:d,setPersistence:l,browserLocalPersistence:n,browserSessionPersistence:r,signOut:f,capitalizeFirstLetter:Ie,ownerEmail:he,isOwnerEmail:xe,isVerifiedOwner:k,onOpenOwnerDashboard:()=>{B.openOwnerDashboard(`site`)},onOpenProfile:()=>{document.getElementById(`userProfile`)?.click()}}),W&&W.addEventListener(`click`,e=>{e.preventDefault(),document.querySelector(`.nav-links`)?.classList.remove(`active`),E(`login`)}),document.getElementById(`userBtn`)?.addEventListener(`click`,e=>{e.preventDefault(),document.getElementById(`userProfileContainer`)?.classList.remove(`open`),E(`login`)}),window.location.hash===`#login`?E(`login`):window.location.hash===`#signup`?E(`signup`):window.location.hash===`#forgot`&&E(`forgot`);var _t=document.getElementById(`age-filter`),Y=document.getElementById(`gameContainer`),X=document.getElementById(`video-popup`),vt=document.getElementById(`close-button`),yt=document.getElementById(`toggleView`),bt=document.getElementById(`catalogTypeTabs`),Z;function xt(){bt&&bt.querySelectorAll(`.catalog-type-tab`).forEach(e=>{let t=(e.getAttribute(`data-type`)||`all`)===M;e.classList.toggle(`active`,t),e.setAttribute(`aria-selected`,String(t))})}function St(){let e=document.getElementById(`available-text`),t=document.getElementById(`age-filter-text`),n=B.getSiteConfig();e&&(e.textContent=M===`web`?n.gamezoneSectionTitle||`GameZone Games`:M===`pc`?`PC Games`:n.catalogTitle||`Available Games`),t&&(t.textContent=M===`web`?`Filter GameZone Games by Age:`:`Filter by Age Rating:`)}function Ct(){if(!Y)return;if(!nt){Y.innerHTML=`
      <div style="text-align: center; padding: 36px 20px;">
        <p style="font-size: 16px; opacity: 0.85;">Loading games from Firebase...</p>
      </div>
    `;return}let e=k(j.currentUser);Y.innerHTML=`
    <div style="text-align: center; padding: 36px 20px;">
      <p style="font-size: 17px; margin-bottom: ${e?`14px`:`0`};">
        ${e?`No games in Firebase yet. Click "+ Add Game" to add your first game.`:`No games available yet.`}
      </p>
      ${e?`<button type="button" class="inline-owner-edit-btn" id="emptyStateAddGameBtn">+ Add Game</button>`:``}
    </div>
  `,Y.querySelector(`#emptyStateAddGameBtn`)?.addEventListener(`click`,()=>{B.openInlineEditor(`games`,`__new__`)})}function wt(e){if(!Y)return;Y.innerHTML=``;let t=k(j.currentUser);e.forEach(e=>{let n=Be(e),r=e.siteUrl?Le(e.siteUrl):``,i=r?P(r):``,a=P(e.title),o=P(e.description),s=P(e.pc||(n?`Web Browser`:`PC`)),c=P(Re(e.thumbnail)),l=document.createElement(`div`);l.classList.add(`game-card`,`${N}-view`,n?`game-card--web`:`game-card--pc`);let u=`Web Game`;if(r)try{u=new URL(r).hostname}catch{u=`Web Game`}if(l.innerHTML=`
      <div class="game-card-media">
        <img src="${c}" alt="${a}" onerror="this.onerror=null;this.src='img/GameZoneLogo.png';">
        ${i?`
        <div class="live-web-preview" aria-hidden="true">
          <div class="live-web-preview-bar">
            <span>${P(u)}</span>
            <span class="live-web-preview-status">Live Preview</span>
          </div>
        </div>
      `:``}
      </div>
      <span class="game-title-overlay">${a}</span>
      <div class="game-card-content">
        <span class="game-type-kicker">${n?`GameZone · Playable on Web`:`PC Game · ${s}`}</span>
        <h3>${a}</h3>
        <p>${o}</p>
        <p>${s}</p>
        <div class="game-card-actions">
          ${i?`<a href="${i}" target="_blank" rel="noopener noreferrer" class="play-site-btn">Play Game ↗</a>`:``}
          ${t?`<button type="button" class="owner-edit-card-btn">Edit</button>`:``}
        </div>
      </div>
    `,l.querySelector(`.game-card-media`)?.addEventListener(`click`,()=>{r?Ft(e.title,r):e.videoId&&Pt(e.videoId)}),r){let t=l.querySelector(`.live-web-preview`),n=null;l.addEventListener(`mouseenter`,()=>{t&&(n=setTimeout(()=>{if(!t.querySelector(`iframe`)){let n=document.createElement(`iframe`);n.className=`live-web-preview-frame`,n.src=r,n.title=`${e.title} Live Preview`,n.loading=`lazy`,n.tabIndex=-1,n.setAttribute(`allow`,`autoplay; fullscreen`),t.appendChild(n)}l.classList.add(`is-preview-active`)},160))}),l.addEventListener(`mouseleave`,()=>{if(n&&=(clearTimeout(n),null),l.classList.remove(`is-preview-active`),t){let e=t.querySelector(`iframe`);e&&e.remove()}})}l.querySelector(`.owner-edit-card-btn`)?.addEventListener(`click`,t=>{t.stopPropagation(),B.openOwnerDashboard(`games`,e.id)}),l.addEventListener(`touchstart`,()=>{N===`grid`&&l.classList.add(`hover-effect`)}),l.addEventListener(`touchend`,()=>{l.classList.remove(`hover-effect`)}),l.addEventListener(`touchcancel`,()=>{l.classList.remove(`hover-effect`)}),Y.appendChild(l)})}function Q(){xt(),St();let e=[...Fe];M===`web`?e=e.filter(e=>Be(e)):M===`pc`&&(e=e.filter(e=>!Be(e)));let t=_t?_t.value:`all`;if(t!==`all`){let n=parseInt(t,10);e=n===18?e.filter(e=>parseInt(e.ageRating,10)>=n):e.filter(e=>parseInt(e.ageRating,10)<=n)}let n=I?I.value.trim().toLowerCase():``;n&&(e=e.filter(e=>(e.title||``).toLowerCase().includes(n)||(e.pc||``).toLowerCase().includes(n)||(e.genre||``).toLowerCase().includes(n)||Array.isArray(e.keywords)&&e.keywords.some(e=>String(e).toLowerCase().includes(n)))),e.length===0?Ct():wt(e)}function Tt(e={}){let{preserveSearch:t=!1}=e;!t&&I&&(I.value=``,L&&(L.style.display=`none`)),M=`all`,z();let n=document.getElementById(`all-games-place`);n&&(n.style.display=`block`),Q()}function Et(){M=`web`,z();let e=document.getElementById(`all-games-place`);e&&(e.style.display=`block`),Q()}document.getElementById(`home`)?.addEventListener(`click`,e=>{e.preventDefault(),Tt()}),document.getElementById(`gamezone-games`)?.addEventListener(`click`,e=>{e.preventDefault(),Et()}),bt&&bt.querySelectorAll(`.catalog-type-tab`).forEach(e=>{e.addEventListener(`click`,()=>{M=e.getAttribute(`data-type`)||`all`,Q()})}),_t&&_t.addEventListener(`change`,()=>{Q()});function Dt(){let e=document.getElementById(`detailIcon`),t=document.getElementById(`gridIcon`);N===`grid`?(N=`detail`,e&&(e.style.display=`inline`),t&&(t.style.display=`none`)):(N=`grid`,e&&(e.style.display=`none`),t&&(t.style.display=`inline`)),document.querySelectorAll(`.game-card`).forEach(e=>{e.classList.remove(`detail-view`,`grid-view`),e.classList.add(`${N}-view`)})}yt&&yt.addEventListener(`click`,Dt);var Ot=document.createElement(`script`);Ot.src=`https://www.youtube.com/iframe_api`;var kt=document.getElementsByTagName(`script`)[0];kt.parentNode.insertBefore(Ot,kt);function $(){return/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)}function At(e){e.target.setVolume(50)}function jt(e){if(window.YT){if(e.data===window.YT.PlayerState.PLAYING&&$()){let e=Z.getIframe(),t=e.requestFullscreen||e.mozRequestFullScreen||e.webkitRequestFullscreen;t&&t.call(e),screen.orientation&&typeof screen.orientation.lock==`function`&&screen.orientation.lock(`landscape`).catch(()=>{})}else(e.data===window.YT.PlayerState.ENDED||e.data===window.YT.PlayerState.PAUSED||e.data===window.YT.PlayerState.CUED)&&$()&&screen.orientation&&typeof screen.orientation.unlock==`function`&&screen.orientation.unlock()}}function Mt(){if(Z&&typeof Z.setSize==`function`){let e=.6,t=$()?window.innerWidth*e:Math.min(854,window.innerWidth*.9),n=$()?window.innerWidth*e:Math.round(480/854*t);Z.setSize(t,n)}}window.onYouTubeIframeAPIReady=function(){let e=.6;Z=new window.YT.Player(`player`,{height:$()?window.innerWidth*e:480,width:$()?window.innerWidth*e:854,videoId:``,playerVars:{playsinline:1,autoplay:0,controls:1,rel:0},events:{onReady:At,onStateChange:jt}}),window.addEventListener(`resize`,Mt)},document.addEventListener(`visibilitychange`,()=>{document.hidden&&$()&&window.YT&&Z&&typeof Z.getPlayerState==`function`&&Z.getPlayerState()===window.YT.PlayerState.PLAYING&&Z.pauseVideo()}),window.addEventListener(`blur`,()=>{$()&&window.YT&&Z&&typeof Z.getPlayerState==`function`&&Z.getPlayerState()===window.YT.PlayerState.PLAYING&&Z.pauseVideo()});function Nt(){let e=document.getElementById(`site-player-wrap`);if(!e){let t=document.getElementById(`video-popup-content`);e=document.createElement(`div`),e.id=`site-player-wrap`,e.style.display=`none`,t.appendChild(e)}return e}function Pt(e){Ne=!0;let t=document.getElementById(`player`),n=document.getElementById(`site-player-wrap`);n&&(n.style.display=`none`,n.innerHTML=``),t&&(t.style.display=`block`),Z&&typeof Z.loadVideoById==`function`&&Z.loadVideoById(e),X&&(X.style.display=`flex`)}function Ft(e,t){let n=Le(t);if(!n)return;Ne=!0;let r=document.getElementById(`player`);Z&&typeof Z.stopVideo==`function`&&Z.stopVideo(),r&&(r.style.display=`none`);let i=Nt();i.innerHTML=`
    <div class="site-popup-header">
      <span class="site-popup-title">${P(e)}</span>
      <a href="${P(n)}" target="_blank" rel="noopener noreferrer" class="site-popup-open-link">Open ${P(new URL(n).hostname)} ↗</a>
    </div>
    <iframe class="site-popup-frame" src="${P(n)}" title="${P(e)}" allow="fullscreen; autoplay" allowfullscreen></iframe>
  `,i.style.display=`block`,X&&(X.style.display=`flex`)}function It(){Ne=!1,X&&(X.style.display=`none`),Z&&typeof Z.stopVideo==`function`&&Z.stopVideo();let e=document.getElementById(`site-player-wrap`);e&&(e.style.display=`none`,e.innerHTML=``);let t=document.getElementById(`player`);t&&(t.style.display=`block`)}vt?.addEventListener(`click`,It),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&Ne&&It()}),it(Pe),B.renderAdSlots(),B.loadPublicFirestoreData();