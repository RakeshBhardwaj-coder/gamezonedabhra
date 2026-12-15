import{initializeApp as e}from"https://www.gstatic.com/firebasejs/11.5.0/firebase-app.js";import{GoogleAuthProvider as t,browserLocalPersistence as n,browserSessionPersistence as r,createUserWithEmailAndPassword as i,getAuth as a,onAuthStateChanged as o,sendEmailVerification as s,sendPasswordResetEmail as c,setPersistence as l,signInWithEmailAndPassword as u,signInWithPopup as d,signOut as f,updateProfile as p}from"https://www.gstatic.com/firebasejs/11.5.0/firebase-auth.js";import{collection as m,deleteDoc as h,doc as g,getDoc as _,getDocFromServer as ee,getDocs as te,getFirestore as v,limit as y,query as b,serverTimestamp as ne,setDoc as re,updateDoc as ie}from"https://www.gstatic.com/firebasejs/11.5.0/firebase-firestore.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var ae={projectId:`gamezonedabhara`,appId:`1:893450050638:web:6fb193ba2d29d845c0771f`,apiKey:`AIzaSyC61AvxL1hr4rObTIddwpbjDsP0GD7ORlE`,authDomain:`gamezonedabhara.firebaseapp.com`,firestoreDatabaseId:`ai-studio-gamezone-2aaf7ab9-aa26-4c27-99b5-f9f8cb6ad1a6`,storageBucket:`gamezonedabhara.firebasestorage.app`,messagingSenderId:`893450050638`,measurementId:``,oAuthClientId:`893450050638-7b4fv26cbggh1t9a50che8nnatokf5gq.apps.googleusercontent.com`,recaptchaSiteKey:``},oe=!1,x=!1,se=null,S=`login`,C=null,ce=null;function le(){let e=document.getElementById(`lampAuthOverlay`);return e||(e=document.createElement(`div`),e.id=`lampAuthOverlay`,e.setAttribute(`aria-hidden`,`true`),document.body.appendChild(e)),e.innerHTML=`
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
  `,e}function w(e,t=`error`){let n=document.getElementById(`lampAuthFeedback`);n&&(n.textContent=e,n.className=`auth-feedback ${t}`)}function ue(){let e=document.getElementById(`lampAuthFeedback`);e&&(e.textContent=``,e.className=`auth-feedback`)}function T(){let e=document.getElementById(`lampAuthBody`);if(!e||!C)return;let t=C.auth.currentUser,n=C.ownerEmail||`rb610883@gmail.com`,r=!!(t&&typeof C.isOwnerEmail==`function`&&C.isOwnerEmail(t.email)),i=!!(t&&(typeof C.isVerifiedOwner==`function`?C.isVerifiedOwner(t):r&&t.emailVerified===!0));if(t){let a=(t.displayName||t.email||`Player`).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),o=(t.email||``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]);e.innerHTML=`
      <h1>
        Welcome back.
        <span>${i?`Owner Studio unlocked.`:`You’re already signed in.`}</span>
      </h1>
      <div id="lampAuthFeedback" class="auth-feedback"></div>
      <div class="signed-in-panel">
        <div class="signed-in-email">
          Signed in as <strong>${a}</strong><br>
          <span style="opacity:0.7;font-size:0.82rem;">${o}</span>
        </div>
        ${r&&!i?`
        <div style="font-size:0.82rem;color:#fca5a5;margin-bottom:8px;">
          Verify <strong>${n}</strong> or sign in with Google to unlock Owner Studio.
        </div>
        <button type="button" class="btn-secondary" id="lampVerifyOwnerBtn">Resend Verification Email</button>`:``}
        ${i?`
        <button type="button" class="btn-submit" id="lampGoOwnerBtn">
          <span>Open Owner Dashboard</span>
          <span>→</span>
        </button>`:``}
        <button type="button" class="${i?`btn-secondary`:`btn-submit`}" id="lampGoProfileBtn">
          <span>Open Player Profile</span>
          <span>→</span>
        </button>
        <button type="button" class="btn-secondary" id="lampSignOutBtn">Sign Out</button>
      </div>
    `,document.getElementById(`lampVerifyOwnerBtn`)?.addEventListener(`click`,async()=>{try{await C.sendEmailVerification(t),w(`Verification email sent to ${n}.`,`success`)}catch(e){w(e.message||`Could not send verification email.`)}}),document.getElementById(`lampGoOwnerBtn`)?.addEventListener(`click`,()=>{D(),typeof C.onOpenOwnerDashboard==`function`&&C.onOpenOwnerDashboard()}),document.getElementById(`lampGoProfileBtn`)?.addEventListener(`click`,()=>{D(),typeof C.onOpenProfile==`function`&&C.onOpenProfile()}),document.getElementById(`lampSignOutBtn`)?.addEventListener(`click`,async()=>{try{await C.signOut(C.auth),T()}catch(e){console.error(`Sign out error:`,e)}});return}let a=S===`forgot`?``:`
      <div class="auth-mode-tabs auth-mode-tabs-3" role="tablist">
        <button type="button" class="auth-mode-tab ${S===`login`?`active`:``}" data-mode="login">Login</button>
        <button type="button" class="auth-mode-tab ${S===`signup`?`active`:``}" data-mode="signup">Sign Up</button>
        <button type="button" class="auth-mode-tab ${S===`owner`?`active`:``}" data-mode="owner">Owner</button>
      </div>
    `;e.innerHTML=S===`login`?`
      ${a}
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
    `:S===`owner`?`
      ${a}
      <h1>
        Owner Studio.
        <span>Single owner: ${n}</span>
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
            <input id="lampLoginEmail" type="email" value="${n}" readonly required />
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
    `:S===`signup`?`
      ${a}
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
    `:`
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
    `,de(),ce&&=(w(ce.message,ce.type),null)}function de(){document.querySelectorAll(`#lampAuthOverlay .auth-mode-tab`).forEach(e=>{e.addEventListener(`click`,()=>{S=e.getAttribute(`data-mode`)||`login`,ue(),T()})}),document.querySelectorAll(`#lampAuthOverlay .toggle-pass`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-target`),n=t?document.getElementById(t):null;n&&(n.type=n.type===`password`?`text`:`password`)})}),document.getElementById(`lampToForgotBtn`)?.addEventListener(`click`,()=>{S=`forgot`,T()}),document.getElementById(`lampToSignupBtn`)?.addEventListener(`click`,()=>{S=`signup`,T()}),document.getElementById(`lampToLoginBtn`)?.addEventListener(`click`,()=>{S=`login`,T()});let e=C.ownerEmail||`rb610883@gmail.com`,t=document.getElementById(`lampGoogleBtn`);t&&t.addEventListener(`click`,async()=>{ue(),t.disabled=!0;try{let t=new C.GoogleAuthProvider;S===`owner`&&t.setCustomParameters({login_hint:e});let n=(await C.signInWithPopup(C.auth,t)).user,r=!!(typeof C.isOwnerEmail==`function`&&C.isOwnerEmail(n?.email));if(S===`owner`&&!r){let t=`Access denied: Only ${e} is the owner of GameZone.`;ce={message:t,type:`error`},await C.signOut(C.auth),w(t);return}let i=`users/${n.uid}`,a=C.doc(C.db,`users`,n.uid),o=C.capitalizeFirstLetter((n.displayName||n.email?.split(`@`)[0]||`Player`).trim()).slice(0,80)||`Player`,s=(n.email||``).trim().slice(0,254),c=null;try{c=await C.getDoc(a)}catch(e){C.handleFirestoreError(e,C.OperationType.GET,i)}if(!c||!c.exists())try{await C.setDoc(a,{uid:n.uid,username:o,email:s,createdAt:C.serverTimestamp(),updatedAt:C.serverTimestamp()})}catch(e){C.handleFirestoreError(e,C.OperationType.CREATE,i)}else try{await C.updateDoc(a,{username:o,email:s,updatedAt:C.serverTimestamp()})}catch(e){C.handleFirestoreError(e,C.OperationType.UPDATE,i)}D(),S===`owner`&&r&&typeof C.onOpenOwnerDashboard==`function`&&C.onOpenOwnerDashboard()}catch(e){console.error(`Google sign-in error:`,e),w(e.message||`Google sign-in failed.`)}finally{t.disabled=!1}});let n=document.getElementById(`lampLoginForm`);n&&n.addEventListener(`submit`,async t=>{t.preventDefault(),ue();let n=document.getElementById(`lampLoginEmail`).value.trim(),r=document.getElementById(`lampLoginPassword`).value,i=document.getElementById(`lampKeepSignedIn`)?.checked??!0,a=document.getElementById(`lampSubmitBtn`);if(S===`owner`&&!(typeof C.isOwnerEmail==`function`&&C.isOwnerEmail(n)))w(`Access denied: Only ${e} is authorized as Owner.`);else{a&&(a.disabled=!0);try{C.setPersistence&&C.browserLocalPersistence&&C.browserSessionPersistence&&await C.setPersistence(C.auth,i?C.browserLocalPersistence:C.browserSessionPersistence);let t=await C.signInWithEmailAndPassword(C.auth,n,r),a=!!(typeof C.isVerifiedOwner==`function`?C.isVerifiedOwner(t.user):typeof C.isOwnerEmail==`function`&&C.isOwnerEmail(t.user?.email)&&t.user?.emailVerified===!0),o=!!(typeof C.isOwnerEmail==`function`&&C.isOwnerEmail(t.user?.email));if(S===`owner`&&!o){let t=`Access denied: Only ${e} is authorized as Owner.`;ce={message:t,type:`error`},await C.signOut(C.auth),w(t)}else o&&!a?w(`Please verify ${e} or sign in with Google to unlock Owner Studio.`):(w(a?`Owner Studio unlocked! Opening dashboard...`:`Signed in! Returning to GameZone...`,`success`),setTimeout(()=>{D(),a&&typeof C.onOpenOwnerDashboard==`function`&&C.onOpenOwnerDashboard()},650))}catch(e){console.error(`Login error:`,e.code,e.message),e.code===`auth/invalid-credential`||e.code===`auth/wrong-password`||e.code===`auth/user-not-found`?w(`Incorrect email or password. Please try again.`):w(e.message||`Login failed.`)}finally{a&&(a.disabled=!1)}}});let r=document.getElementById(`lampSignupForm`);r&&r.addEventListener(`submit`,async t=>{t.preventDefault(),ue();let n=document.getElementById(`lampSignupUsername`).value.trim(),r=document.getElementById(`lampSignupEmail`).value.trim(),i=document.getElementById(`lampSignupPassword`).value,a=document.getElementById(`lampSubmitBtn`);if(typeof C.isOwnerEmail==`function`&&C.isOwnerEmail(r))w(`The address ${e} is reserved for the site owner. Use the Owner tab with Google Sign-In.`);else{a&&(a.disabled=!0);try{let e=(await C.createUserWithEmailAndPassword(C.auth,r,i)).user,t=C.capitalizeFirstLetter(n).slice(0,80)||`Player`,a=(e.email||r).trim().slice(0,254);await C.updateProfile(e,{displayName:t});let o=`users/${e.uid}`;try{await C.setDoc(C.doc(C.db,`users`,e.uid),{uid:e.uid,username:t,email:a,createdAt:C.serverTimestamp(),updatedAt:C.serverTimestamp()})}catch(e){C.handleFirestoreError(e,C.OperationType.CREATE,o)}C.sendEmailVerification(e).catch(()=>{}),w(`Account created! Welcome to GameZone.`,`success`),setTimeout(()=>{D()},900)}catch(e){console.error(`Signup error:`,e.code,e.message),e.code===`auth/email-already-in-use`?w(`That email is already registered. Try logging in instead.`):e.code===`auth/weak-password`?w(`Password must be at least 6 characters.`):w(e.message||`Could not create account.`)}finally{a&&(a.disabled=!1)}}});let i=document.getElementById(`lampForgotForm`);i&&i.addEventListener(`submit`,async e=>{e.preventDefault(),ue();let t=document.getElementById(`lampForgotEmail`).value.trim(),n=document.getElementById(`lampSubmitBtn`);n&&(n.disabled=!0);try{await C.sendPasswordResetEmail(C.auth,t),w(`Password reset link sent! Check your inbox.`,`success`)}catch(e){console.error(`Password reset error:`,e.code,e.message),w(e.message||`Failed to send reset link.`)}finally{n&&(n.disabled=!1)}})}function fe(){let e=document.getElementById(`lampAuthOverlay`),t=document.getElementById(`pullHint`),n=document.getElementById(`shadeWrapper`),r=document.getElementById(`chainCanvas`),i=r.getContext(`2d`),a=document.getElementById(`lampParticles`),o=a.getContext(`2d`);function s(n){x=!!n,e.classList.toggle(`lit`,x),t&&(t.textContent=x?`PULL AGAIN TO DIM`:`PULL THE CHAIN`)}function c(){s(!x)}t?.addEventListener(`click`,c),n?.addEventListener(`click`,c),document.getElementById(`lampBackBtn`)?.addEventListener(`click`,D),window.addEventListener(`mousemove`,t=>{if(!e.classList.contains(`open`)||!n)return;let r=(t.clientX/window.innerWidth-.5)*2,i=(t.clientY/window.innerHeight-.5)*2;n.style.transform=`rotate(${r*2.2}deg) translateY(${i*2}px)`});let l={x:20,y:8},u=Array.from({length:14},(e,t)=>({x:l.x+t*2.5,y:l.y+t*10,oldX:l.x+t*2.5,oldY:l.y+t*10})),d=!1,f=!1,p={x:0,y:0};function m(e){let t=r.getBoundingClientRect(),n=e.touches?e.touches[0].clientX:e.clientX,i=e.touches?e.touches[0].clientY:e.clientY;return{x:n-t.left,y:i-t.top}}function h(e){let t=m(e),n=u[u.length-1];(Math.hypot(t.x-n.x,t.y-n.y)<75||t.x<100&&t.y<230)&&(d=!0,f=!1,p=t)}function g(e){d&&(p=m(e),u[u.length-1].y-l.y>168&&!f&&(f=!0,c()))}function _(){if(d){let e=u[u.length-1];!f&&Math.hypot(p.x-e.x,p.y-e.y)<65&&c(),d=!1}}r.addEventListener(`mousedown`,h),window.addEventListener(`mousemove`,g),window.addEventListener(`mouseup`,_),r.addEventListener(`touchstart`,h,{passive:!0}),window.addEventListener(`touchmove`,g,{passive:!0}),window.addEventListener(`touchend`,_);function ee(){for(let e=1;e<14;e++){let t=u[e],n=(t.x-t.oldX)*.94,r=(t.y-t.oldY)*.94;t.oldX=t.x,t.oldY=t.y,t.x+=n,t.y+=r+.45}if(d){let e=u[13];e.x=Math.max(5,Math.min(145,p.x)),e.y=Math.max(40,Math.min(225,p.y))}for(let e=0;e<6;e++){u[0].x=l.x,u[0].y=l.y;for(let e=0;e<13;e++){let t=u[e],n=u[e+1],r=n.x-t.x,i=n.y-t.y,a=Math.hypot(r,i)||.001,o=(10-a)/a,s=r*o*.5,c=i*o*.5;e!==0&&(t.x-=s,t.y-=c),d&&e+1===13||(n.x+=s,n.y+=c)}}}function te(){i.clearRect(0,0,r.width,r.height),i.beginPath(),i.moveTo(u[0].x,u[0].y);for(let e=1;e<14;e++)i.lineTo(u[e].x,u[e].y);i.strokeStyle=x?`#f7d399`:`#8c7a6b`,i.lineWidth=1.6,i.stroke();for(let e=1;e<13;e++)i.beginPath(),i.arc(u[e].x,u[e].y,1.8,0,Math.PI*2),i.fillStyle=x?`#ffe6ba`:`#a89482`,i.fill();let e=u[13];i.beginPath(),i.arc(e.x,e.y,4.5,0,Math.PI*2),i.fillStyle=x?`#ffcf87`:`#bfa68a`,i.shadowColor=x?`#f5b368`:`transparent`,i.shadowBlur=x?10:0,i.fill(),i.shadowBlur=0}let v=0,y=0;function b(){v=a.width=window.innerWidth,y=a.height=window.innerHeight}window.addEventListener(`resize`,b),b();let ne=Array.from({length:34},(e,t)=>({x:Math.random()*v,y:Math.random()*y,r:t<8?Math.random()*26+12:Math.random()*2+.8,isBokeh:t<8,vx:(Math.random()-.5)*.25,vy:-Math.random()*.25-.08,alpha:Math.random()*.4+.1}));function re(){o.clearRect(0,0,v,y);for(let e of ne)e.x+=e.vx,e.y+=e.vy,e.y<-40&&(e.y=y+40),e.x<-40&&(e.x=v+40),e.x>v+40&&(e.x=-40),o.beginPath(),o.arc(e.x,e.y,e.r,0,Math.PI*2),e.isBokeh?(o.fillStyle=x?`rgba(245, 179, 104, ${e.alpha*.22})`:`rgba(255, 255, 255, ${e.alpha*.04})`,o.fill(),o.strokeStyle=x?`rgba(255, 215, 160, ${e.alpha*.28})`:`rgba(255, 255, 255, ${e.alpha*.06})`,o.lineWidth=1,o.stroke()):(o.fillStyle=x?`rgba(255, 224, 175, ${e.alpha})`:`rgba(255, 255, 255, ${e.alpha*.25})`,o.fill())}function ie(){e.classList.contains(`open`)?(ee(),te(),re(),se=requestAnimationFrame(ie)):se=null}e._startLoop=()=>{b(),se||=requestAnimationFrame(ie)},e._setLit=s,document.addEventListener(`keydown`,t=>{t.key===`Escape`&&e.classList.contains(`open`)&&D()})}function pe(e){C=e,oe||(oe=!0,le(),fe())}function E(e=`login`){if(!oe)return;S=e;let t=document.getElementById(`lampAuthOverlay`);T(),t.classList.add(`open`),t.setAttribute(`aria-hidden`,`false`),document.body.style.overflow=`hidden`,typeof t._startLoop==`function`&&t._startLoop()}function D(){let e=document.getElementById(`lampAuthOverlay`);e&&(e.classList.remove(`open`),e.setAttribute(`aria-hidden`,`true`),document.body.style.overflow=``,se&&=(cancelAnimationFrame(se),null))}function me(){let e=document.getElementById(`lampAuthOverlay`);oe&&e&&e.classList.contains(`open`)&&T()}var he=`rb610883@gmail.com`;function ge(e){return typeof e==`string`&&e.trim().toLowerCase()===`rb610883@gmail.com`}function O(e){return!!(e&&ge(e.email)&&e.emailVerified===!0)}var k={welcomePrefix:`Welcome to `,brandHighlight:`GameZone!`,aboutText:`Don't have a high-budget PC? No problem! Dive into the heart of true gaming at GameZone right there in Bilaspur, Koni.`,catalogTitle:`Available Games`,gamezoneSectionTitle:`GameZone Games`,footerText:`© Copyright Game Zone. All Rights Reserved`,adsenseClientId:`ca-pub-4868529078599636`},_e={top_banner:{slotId:`top_banner`,label:`Top Leaderboard Banner`,enabled:!0,adsenseSlotId:``,customHeadline:`Ad Space · Top Banner`,customBody:`AdSense ca-pub-4868529078599636 ready. Configure a Slot ID or custom sponsor in Owner Dashboard.`,customCta:``,customUrl:``},mid_catalog:{slotId:`mid_catalog`,label:`Mid-Catalog Banner`,enabled:!0,adsenseSlotId:``,customHeadline:`Ad Space · In-Catalog Slot`,customBody:`Dedicated placement inside the game catalog for AdSense or sponsor creatives.`,customCta:``,customUrl:``},footer_banner:{slotId:`footer_banner`,label:`Footer Banner`,enabled:!0,adsenseSlotId:``,customHeadline:`Ad Space · Footer Banner`,customBody:`Dedicated bottom banner slot ready for AdSense ca-pub-4868529078599636.`,customCta:``,customUrl:``}};function ve(e){return String(e||``).toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-+|-+$/g,``).slice(0,80)||`game-${Date.now()}`}function ye(e){let t={...k},n={top_banner:{..._e.top_banner},mid_catalog:{..._e.mid_catalog},footer_banner:{..._e.footer_banner}},r=new Map,i=`site`,a=null;function o(){return t}function s(){let n=document.getElementById(`welcome-prefix`),r=document.getElementById(`gamezone-text`),i=document.getElementById(`about-text`),a=document.getElementById(`footer-copyright-text`);n&&(n.textContent=t.welcomePrefix),r&&(r.textContent=t.brandHighlight),i&&(i.textContent=t.aboutText),a&&(a.textContent=t.footerText);let o=document.getElementById(`available-text`);o&&(o.textContent=e.isShowingGameZoneGames&&e.isShowingGameZoneGames()?t.gamezoneSectionTitle:t.catalogTitle)}function c(){let r=O(e.auth.currentUser),i=(t.adsenseClientId||`ca-pub-4868529078599636`).trim();Object.values(n).forEach(t=>{let n=document.getElementById(`ad-section-${t.slotId}`),a=document.getElementById(`ad-slot-${t.slotId}`);if(!n||!a)return;if(!t.enabled&&!r){n.style.display=`none`;return}n.style.display=`flex`;let o=e.escapeHtml(t.label),s=e.escapeHtml(i),c=r?`<button type="button" class="inline-owner-edit-btn ad-slot-edit-btn" data-slot="${e.escapeHtml(t.slotId)}">Edit Ad Slot</button>`:``;if(!t.enabled&&r)a.innerHTML=`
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
        `}let l=a.querySelector(`.ad-slot-edit-btn`);l&&l.addEventListener(`click`,()=>{f(`ads`)})})}async function l(){try{let n=await e.getDoc(e.doc(e.db,`siteConfig`,`main`));n.exists()&&(t={...k,...n.data()})}catch(e){console.warn(`Using default siteConfig:`,e?.message||e)}try{let t=e.query(e.collection(e.db,`adSlots`),e.limit(10));(await e.getDocs(t)).forEach(e=>{let t=e.data();t&&t.slotId&&n[t.slotId]&&(n[t.slotId]={...n[t.slotId],...t})})}catch(e){console.warn(`Using default adSlots:`,e?.message||e)}try{let t=e.query(e.collection(e.db,`games`),e.limit(100)),n=await e.getDocs(t);r=new Map,n.forEach(e=>{r.set(e.id,{...e.data(),id:e.id,fromFirestore:!0})})}catch(e){console.warn(`Using default games catalog:`,e?.message||e)}s(),c(),e.rebuildCatalogFromSources(r)}function u(e,t=`success`){let n=document.getElementById(`ownerDashFeedback`);n&&(n.textContent=e,n.className=`owner-dash-feedback ${t}`)}function d(){let e=document.getElementById(`ownerDashFeedback`);e&&(e.textContent=``,e.className=`owner-dash-feedback`)}function f(t=`site`,n=null){if(!O(e.auth.currentUser)){e.openAuthLamp(`owner`);return}i=t,a=n,e.hideAllPlaces();let r=document.getElementById(`place-for-owner-dashboard`);r&&(r.style.display=`block`,p(),r.scrollIntoView({behavior:`smooth`,block:`start`}))}function p(){let n=document.getElementById(`place-for-owner-dashboard`),r=e.auth.currentUser;if(!n||!O(r))return;let o=r.emailVerified===!1?`<div class="owner-dash-feedback error" style="display:block;">Your owner email is not yet verified in Firebase Auth. Please verify <strong>${e.escapeHtml(he)}</strong> or sign in via Google so Firestore saves are authorized.</div>`:``;n.innerHTML=`
      <div class="owner-dashboard">
        <div class="owner-dash-header">
          <div>
            <h2>Owner Editable Dashboard</h2>
            <p class="owner-dash-subtitle">Signed in as ${e.escapeHtml(r.email||`rb610883@gmail.com`)} · Live changes sync to Firebase Firestore</p>
          </div>
          <div class="owner-actions-row" style="margin-top:0;">
            <button type="button" class="owner-secondary-btn" id="ownerBackToCatalogBtn">View Live Site</button>
          </div>
        </div>

        ${o}
        <div id="ownerDashFeedback" class="owner-dash-feedback"></div>

        <div class="owner-dash-tabs" role="tablist">
          <button type="button" class="owner-dash-tab ${i===`site`?`active`:``}" data-tab="site">Site &amp; Hero Content</button>
          <button type="button" class="owner-dash-tab ${i===`games`?`active`:``}" data-tab="games">Games Catalog</button>
          <button type="button" class="owner-dash-tab ${i===`ads`?`active`:``}" data-tab="ads">Ad Slots (${e.escapeHtml(t.adsenseClientId)})</button>
          <button type="button" class="owner-dash-tab ${i===`users`?`active`:``}" data-tab="users">Players</button>
        </div>

        <div id="ownerDashBody"></div>
      </div>
    `,document.getElementById(`ownerBackToCatalogBtn`)?.addEventListener(`click`,()=>{e.hideAllPlaces(),document.getElementById(`all-games-place`).style.display=`block`}),n.querySelectorAll(`.owner-dash-tab`).forEach(e=>{e.addEventListener(`click`,()=>{i=e.getAttribute(`data-tab`)||`site`,a=null,d(),p()})});let s=document.getElementById(`ownerDashBody`);s&&(i===`site`?m(s):i===`games`?h(s):i===`ads`?g(s):i===`users`&&_(s))}function m(n){n.innerHTML=`
      <form id="ownerSiteForm" class="owner-form-grid">
        <div class="owner-field">
          <label for="cfgWelcomePrefix">Welcome Prefix</label>
          <input id="cfgWelcomePrefix" type="text" maxlength="100" required value="${e.escapeHtml(t.welcomePrefix)}">
        </div>
        <div class="owner-field">
          <label for="cfgBrandHighlight">Brand Highlight</label>
          <input id="cfgBrandHighlight" type="text" maxlength="60" required value="${e.escapeHtml(t.brandHighlight)}">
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
          <button type="submit" class="owner-primary-btn">Save Site Content</button>
          <button type="button" id="ownerResetSiteBtn" class="owner-secondary-btn">Reset to Defaults</button>
        </div>
      </form>
    `,document.getElementById(`ownerResetSiteBtn`)?.addEventListener(`click`,()=>{t={...k},m(n)}),document.getElementById(`ownerSiteForm`)?.addEventListener(`submit`,async n=>{n.preventDefault(),d();let r=e.auth.currentUser;if(!O(r))return;let i={welcomePrefix:document.getElementById(`cfgWelcomePrefix`).value.trim().slice(0,100)||k.welcomePrefix,brandHighlight:document.getElementById(`cfgBrandHighlight`).value.trim().slice(0,60)||k.brandHighlight,aboutText:document.getElementById(`cfgAboutText`).value.trim().slice(0,500)||k.aboutText,catalogTitle:document.getElementById(`cfgCatalogTitle`).value.trim().slice(0,100)||k.catalogTitle,gamezoneSectionTitle:document.getElementById(`cfgGamezoneTitle`).value.trim().slice(0,100)||k.gamezoneSectionTitle,footerText:document.getElementById(`cfgFooterText`).value.trim().slice(0,200)||k.footerText,adsenseClientId:document.getElementById(`cfgAdsenseClient`).value.trim().slice(0,64),updatedBy:r.uid,updatedAt:e.serverTimestamp()};try{await e.setDoc(e.doc(e.db,`siteConfig`,`main`),i),t={...t,...i},s(),c(),u(`Site content saved to Firebase and updated live.`,`success`)}catch(t){try{e.handleFirestoreError(t,e.OperationType.WRITE,`siteConfig/main`)}catch(e){u(e.message||`Could not save site config.`,`error`)}}})}function h(t){let n=e.getAllCatalogForOwner(),i=a?n.find(e=>e.id===a)||{id:``,title:``,description:``,pc:`Web Browser`,siteUrl:``,thumbnail:``,videoId:``,genre:``,ageRating:`12`,isGameZone:!0,hidden:!1}:null,o=i?`
        <form id="ownerGameForm" class="owner-form-grid" style="margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid #cbd5e1;">
          <div class="owner-field owner-form-full">
            <h3 style="margin:0;">${a===`__new__`?`Add Global Game`:`Edit Game: ${e.escapeHtml(i.title)}`}</h3>
          </div>
          <div class="owner-field">
            <label for="ogTitle">Game Title *</label>
            <input id="ogTitle" type="text" maxlength="120" required value="${e.escapeHtml(i.title)}">
          </div>
          <div class="owner-field">
            <label for="ogPc">Platform / PC</label>
            <input id="ogPc" type="text" maxlength="160" value="${e.escapeHtml(i.pc||``)}">
          </div>
          <div class="owner-field owner-form-full">
            <label for="ogDesc">Description *</label>
            <textarea id="ogDesc" rows="3" maxlength="1000" required>${e.escapeHtml(i.description)}</textarea>
          </div>
          <div class="owner-field">
            <label for="ogSiteUrl">Game Website URL (optional)</label>
            <input id="ogSiteUrl" type="text" maxlength="500" placeholder="https://..." value="${e.escapeHtml(i.siteUrl||``)}">
          </div>
          <div class="owner-field">
            <label for="ogThumb">Cover Image URL</label>
            <input id="ogThumb" type="text" maxlength="1000" value="${e.escapeHtml(i.thumbnail||``)}">
          </div>
          <div class="owner-field">
            <label for="ogVideo">YouTube Video URL or ID</label>
            <input id="ogVideo" type="text" maxlength="100" value="${e.escapeHtml(i.videoId||``)}">
          </div>
          <div class="owner-field">
            <label for="ogGenre">Genre</label>
            <input id="ogGenre" type="text" maxlength="160" value="${e.escapeHtml(i.genre||``)}">
          </div>
          <div class="owner-field">
            <label for="ogAge">Age Rating</label>
            <select id="ogAge">
              <option value="8" ${String(i.ageRating)===`8`?`selected`:``}>8+</option>
              <option value="12" ${String(i.ageRating)===`12`?`selected`:``}>12+ / Child</option>
              <option value="13" ${String(i.ageRating)===`13`?`selected`:``}>13+</option>
              <option value="16" ${String(i.ageRating)===`16`?`selected`:``}>16+</option>
              <option value="17" ${String(i.ageRating)===`17`?`selected`:``}>17+</option>
              <option value="18" ${String(i.ageRating)===`18`?`selected`:``}>18+</option>
            </select>
          </div>
          <div class="owner-field" style="display:flex;align-items:center;gap:18px;padding-top:22px;">
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input id="ogIsGameZone" type="checkbox" style="width:auto;" ${i.isGameZone||i.trending?`checked`:``}>
              Show in GameZone Games
            </label>
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input id="ogHidden" type="checkbox" style="width:auto;" ${i.hidden?`checked`:``}>
              Hide from visitors
            </label>
          </div>
          <div class="owner-actions-row owner-form-full">
            <button type="submit" class="owner-primary-btn">Save Game</button>
            <button type="button" id="ogCancelBtn" class="owner-secondary-btn">Cancel</button>
          </div>
        </form>
      `:``,s=n.map(t=>`
          <tr>
            <td><strong>${e.escapeHtml(t.title)}</strong></td>
            <td>${e.escapeHtml(t.ageRating||`12`)}+</td>
            <td>${t.isGameZone||t.trending?`GameZone Games`:`Standard`}</td>
            <td>${t.hidden?`Hidden`:`Visible`}</td>
            <td>
              <div class="owner-row-actions">
                <button type="button" class="owner-mini-btn og-row-edit" data-id="${e.escapeHtml(t.id)}">Edit</button>
                <button type="button" class="owner-mini-btn og-row-toggle" data-id="${e.escapeHtml(t.id)}">${t.hidden?`Show`:`Hide`}</button>
                ${t.fromFirestore?`<button type="button" class="owner-mini-btn danger og-row-delete" data-id="${e.escapeHtml(t.id)}">Reset/Delete</button>`:``}
              </div>
            </td>
          </tr>
        `).join(``);t.innerHTML=`
      ${o}
      <div class="owner-actions-row" style="margin-top:0;justify-content:space-between;">
        <span style="font-size:0.9rem;font-weight:600;font-variant-numeric:tabular-nums;">${n.length} Games in Catalog</span>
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
          <tbody>${s}</tbody>
        </table>
      </div>
    `,document.getElementById(`ogNewBtn`)?.addEventListener(`click`,()=>{a=`__new__`,h(t)}),document.getElementById(`ogCancelBtn`)?.addEventListener(`click`,()=>{a=null,h(t)}),document.getElementById(`ownerGameForm`)?.addEventListener(`submit`,async n=>{n.preventDefault(),d();let i=e.auth.currentUser;if(!O(i))return;let o=document.getElementById(`ogTitle`).value.trim().slice(0,120),s=document.getElementById(`ogDesc`).value.trim().slice(0,1e3),c=document.getElementById(`ogPc`).value.trim().slice(0,160),l=document.getElementById(`ogSiteUrl`).value.trim(),f=l?e.normalizeSiteUrl(l).slice(0,500):``,p=document.getElementById(`ogThumb`).value.trim().slice(0,1e3),m=e.extractYouTubeId(document.getElementById(`ogVideo`).value.trim()).slice(0,32),g=document.getElementById(`ogGenre`).value.trim().slice(0,160),_=document.getElementById(`ogAge`).value.trim().slice(0,16)||`12`,ee=document.getElementById(`ogIsGameZone`).checked,te=document.getElementById(`ogHidden`).checked;if(!o||!s){u(`Game title and description are required.`,`error`);return}let v=a===`__new__`?ve(o):a,y=r.get(v),b=e.doc(e.db,`games`,v);try{if(y){let t={id:v,title:o,description:s,pc:c,siteUrl:f,thumbnail:p,videoId:m,genre:g,ageRating:_,isGameZone:ee,hidden:te,updatedBy:i.uid,createdAt:y.createdAt||e.serverTimestamp(),updatedAt:e.serverTimestamp()};await e.updateDoc(b,{title:o,description:s,pc:c,siteUrl:f,thumbnail:p,videoId:m,genre:g,ageRating:_,isGameZone:ee,hidden:te,updatedBy:i.uid,updatedAt:e.serverTimestamp()}),r.set(v,{...t,fromFirestore:!0})}else{let t={id:v,title:o,description:s,pc:c,siteUrl:f,thumbnail:p,videoId:m,genre:g,ageRating:_,isGameZone:ee,hidden:te,updatedBy:i.uid,createdAt:e.serverTimestamp(),updatedAt:e.serverTimestamp()};await e.setDoc(b,t);let n=await e.getDoc(b);r.set(v,{...n.exists()?n.data():t,id:v,fromFirestore:!0})}a=null,e.rebuildCatalogFromSources(r),h(t),u(`Saved "${o}" to Firebase.`,`success`)}catch(t){try{e.handleFirestoreError(t,y?e.OperationType.UPDATE:e.OperationType.CREATE,`games/${v}`)}catch(e){u(e.message||`Could not save game.`,`error`)}}}),t.querySelectorAll(`.og-row-edit`).forEach(e=>{e.addEventListener(`click`,()=>{a=e.getAttribute(`data-id`),h(t)})}),t.querySelectorAll(`.og-row-toggle`).forEach(i=>{i.addEventListener(`click`,async()=>{let a=i.getAttribute(`data-id`),o=n.find(e=>e.id===a),s=e.auth.currentUser;if(!o||!O(s))return;let c=!o.hidden,l=e.doc(e.db,`games`,a),d=r.get(a);try{if(d)await e.updateDoc(l,{hidden:c,updatedBy:s.uid,updatedAt:e.serverTimestamp()}),r.set(a,{...d,hidden:c,fromFirestore:!0});else{let t={id:a,title:String(o.title||``).slice(0,120),description:String(o.description||``).slice(0,1e3),pc:String(o.pc||``).slice(0,160),siteUrl:String(o.siteUrl||``).slice(0,500),thumbnail:String(o.thumbnail||``).slice(0,1e3),videoId:String(o.videoId||``).slice(0,32),genre:String(o.genre||``).slice(0,160),ageRating:String(o.ageRating||`12`).slice(0,16),isGameZone:!!(o.isGameZone||o.trending),hidden:c,updatedBy:s.uid,createdAt:e.serverTimestamp(),updatedAt:e.serverTimestamp()};await e.setDoc(l,t);let n=await e.getDoc(l);r.set(a,{...n.exists()?n.data():t,id:a,fromFirestore:!0})}e.rebuildCatalogFromSources(r),h(t),u(`Updated visibility for "${o.title}".`,`success`)}catch(t){try{e.handleFirestoreError(t,e.OperationType.UPDATE,`games/${a}`)}catch(e){u(e.message||`Could not update game visibility.`,`error`)}}})}),t.querySelectorAll(`.og-row-delete`).forEach(n=>{n.addEventListener(`click`,async()=>{let i=n.getAttribute(`data-id`);if(i)try{await e.deleteDoc(e.doc(e.db,`games`,i)),r.delete(i),e.rebuildCatalogFromSources(r),h(t),u(`Removed custom Firestore override/game.`,`success`)}catch(t){try{e.handleFirestoreError(t,e.OperationType.DELETE,`games/${i}`)}catch(e){u(e.message||`Could not delete game.`,`error`)}}})})}function g(t){t.innerHTML=Object.values(n).map(t=>`
        <form class="owner-form-grid owner-ad-form" data-slot="${e.escapeHtml(t.slotId)}" style="margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid #cbd5e1;">
          <div class="owner-field owner-form-full" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <h3 style="margin:0;">${e.escapeHtml(t.label)}</h3>
            <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;">
              <input type="checkbox" class="ad-enabled-input" style="width:auto;" ${t.enabled?`checked`:``}>
              Enabled
            </label>
          </div>
          <div class="owner-field">
            <label>Slot Label</label>
            <input type="text" class="ad-label-input" maxlength="80" required value="${e.escapeHtml(t.label)}">
          </div>
          <div class="owner-field">
            <label>Google AdSense Slot ID (numeric data-ad-slot)</label>
            <input type="text" class="ad-slotid-input" maxlength="64" placeholder="e.g. 1234567890 (leave blank for custom banner)" value="${e.escapeHtml(t.adsenseSlotId||``)}">
          </div>
          <div class="owner-field">
            <label>Custom Headline (fallback when no AdSense Slot ID)</label>
            <input type="text" class="ad-headline-input" maxlength="120" value="${e.escapeHtml(t.customHeadline||``)}">
          </div>
          <div class="owner-field">
            <label>Custom CTA Button Label</label>
            <input type="text" class="ad-cta-input" maxlength="50" placeholder="e.g. Sponsor Now" value="${e.escapeHtml(t.customCta||``)}">
          </div>
          <div class="owner-field">
            <label>Custom Banner Copy</label>
            <input type="text" class="ad-body-input" maxlength="280" value="${e.escapeHtml(t.customBody||``)}">
          </div>
          <div class="owner-field">
            <label>Custom Destination URL</label>
            <input type="text" class="ad-url-input" maxlength="500" placeholder="https://..." value="${e.escapeHtml(t.customUrl||``)}">
          </div>
          <div class="owner-actions-row owner-form-full" style="margin-top:4px;">
            <button type="submit" class="owner-primary-btn">Save ${e.escapeHtml(t.label)}</button>
          </div>
        </form>
      `).join(``),t.querySelectorAll(`.owner-ad-form`).forEach(t=>{t.addEventListener(`submit`,async r=>{r.preventDefault(),d();let i=e.auth.currentUser;if(!O(i))return;let a=t.getAttribute(`data-slot`),o={slotId:a,label:t.querySelector(`.ad-label-input`).value.trim().slice(0,80)||a,enabled:t.querySelector(`.ad-enabled-input`).checked,adsenseSlotId:t.querySelector(`.ad-slotid-input`).value.trim().slice(0,64),customHeadline:t.querySelector(`.ad-headline-input`).value.trim().slice(0,120),customBody:t.querySelector(`.ad-body-input`).value.trim().slice(0,280),customCta:t.querySelector(`.ad-cta-input`).value.trim().slice(0,50),customUrl:t.querySelector(`.ad-url-input`).value.trim().slice(0,500),updatedBy:i.uid,updatedAt:e.serverTimestamp()};try{await e.setDoc(e.doc(e.db,`adSlots`,a),o),n[a]={...n[a],...o},c(),u(`Saved "${o.label}" ad placement.`,`success`)}catch(t){try{e.handleFirestoreError(t,e.OperationType.WRITE,`adSlots/${a}`)}catch(e){u(e.message||`Could not save ad slot.`,`error`)}}})})}async function _(t){t.innerHTML=`<p>Loading registered players...</p>`;try{let n=await e.getDocs(e.query(e.collection(e.db,`users`),e.limit(50))),r=[];if(n.forEach(e=>r.push(e.data())),r.length===0){t.innerHTML=`<p>No registered player profiles found yet.</p>`;return}let i=r.map(t=>`
          <tr>
            <td><strong>${e.escapeHtml(t.username||`Player`)}</strong></td>
            <td>${e.escapeHtml(t.email||``)}</td>
            <td style="font-family:monospace;font-size:0.78rem;">${e.escapeHtml(t.uid||``)}</td>
          </tr>
        `).join(``);t.innerHTML=`
        <p style="margin-top:0;font-size:0.9rem;font-variant-numeric:tabular-nums;"><strong>${r.length}</strong> player profiles loaded</p>
        <div class="owner-table-wrap">
          <table class="owner-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>UID</th>
              </tr>
            </thead>
            <tbody>${i}</tbody>
          </table>
        </div>
      `}catch(n){try{e.handleFirestoreError(n,e.OperationType.LIST,`users`)}catch(n){t.innerHTML=`<p style="color:#dc2626;">Could not load players: ${e.escapeHtml(n.message)}</p>`}}}return{getSiteConfig:o,applySiteConfigToDom:s,renderAdSlots:c,loadPublicFirestoreData:l,openOwnerDashboard:f}}var be=e(ae),A=a(be),xe=v(be,ae.firestoreDatabaseId),Se=Object.freeze({CREATE:`create`,UPDATE:`update`,DELETE:`delete`,LIST:`list`,GET:`get`,WRITE:`write`});function Ce(e,t,n){let r={error:e instanceof Error?e.message:String(e),authInfo:{userId:A.currentUser?.uid??null,email:A.currentUser?.email??null,emailVerified:A.currentUser?.emailVerified??null,isAnonymous:A.currentUser?.isAnonymous??null,tenantId:A.currentUser?.tenantId??null,providerInfo:(A.currentUser?.providerData||[]).map(e=>({providerId:e.providerId,email:e.email}))},operationType:t,path:n};throw console.error(`Firestore Error: `,JSON.stringify(r)),Error(JSON.stringify(r))}async function we(){try{await ee(g(xe,`test`,`connection`))}catch(e){e instanceof Error&&e.message.includes(`the client is offline`)&&console.error(`Please check your Firebase configuration.`)}}we();var Te=!1,j=`all`,M=`detail`,Ee=new Map,De=[];function Oe(e){return typeof e!=`string`||!e?e:e.charAt(0).toUpperCase()+e.slice(1)}function N(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function P(e){let t=String(e||``).trim();if(!t)return``;let n=/^https?:\/\//i.test(t)?t:`https://${t}`;try{let e=new URL(n);if(e.protocol===`http:`||e.protocol===`https:`)return e.href}catch{return``}return``}function ke(e){let t=String(e||``).trim();return t?/^(img|icon|logo)\//i.test(t)?t:P(t)||`img/GameZoneLogo.png`:`img/GameZoneLogo.png`}function Ae(e){let t=String(e||``).trim();if(!t)return``;if(/^[a-zA-Z0-9_-]{11}$/.test(t))return t;try{let e=new URL(/^https?:\/\//i.test(t)?t:`https://${t}`);if(e.hostname.includes(`youtu.be`))return e.pathname.replace(/^\//,``).slice(0,11);if(e.searchParams.has(`v`))return e.searchParams.get(`v`).slice(0,11);let n=e.pathname.match(/\/(?:shorts|embed)\/([a-zA-Z0-9_-]{11})/);if(n)return n[1]}catch{return``}return``}function je(e){return!!(P(e?.siteUrl)||e?.isGameZone)}var Me=document.getElementById(`pageUpButton`);Me&&Me.addEventListener(`click`,()=>{window.scrollTo({top:0,behavior:`smooth`})}),window.addEventListener(`scroll`,()=>{let e=document.getElementById(`pageUpButton`);e&&(window.scrollY>300?(e.classList.remove(`hidden`),e.classList.add(`visible`)):(e.classList.remove(`visible`),e.classList.add(`hidden`)))}),document.addEventListener(`DOMContentLoaded`,()=>{let e=document.getElementById(`pageUpButton`);e&&e.classList.add(`hidden`)});var F=document.querySelector(`#gamezone-logo img`),Ne=document.getElementById(`gamepad-logo`),Pe=document.querySelector(`.col-left a`),I=!1,Fe=200;function Ie(e){if(!Ne)return;let t=e?`10deg`:`0deg`;Ne.style.transition=`transform ${Fe/1e3}s ease`,Ne.style.transform=`rotate(${t})`}F&&Pe&&(F.addEventListener(`mouseenter`,()=>{I||Ie(!0)}),F.addEventListener(`mouseleave`,()=>{I||Ie(!1)}),F.addEventListener(`click`,()=>{I=!I,Ie(I),window.location.href=Pe.getAttribute(`href`)}),F.addEventListener(`touchstart`,e=>{e.preventDefault(),I=!I,Ie(I),setTimeout(()=>{window.location.href=Pe.getAttribute(`href`)},Fe)}));var L=document.getElementById(`search-input`),R=document.getElementById(`clear-button`),z=document.getElementById(`suggestions-box`),Le=document.getElementById(`suggestions-list`),Re=document.getElementById(`search-btn`),ze=[`PlayBladeFight`,`Valorant`,`GTA5 Enhanced`,`Sekiro`,`Session Skate Sim`,`Marvel's Spider-Man 2`,`God of War Ragnarök`,`RDR 2`,`The Last of Us Part-1`,`Assassin's Creed Unity`,`Watch Dog 2`,`Need for Speed Payback`,`Forza horizon 5`,`Free Fire Max`,`Goat Simulator 3`,`Kamla horror`,`Resident Evil Village`,`Euro Truck Simulator2`,`Just Cause 4`,`World War Z: Aftermath`,`Speed Storm Disney`,`Fall Guys`,`Ghost of Tsushima`,`Call of Duty®: Warzone™`];L&&z&&Le&&(L.addEventListener(`input`,()=>{R&&(R.style.display=L.value?`block`:`none`);let e=L.value.trim().toLowerCase();if(e){let t=Array.from(new Set([...De.map(e=>e.title),...ze])).filter(t=>t.toLowerCase().includes(e));Le.innerHTML=``,t.length>0?(t.forEach(e=>{let t=document.createElement(`li`);t.textContent=e,t.addEventListener(`click`,()=>{L.value=e,z.style.display=`none`,Q()}),Le.appendChild(t)}),z.style.display=`block`):z.style.display=`none`}else z.style.display=`none`,Q()}),L.addEventListener(`keydown`,e=>{e.key===`Enter`&&(z.style.display=`none`,wt({preserveSearch:!0}))}),L.addEventListener(`focusout`,function(){!this.value&&R&&(R.style.display=`none`)})),R&&L&&R.addEventListener(`click`,()=>{L.value=``,L.focus(),R.style.display=`none`,Q()}),Re&&Re.addEventListener(`click`,e=>{e.preventDefault(),z&&(z.style.display=`none`),wt({preserveSearch:!0});let t=document.getElementById(`gameContainer`);t&&t.scrollIntoView({behavior:`smooth`,block:`start`})}),document.addEventListener(`click`,e=>{z&&!e.target.closest(`.search-bar`)&&(z.style.display=`none`);let t=document.getElementById(`userProfileContainer`);t&&!e.target.closest(`#userProfileContainer`)&&t.classList.remove(`open`)});var Be=`gamezone_night_mode`,Ve=document.getElementById(`nightModeCheckbox`)||document.querySelector(`.switch input`);function He(e){let t=!!e;document.body.classList.toggle(`night-mode`,t),document.body.classList.toggle(`dark-mode`,t),Ve&&(Ve.checked=t)}try{He(localStorage.getItem(Be)===`true`)}catch{He(!1)}Ve&&Ve.addEventListener(`change`,function(){He(this.checked);try{localStorage.setItem(Be,String(this.checked))}catch{}});var Ue=document.querySelector(`.hamburger`),We=document.querySelector(`.nav-links`),Ge=document.querySelectorAll(`.nav-links a`);Ue&&We&&(Ue.addEventListener(`click`,()=>{Ue.classList.toggle(`active`),We.classList.toggle(`active`)}),Ge.forEach(e=>{e.addEventListener(`click`,()=>{We.classList.contains(`active`)&&(Ue.classList.remove(`active`),We.classList.remove(`active`))})}));function B(){[`all-games-place`,`place-for-user-profile`,`place-for-owner-dashboard`,`place-for-add-game`].forEach(e=>{let t=document.getElementById(e);t&&(t.style.display=`none`)})}function Ke(e){B();let t=document.getElementById(`place-for-user-profile`);t&&(t.innerHTML=e,t.style.display=`block`)}var qe=[{id:`playbladefight`,title:`PlayBladeFight`,description:`BLADE Fight: Endless Survival — Top-down fantasy multiplayer arena with orbiting blades, boss battles, AI bots, and live multiplayer at playbladefight.web.app.`,pc:`Web Browser · playbladefight.web.app`,siteUrl:`https://playbladefight.web.app`,thumbnail:`img/playbladefight_cover.jpg`,keywords:[`playbladefight`,`blade fight`,`bladefight`,`endless survival`,`playbladefight.web.app`],genre:`Action, Multiplayer, Endless Survival`,ageRating:`12`,isGameZone:!0,trending:!0},{id:`valorant`,title:`Valorant`,description:`VALORANT is a 5v5 tactical shooter. Character-based combat, a global stage. Use varied abilities, precise gunplay, and adaptive teamwork to outwit foes and fully dominate the competition.`,pc:`pc1 | pc2 | pc3`,thumbnail:`https://i.pinimg.com/736x/5a/59/cb/5a59cbcd013100462fd70a73b67ce9cf.jpg`,videoId:`e_E9W2vsRbQ`,genre:`Tactical Shooter`,ageRating:`13`,isGameZone:!1,trending:!0},{id:`gta5-enhanced`,title:`GTA5 Enhanced`,description:`Grand Theft Auto V (GTA V) is an open-world action-adventure game set in the fictional state of San Andreas, focusing on the sprawling city of Los Santos.`,pc:`pc1 | pc2 | pc3`,thumbnail:`https://m.media-amazon.com/images/M/MV5BOGI2Yjk1ZTEtZTA2Yy00ZjQ3LTk4MTgtYTgyMGQ1Zjk3YjgzXkEyXkFqcGc@.jpg`,videoId:`hvoD7ehZPcM`,genre:`Open world`,ageRating:`12`,isGameZone:!1,trending:!0},{id:`sekiro`,title:`Sekiro`,description:`Shadows Die Twice you are the 'one-armed wolf', a disgraced and disfigured warrior rescued from the brink of death. Bound to protect a young lord who is the descendant of an ancient bloodline, you become the target of many vicious enemies, including the dangerous Ashina clan.`,pc:`pc2`,thumbnail:`https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/814380/capsule_616x353.jpg`,videoId:`rXMX4YJ7Lks`,genre:`Sword fighting, Fighting, Survival`,ageRating:`18`,isGameZone:!1,trending:!0},{id:`session-skate-sim`,title:`Session Skate Sim`,description:`Session: Skate Sim is a sports video game developed by independent developer Crea-ture Studios for Microsoft Windows, Nintendo Switch, PlayStation, and Xbox.`,pc:`pc2`,thumbnail:`https://imgs.search.brave.com/wCKOF4NN-VmiNdt-oNGRwLHt0tOgQOd8Jant5DE7Ht8/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMtcHJkLmlnbmlt/Z3MuY29tLzIwMjIv/MDcvMTIvc2Vzc2lv/bi1za2F0ZS1zaW0t/YnV0dG9uLWZpbi0x/NjU3NjY5NTEwNzIx/LmpwZz9jcm9wPTE6/MSxzbWFydCZmb3Jt/YXQ9anBnJmF1dG89/d2VicCZxdWFsaXR5/PTgw`,videoId:`kTo59FyCHhs`,genre:`Adventure, Third Person, Simulation, Competitive`,ageRating:`12`,isGameZone:!1,trending:!1},{id:`marvels-spider-man-2`,title:`Marvel's Spider-Man 2`,description:`Spider-Sense tingling… Mask-up for more thrilling web-slinging heroics as Marvel's Spider-Man 2 swings onto PC. Developed by Insomniac Games in collaboration with Marvel, and optimized for PC by Nixxes Software.`,pc:`pc2`,thumbnail:`https://imgs.search.brave.com/7dQ-MuvyfzS2Sgyxx8VKPqqoNjfHGEFrgMkpq_bWdZY/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzLzNjLzFi/LzdjLzNjMWI3Yzll/NTk2ZjhhMjc4YTQz/NjRjNDE3YTRkMWU1/LmpwZw`,videoId:`nq1M_Wc4FIc`,genre:`Adventure, Third Person, Fighting, Competitive`,ageRating:`18`,isGameZone:!1,trending:!0},{id:`god-of-war-ragnarok`,title:`God of War Ragnarök`,description:`Death is never the end. Kratos will have access to his weapons, skills, shields and abilities, but each new attempt will reset his Stats, Runic Attacks and Perks.`,pc:`pc1 | pc2 | pc3`,thumbnail:`https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2322010/capsule_616x353.jpg`,videoId:`dIQGI36BxDE`,genre:`Action, Adventure`,ageRating:`18`,isGameZone:!1,trending:!0},{id:`rdr-2`,title:`RDR 2`,description:`Winner of over 175 Game of the Year Awards and recipient of over 250 perfect scores, Red Dead Redemption 2 is the epic tale of outlaw Arthur Morgan and the infamous Van der Linde gang, on the run across America at the dawn of the modern age.`,pc:`pc1 | pc2`,thumbnail:`https://i.pinimg.com/originals/c5/2a/78/c52a787b7790ca66c4ae9710d3d30e31.jpg`,videoId:`gmA6MrX81z4`,genre:`Adventure, Action`,ageRating:`16`,isGameZone:!1,trending:!1},{id:`the-last-of-us-part-1`,title:`The Last of Us Part-1`,description:`Experience the emotional storytelling and unforgettable characters in The Last of Us, winner of over 200 Game of the Year awards. Joel is hired to smuggle 14-year-old Ellie out of a military quarantine zone.`,pc:`pc3`,thumbnail:`https://imgs.search.brave.com/GhCPSKxVw154IYWRGDkbWkksZLr2sWzyeulKcWa2s9o/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMtcHJkLmlnbmlt/Z3MuY29tLzIwMjIv/MDYvMDkvdGhlLWxh/c3Qtb2YtdXMtcGFy/dC0xLWJ1dHRvbi0x/NjU0NzkxODU1ODcw/LmpwZz9jcm9wPTE6/MSxzbWFydCZmb3Jt/YXQ9anBnJmF1dG89/d2VicCZxdWFsaXR5/PTgw`,videoId:`R2Ebc_OFeug`,genre:`Adventure, Action`,ageRating:`17`,isGameZone:!1,trending:!1},{id:`assassins-creed-unity`,title:`Assassin's Creed Unity`,description:`Paris, 1789 – The French Revolution turns a once-magnificent city into a place of terror and chaos. Its cobblestone streets run red with the blood of commoners who dared to rise up against the oppressive aristocracy.`,pc:`pc2`,thumbnail:`https://imgs.search.brave.com/nGzhUQybl5xAauMO_ZsyA0BHzR3NIxj3PVW07IpyBQI/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9nYW1l/bHVzdGVyLmNvbS93/cC1jb250ZW50L3Vw/bG9hZHMvMjAyNC8w/My9JTUdfMjcxMC5q/cGVn`,videoId:`xzCEdSKMkdU`,genre:`Strategy, Fighting`,ageRating:`18`,isGameZone:!1,trending:!1},{id:`watch-dog-2`,title:`Watch Dog 2`,description:`Watch Dogs 2 is an action-adventure game with stealth elements played from a third-person perspective as Marcus Holloway, a young hacker. Explore a massive and dynamic open-world offering an incredible variety of gameplay possibilities.`,pc:`pc3`,thumbnail:`https://imgs.search.brave.com/iAqq3ybkgBLvw0IfEKQHcxuSGlDyC1YmO3pZIKpoq0w/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tLm1l/ZGlhLWFtYXpvbi5j/b20vaW1hZ2VzL00v/TVY1Qk16UmpZalEx/WkRJdE5qazRZeTAw/WVRaaUxXRXhOemN0/Tm1ReE9ERTROakky/WmpWaVhrRXlYa0Zx/Y0djQC5qcGc`,videoId:`hh9x4NqW0Dw`,genre:`Open world, Strategy, Hacking`,ageRating:`16`,isGameZone:!1,trending:!1},{id:`need-for-speed-payback`,title:`Need for Speed Payback`,description:`Need for Speed Payback is a racing video game set in the fictional open world of Fortune Valley.`,pc:`pc1`,thumbnail:`https://imgs.search.brave.com/MJaW3ZOhLbKK8vj0qhT4uHHTnxwG4dCzzmFnM8qO6Z0/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXZlLmNv/bS93cC93cDIyNjc3/NDguanBn`,videoId:`kc-OcOduEx0`,genre:`Racing, Wheel`,ageRating:`8`,isGameZone:!1,trending:!0},{id:`forza-horizon-5`,title:`Forza horizon 5`,description:`Explore the vibrant open-world landscapes of Mexico with limitless driving action in hundreds of the world's greatest cars.`,pc:`pc1`,thumbnail:`https://imgs.search.brave.com/TRYctPO9UU_RUy687jiLQWyKBbv4r8TsW1UK3YHadeY/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMtcHJkLmlnbmlt/Z3MuY29tLzIwMjEv/MDgvMjQvZm9yemEt/aG9yaXpvbi01LWJ1/dHRvbi1maW4tMTYy/OTgzMDA2ODM3OS5q/cGc_Y3JvcD0xOjEs/c21hcnQmZm9ybWF0/PWpwZyZhdXRvPXdl/YnAmcXVhbGl0eT04/MA`,videoId:`Rv7xLt5yNsM`,genre:`Racing, Wheel`,ageRating:`8`,isGameZone:!1,trending:!0},{id:`free-fire-max`,title:`Free Fire Max`,description:`Battle Royale action with fast-paced survival matches and custom squad combat.`,pc:`pc2`,thumbnail:`https://imgs.search.brave.com/LFyxzLqwCjIhulFFIajJaQJyyEaEVsHw5kGjbkvwV_k/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXZlLmNv/bS93cC93cDEyMTI1/MzE5LmpwZw`,videoId:`g4WHiMVq1-8`,genre:`Shooter, Competitive, Multiplayer`,ageRating:`12`,isGameZone:!1,trending:!0},{id:`goat-simulator-3`,title:`Goat Simulator 3`,description:`Goat Simulator 3 is a third-person sandbox adventure game where you become the literal GOAT across the island of San Angora.`,pc:`pc2`,thumbnail:`https://imgs.search.brave.com/YEF9YS-qvu-VQTfyngTftC2_zcSRGWa-WmF-ZIu6LOA/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMubmludGVuZG8u/Y29tL2ltYWdlL3Vw/bG9hZC9mX2F1dG8v/cV9hdXRvL2Rwcl8x/LjUvc3RvcmUvc29m/dHdhcmUvc3dpdGNo/LzcwMDEwMDAwMDY2/MzYyL2UzOWU2MGYy/YzBhYTdlZmJjYWEw/MDMyMWNiNTY4M2U0/Y2M4NGEzOTIxNzJk/MGJlYWU4ZTc1ODQ2/ODgzMTlhNDc`,videoId:`2wkTsOoxqQc`,genre:`Funny, Open-world, Simulation`,ageRating:`12`,isGameZone:!1,trending:!0},{id:`kamla-horror`,title:`Kamla horror`,description:`Step into the eerie world of Kamla's Exorcism, a chilling survival horror game set in 1980s India. Solve ancient puzzles and perform the exorcism ritual in time.`,pc:`pc2`,thumbnail:`https://imgs.search.brave.com/T2huJ-_iKXr2ftn-s3rskyRekqXuExuufKOxAkCLy8g/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWcu/eW91dHViZS5jb20v/dmkvVlNqZ1BBUkxD/dDAvMC5qcGc`,videoId:`vhYQDGWdxyA`,genre:`Survival Horror, Horror`,ageRating:`12`,isGameZone:!1,trending:!1},{id:`resident-evil-village`,title:`Resident Evil Village`,description:`Resident Evil Village is a survival horror game and the eighth main installment in the Resident Evil series.`,pc:`pc1 | pc2 | pc3`,thumbnail:`https://imgs.search.brave.com/kjsJe03X_SXWBYuwNITaVIkPMbuZ6CG83fV8hVqwsJE/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXQuY29t/L3cvZnVsbC84LzUv/Ny8xNDM0MTgtMTky/MHgxMDgwLWRlc2t0/b3AtZnVsbC1oZC1y/ZXNpZGVudC1ldmls/LXZpbGxhZ2UtYmFj/a2dyb3VuZC1waG90/by5qcGc`,videoId:`arEdruKxrQ8`,genre:`Survival Horror, Horror, Story`,ageRating:`18`,isGameZone:!1,trending:!0},{id:`euro-truck-simulator2`,title:`Euro Truck Simulator2`,description:`Euro Truck Simulator 2 is a truck simulator game developed and published by SCS Software.`,pc:`pc0`,thumbnail:`https://imgs.search.brave.com/GVG2NHtUzE0Sx3POm6Zdlthh_AJkteunEfy9Hb-PByw/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly91cGxv/YWQud2lraW1lZGlh/Lm9yZy93aWtpcGVk/aWEvZW4vdGh1bWIv/MC8wZS9FdXJvX1Ry/dWNrX1NpbXVsYXRv/cl8yX2NvdmVyLmpw/Zy81MTJweC1FdXJv/X1RydWNrX1NpbXVs/YXRvcl8yX2NvdmVy/LmpwZw`,videoId:`5uvwfskYwl0`,genre:`Racing Wheel, Simulation`,ageRating:`18`,isGameZone:!1,trending:!1},{id:`just-cause-4`,title:`Just Cause 4`,description:`Just Cause 4 is an action-adventure game developed by Avalanche Studios and published by Square Enix.`,pc:`pc0`,thumbnail:`https://imgs.search.brave.com/374iDve6vAYmYEfKLmaprcU4E-IXpM0LE-nP5xXO7xs/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMxLmlnbmltZ3Mu/Y29tLzIwMTgvMDYv/MTEvanVzdC1jYXVz/ZS00LS0tYnV0dG9u/LTAtMTUyODY5MzE4/ODQzOS5qcGc_Y3Jv/cD0xOjEsc21hcnQm/Zm9ybWF0PWpwZyZh/dXRvPXdlYnAmcXVh/bGl0eT04MA`,videoId:`Lfek7Kcq16g`,genre:`Fight, Open world, Survival`,ageRating:`16`,isGameZone:!1,trending:!1},{id:`world-war-z-aftermath`,title:`World War Z: Aftermath`,description:`Zombie survival. Battle massive hordes in new, global locations. Intense story episodes, upgraded gameplay, and visceral action.`,pc:`pc1 | pc2 | pc3`,thumbnail:`https://i.pinimg.com/736x/39/7d/c4/397dc4777e4190bd6b2459e414565614.jpg`,videoId:`EYQk3eDa-V8`,genre:`Survival`,ageRating:`18`,isGameZone:!1,trending:!1},{id:`speed-storm-disney`,title:`Speed Storm Disney`,description:`An incredible lineup of Disney and Pixar Racers suited up and revved up for racing combat.`,pc:`pc2 | pc3`,thumbnail:`https://imgs.search.brave.com/M6PFPNeiTdaiv2tf8l9vTo1xecm9vAzGtG4Vfy2De4Q/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZS5hcGkucGxheXN0/YXRpb24uY29tL3Z1/bGNhbi9hcC9ybmQv/MjAyMzA5LzIyMTQv/NWY1NzZhZTI3M2M0/MzU2ODVjNGNkNzdk/MTk1YWQzMGQxOTY5/MDE5YjE2YzhlMzUy/LmpwZw`,videoId:`bXOd3Pue-NA`,genre:`Multiplayer, Competitive`,ageRating:`12`,isGameZone:!1,trending:!1},{id:`fall-guys`,title:`Fall Guys`,description:`Fall Guys: Stumble through wacky obstacle courses, compete with friends, or create your own wild levels. Multiplayer mayhem!`,pc:`pc0`,thumbnail:`https://i.pinimg.com/736x/63/6b/6f/636b6fb101da5efa2e69fa197114c47c.jpg`,videoId:`Wj3dUvGLjNQ`,genre:`Multiplayer, Competitive`,ageRating:`12`,isGameZone:!1,trending:!1},{id:`ghost-of-tsushima`,title:`Ghost of Tsushima`,description:`Ghost of Tsushima is an action-adventure game developed by Sucker Punch Productions. Play as Jin Sakai, a samurai on a quest to protect Tsushima.`,pc:`pc0`,keywords:[`tsushima`,`tshushima`,`tushima`,`ghost of`],thumbnail:`https://imgs.search.brave.com/qi2rZlquCyIumgEiijYTy2eNODzsFl6eHaizeGrQpeQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YXByb3h5LnR2dHJv/cGVzLm9yZy93aWR0/aC8xMjAwL2h0dHBz/Oi8vc3RhdGljLnR2/dHJvcGVzLm9yZy9w/bXdpa2kvcHViL2lt/YWdlcy9naG9zdG9m/dHN1c2hpbWEucG5n`,videoId:`RcWk08PBe7k`,genre:`Fighting, Sword, Competitive`,ageRating:`16`,isGameZone:!1,trending:!1},{id:`call-of-duty-warzone`,title:`Call of Duty®: Warzone™`,description:`Welcome to Call of Duty: Warzone, the massive combat arena. Experience thrilling modes and new gameplay with different maps and tournaments.`,pc:`pc0`,thumbnail:`https://i.pinimg.com/736x/ec/63/30/ec63301f24e5456516c9cd2754b53166.jpg`,videoId:`0E44DClsX5Q`,genre:`FPS, Multiplayer, Competitive, Battle Royale`,ageRating:`18`,isGameZone:!1,trending:!1}],Je=`gamezone_custom_games`;function Ye(){try{let e=localStorage.getItem(Je),t=e?JSON.parse(e):[];return Array.isArray(t)?t.map(e=>({...e,id:e.id||ve(e.title)})):[]}catch{return[]}}function Xe(e){try{localStorage.setItem(Je,JSON.stringify(e))}catch{}}function Ze(){let e=new Map;return qe.forEach(t=>{let n=t.id||ve(t.title);e.set(n,{...t,id:n})}),Ye().forEach(t=>{let n=t.id||ve(t.title);e.set(n,{...t,id:n,isCustom:!0})}),Ee.forEach((t,n)=>{let r=e.get(n)||{};e.set(n,{...r,...t,id:n,fromFirestore:!0})}),Array.from(e.values())}function Qe(e){e instanceof Map&&(Ee=e),De=Ze().filter(e=>!e.hidden),Q()}var V=ye({auth:A,db:xe,doc:g,getDoc:_,setDoc:re,updateDoc:ie,deleteDoc:h,collection:m,query:b,limit:y,getDocs:te,serverTimestamp:ne,handleFirestoreError:Ce,OperationType:Se,escapeHtml:N,normalizeSiteUrl:P,extractYouTubeId:Ae,openAuthLamp:E,hideAllPlaces:B,isShowingGameZoneGames:()=>j===`web`,rebuildCatalogFromSources:Qe,getAllCatalogForOwner:Ze});document.getElementById(`ownerOpenDashboardBtn`)?.addEventListener(`click`,()=>{V.openOwnerDashboard(`site`)}),document.getElementById(`ownerDashboardOption`)?.addEventListener(`click`,e=>{e.preventDefault(),document.getElementById(`userProfileContainer`)?.classList.remove(`open`),V.openOwnerDashboard(`site`)}),document.getElementById(`ownerEditHeroBtn`)?.addEventListener(`click`,()=>{V.openOwnerDashboard(`site`)}),document.getElementById(`inlineEditHeroBtn`)?.addEventListener(`click`,()=>{V.openOwnerDashboard(`site`)}),document.getElementById(`inlineEditCatalogBtn`)?.addEventListener(`click`,()=>{V.openOwnerDashboard(`site`)}),document.getElementById(`ownerEditAdsBtn`)?.addEventListener(`click`,()=>{V.openOwnerDashboard(`ads`)}),document.getElementById(`ownerSignOutBtn`)?.addEventListener(`click`,()=>{f(A).catch(e=>console.error(`Logout error:`,e))}),document.getElementById(`footerOwnerLoginBtn`)?.addEventListener(`click`,e=>{e.preventDefault(),E(`owner`)});var H=document.querySelector(`.user-name`),$e=document.querySelector(`.user-email`),U=document.getElementById(`userProfileContainer`),et=document.getElementById(`userProfileTrigger`),W=document.getElementById(`userAvatarImg`),G=document.getElementById(`loginNavBtn`),tt=document.getElementById(`ownerBar`),nt=document.getElementById(`ownerBarEmail`),rt=document.getElementById(`ownerDashboardOption`),it=document.getElementById(`inlineEditHeroBtn`),at=document.getElementById(`inlineEditCatalogBtn`);et&&U&&et.addEventListener(`click`,e=>{e.stopPropagation(),U.classList.toggle(`open`)}),W&&W.addEventListener(`error`,()=>{W.src=`icon/user.png`,W.classList.add(`is-default-icon`)}),o(A,async e=>{let t=O(e);if(tt&&(tt.style.display=t?`block`:`none`),nt&&e&&(nt.textContent=e.email||``),rt&&(rt.style.display=t?`block`:`none`),it&&(it.style.display=t?`inline-block`:`none`),at&&(at.style.display=t?`inline-block`:`none`),e){U&&(U.style.display=`inline-flex`);let t=!!e.photoURL;W&&(W.src=t?e.photoURL:`icon/user.png`,W.classList.toggle(`is-default-icon`,!t)),G&&(G.style.display=t?`none`:`inline-block`),$e&&($e.textContent=e.email||``),H&&e.displayName&&(H.textContent=e.displayName);let n=`users/${e.uid}`;try{let t=await _(g(xe,`users`,e.uid));t.exists()&&t.data().username&&H?H.textContent=t.data().username:!e.displayName&&H&&(H.textContent=`User`)}catch(t){!e.displayName&&H&&(H.textContent=`User`);try{Ce(t,Se.GET,n)}catch(e){console.error(e)}}}else{U&&(U.style.display=`none`,U.classList.remove(`open`)),W&&(W.src=`icon/user.png`,W.classList.add(`is-default-icon`)),G&&(G.style.display=`inline-block`),H&&(H.textContent=`User`),$e&&($e.textContent=`example@gmail.com`);let e=document.getElementById(`place-for-owner-dashboard`);if(e&&e.style.display!==`none`){B();let e=document.getElementById(`all-games-place`);e&&(e.style.display=`block`)}}me(),V.renderAdSlots(),Q()});var K=document.querySelector(`.center-text`),q=document.querySelector(`.sparkle`),J=[],Y=document.querySelector(`.cursor`),ot=!1;function st(){K&&q&&Y&&(K.classList.add(`hovered`),q.style.opacity=`1`,Y.style.display=`block`,ot=!0)}function ct(){K&&q&&Y&&(K.classList.remove(`hovered`),q.style.opacity=`0`,Y.style.display=`none`,ot=!1,J.forEach(e=>e.remove()),J.length=0)}function lt(e){if(!K||!q||!Y)return;let t,n;e.touches?(t=e.touches[0].clientX,n=e.touches[0].clientY):(t=e.clientX,n=e.clientY);let r=K.getBoundingClientRect();if(t<r.left||t>r.right||n<r.top||n>r.bottom){ct();return}ot||st(),q.style.left=`${t}px`,q.style.top=`${n}px`,Y.style.left=`${t}px`,Y.style.top=`${n}px`;let i=document.createElement(`div`);i.classList.add(`trail`),i.style.left=`${t}px`,i.style.top=`${n}px`,i.style.width=`5px`,i.style.height=`5px`,document.body.appendChild(i),J.push(i),J.length>20&&J.shift().remove(),J.forEach((e,t)=>{let n=5*(1+t/5);e.style.width=`${Math.min(10,n)}px`,e.style.height=`${Math.min(10,n)}px`,e.style.opacity=String(1-t/20)})}K&&q&&(K.addEventListener(`mouseenter`,st),K.addEventListener(`touchstart`,st),K.addEventListener(`mouseleave`,ct),K.addEventListener(`touchend`,ct),K.addEventListener(`touchcancel`,ct),K.addEventListener(`mousemove`,lt),K.addEventListener(`touchmove`,lt),q.style.opacity=`0`),document.getElementById(`logoutOption`)?.addEventListener(`click`,e=>{e.preventDefault(),f(A).then(()=>{B();let e=document.getElementById(`all-games-place`);e&&(e.style.display=`block`)}).catch(e=>{console.error(`Logout error:`,e)})}),document.getElementById(`userProfile`)?.addEventListener(`click`,e=>{e.preventDefault(),window.scrollBy({top:300,behavior:`smooth`}),fetch(`account/userProfile.html`).then(e=>e.text()).then(e=>{Ke(e);let t=A.currentUser;t&&ut(t.uid)})});async function ut(e){function t(e){let t=document.getElementById(`dot`),n=document.getElementById(`active`);t&&(t.style.backgroundColor=e?`green`:`red`),n&&(n.textContent=e?`online`:`offline`)}let n=`users/${e}`;try{let n=await _(g(xe,`users`,e));if(n.exists()){let e=n.data(),r=e.gender||`N/A`,i=e.dob||`N/A`,a=e.dob?`${dt(e.dob)} yr`:`N/A`,o=e.paidAmount??0,s=e.totalHour??0,c=e.leftHour??0,l=e.usedHour??0,u=e.startDate||`N/A`,d=e.planForDays??0;document.getElementById(`userName`).textContent=e.username||A.currentUser?.displayName||`Username`,document.getElementById(`email`).innerHTML=`<strong>Email:</strong> ${N(e.email||A.currentUser?.email||``)}`,document.getElementById(`gender`).innerHTML=`<strong>Gender:</strong> ${N(r)}`,document.getElementById(`dob`).innerHTML=`<strong>DOB:</strong> ${N(i)}`,document.getElementById(`age`).innerHTML=`<strong>Age:</strong> ${N(a)}`,document.getElementById(`payingAmount`).innerHTML=`<strong>Paying Amount:</strong> ${N(o)}₹`,document.getElementById(`totalHour`).textContent=` ${s} Hr`,document.getElementById(`expiryDate`).textContent=`${ft(e.startDate,d)}`,document.getElementById(`startDate`).innerHTML=`<strong>Start Date:</strong> ${N(u)}`,document.getElementById(`planForDays`).innerHTML=`<strong>Plan For Days:</strong> ${N(d)}`,document.getElementById(`remainingDays`).innerHTML=`<strong>Remaining Days:</strong> ${N(pt(e.startDate,d))}`,document.getElementById(`leftHour`).textContent=`${c} Hr`,document.getElementById(`usedHour`).textContent=`${l} Hr`,document.getElementById(`profilePlan`).textContent=`Plan: ${e.plan||`Standard`}`,t(!!e.isActive)}else A.currentUser&&(document.getElementById(`userName`).textContent=A.currentUser.displayName||`Player`,document.getElementById(`email`).innerHTML=`<strong>Email:</strong> ${N(A.currentUser.email||``)}`,t(!0))}catch(e){try{Ce(e,Se.GET,n)}catch(e){console.error(e)}}}function dt(e){if(!e||typeof e!=`string`)return`N/A`;let t=e.split(`/`);if(t.length<3)return`N/A`;let n=parseInt(t[0],10),r=parseInt(t[1],10)-1,i=parseInt(t[2],10),a=new Date(i,r,n);if(isNaN(a.getTime()))return`N/A`;let o=new Date,s=o.getFullYear()-a.getFullYear(),c=o.getMonth()-a.getMonth();return(c<0||c===0&&o.getDate()<a.getDate())&&s--,s}function ft(e,t){if(!e||typeof e!=`string`)return`N/A`;let n=e.split(`/`);if(n.length<3)return`N/A`;let[r,i,a]=n.map(Number),o=new Date(a,i-1,r);if(isNaN(o.getTime()))return`N/A`;let s=new Date(o.getTime()+t*24*60*60*1e3);return`${String(s.getDate()).padStart(2,`0`)}/${String(s.getMonth()+1).padStart(2,`0`)}/${s.getFullYear()}`}function pt(e,t){if(!e||typeof e!=`string`)return 0;let n=e.split(`/`);if(n.length<3)return 0;let[r,i,a]=n.map(Number),o=new Date(a,i-1,r);if(isNaN(o.getTime()))return 0;let s=new Date(o);s.setDate(o.getDate()+t);let c=s.getTime()-Date.now();return Math.ceil(c/864e5)}pe({auth:A,db:xe,doc:g,getDoc:_,setDoc:re,updateDoc:ie,serverTimestamp:ne,handleFirestoreError:Ce,OperationType:Se,signInWithEmailAndPassword:u,createUserWithEmailAndPassword:i,sendEmailVerification:s,updateProfile:p,sendPasswordResetEmail:c,GoogleAuthProvider:t,signInWithPopup:d,setPersistence:l,browserLocalPersistence:n,browserSessionPersistence:r,signOut:f,capitalizeFirstLetter:Oe,ownerEmail:he,isOwnerEmail:ge,isVerifiedOwner:O,onOpenOwnerDashboard:()=>{V.openOwnerDashboard(`site`)},onOpenProfile:()=>{document.getElementById(`userProfile`)?.click()}}),G&&G.addEventListener(`click`,e=>{e.preventDefault(),document.querySelector(`.nav-links`)?.classList.remove(`active`),E(`login`)}),document.getElementById(`userBtn`)?.addEventListener(`click`,e=>{e.preventDefault(),document.getElementById(`userProfileContainer`)?.classList.remove(`open`),E(`login`)}),window.location.hash===`#login`?E(`login`):window.location.hash===`#signup`?E(`signup`):window.location.hash===`#owner`?E(`owner`):window.location.hash===`#forgot`&&E(`forgot`);function mt(){window.scrollBy({top:300,behavior:`smooth`}),B();let e=document.getElementById(`place-for-add-game`);e&&(e.innerHTML=`
    <div class="add-game-container">
      <h2>Add Your Own Game</h2>
      <div id="add-game-feedback" style="text-align:center;margin-bottom:10px;font-weight:600;color:#dc2626;"></div>
      <form id="addGameForm">
        <div class="form-group">
          <label for="customGameTitle">Game Title *</label>
          <input type="text" id="customGameTitle" placeholder="e.g. PlayBladeFight" required>
        </div>
        <div class="form-group">
          <label for="customGameSite">Game Website URL (optional — enables live hover preview)</label>
          <input type="text" id="customGameSite" placeholder="e.g. playbladefight.web.app">
        </div>
        <div class="form-group">
          <label for="customGameThumbnail">Cover Image URL (optional)</label>
          <input type="text" id="customGameThumbnail" placeholder="https://... (defaults to GameZone cover)">
        </div>
        <div class="form-group">
          <label for="customGameVideo">YouTube Trailer URL or ID (optional)</label>
          <input type="text" id="customGameVideo" placeholder="https://youtu.be/... or video ID">
        </div>
        <div class="form-group">
          <label for="customGameDescription">Description *</label>
          <textarea id="customGameDescription" rows="3" placeholder="Describe gameplay, controls, or features..." required></textarea>
        </div>
        <div class="form-group">
          <label for="customGamePc">Platform / PC</label>
          <input type="text" id="customGamePc" placeholder="e.g. Web Browser or pc1 | pc2" value="Web Browser">
        </div>
        <div class="form-group">
          <label for="customGameAge">Age Rating</label>
          <select id="customGameAge">
            <option value="12">Child / 12+</option>
            <option value="16">16+</option>
            <option value="18">18+</option>
          </select>
        </div>
        <div class="form-group add-game-checkbox-row">
          <input type="checkbox" id="customGameIsGameZone" checked>
          <label for="customGameIsGameZone">List in GameZone Games (Web Playable)</label>
        </div>
        <div class="add-game-actions">
          <button type="submit" class="add-game-submit-btn">Add Game</button>
          <button type="button" id="cancelAddGameBtn" class="add-game-cancel-btn">Cancel</button>
        </div>
      </form>
    </div>
  `,e.style.display=`block`,document.getElementById(`cancelAddGameBtn`)?.addEventListener(`click`,()=>{B();let e=document.getElementById(`all-games-place`);e&&(e.style.display=`block`)}),document.getElementById(`addGameForm`)?.addEventListener(`submit`,e=>{e.preventDefault();let t=document.getElementById(`add-game-feedback`),n=document.getElementById(`customGameTitle`).value.trim(),r=document.getElementById(`customGameSite`).value.trim(),i=document.getElementById(`customGameThumbnail`).value.trim(),a=document.getElementById(`customGameVideo`).value.trim(),o=document.getElementById(`customGameDescription`).value.trim(),s=document.getElementById(`customGamePc`).value.trim(),c=document.getElementById(`customGameAge`).value,l=document.getElementById(`customGameIsGameZone`).checked;if(!n||!o){t&&(t.textContent=`Please enter a game title and description.`);return}let u=r?P(r):``;if(r&&!u){t&&(t.textContent=`Please enter a valid website URL (e.g. playbladefight.web.app).`);return}let d={id:`custom-${Date.now()}`,isCustom:!0,title:n,description:o,pc:s||(u?new URL(u).hostname:`Custom Game`),siteUrl:u,thumbnail:ke(i),videoId:Ae(a),keywords:[n.toLowerCase(),...u?[new URL(u).hostname.toLowerCase()]:[]],ageRating:c,isGameZone:!!(l||u)},f=Ye();f.unshift(d),Xe(f),Qe(Ee),wt(),window.scrollTo({top:0,behavior:`smooth`})}))}document.getElementById(`addGameNavBtn`)?.addEventListener(`click`,e=>{e.preventDefault(),mt()});var ht=document.getElementById(`age-filter`),gt=document.getElementById(`gameContainer`),X=document.getElementById(`video-popup`),_t=document.getElementById(`close-button`),vt=document.getElementById(`toggleView`),yt=document.getElementById(`catalogTypeTabs`),Z;function bt(){yt&&yt.querySelectorAll(`.catalog-type-tab`).forEach(e=>{let t=(e.getAttribute(`data-type`)||`all`)===j;e.classList.toggle(`active`,t),e.setAttribute(`aria-selected`,String(t))})}function xt(){let e=document.getElementById(`available-text`),t=document.getElementById(`age-filter-text`),n=V.getSiteConfig();e&&(e.textContent=j===`web`?n.gamezoneSectionTitle||`GameZone Games`:j===`pc`?`PC Games`:n.catalogTitle||`Available Games`),t&&(t.textContent=j===`web`?`Filter GameZone Games by Age:`:`Filter by Age Rating:`)}function St(){gt&&(gt.innerHTML=`
    <div style="text-align: center; padding: 20px;">
      <img src="https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExd2N0OHM1dGw5NHRwb3Bvemx5djhhMHJ3ajhncG42bDkxM3V6aTBiMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ch67rqHED7Ue8mKupV/giphy.gif" alt="No Games Available" style="max-width: 200px; margin-bottom: 10px;">
      <p>No games available, Sorry!!!.</p>
    </div>
  `)}function Ct(e){if(!gt)return;gt.innerHTML=``;let t=O(A.currentUser);e.forEach(e=>{let n=je(e),r=e.siteUrl?P(e.siteUrl):``,i=r?N(r):``,a=N(e.title),o=N(e.description),s=N(e.pc||(n?`Web Browser`:`PC`)),c=N(ke(e.thumbnail)),l=document.createElement(`div`);l.classList.add(`game-card`,`${M}-view`,n?`game-card--web`:`game-card--pc`);let u=`Web Game`;if(r)try{u=new URL(r).hostname}catch{u=`Web Game`}if(l.innerHTML=`
      <div class="game-card-media">
        <img src="${c}" alt="${a}" onerror="this.onerror=null;this.src='img/GameZoneLogo.png';">
        ${i?`
        <div class="live-web-preview" aria-hidden="true">
          <div class="live-web-preview-bar">
            <span>${N(u)}</span>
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
          ${e.isCustom?`<button type="button" class="remove-custom-game-btn">Remove</button>`:``}
          ${t?`<button type="button" class="owner-edit-card-btn">Edit</button>`:``}
        </div>
      </div>
    `,l.querySelector(`.game-card-media`)?.addEventListener(`click`,()=>{r?Pt(e.title,r):e.videoId&&Nt(e.videoId)}),r){let t=l.querySelector(`.live-web-preview`),n=null;l.addEventListener(`mouseenter`,()=>{t&&(n=setTimeout(()=>{if(!t.querySelector(`iframe`)){let n=document.createElement(`iframe`);n.className=`live-web-preview-frame`,n.src=r,n.title=`${e.title} Live Preview`,n.loading=`lazy`,n.tabIndex=-1,n.setAttribute(`allow`,`autoplay; fullscreen`),t.appendChild(n)}l.classList.add(`is-preview-active`)},160))}),l.addEventListener(`mouseleave`,()=>{if(n&&=(clearTimeout(n),null),l.classList.remove(`is-preview-active`),t){let e=t.querySelector(`iframe`);e&&e.remove()}})}l.querySelector(`.remove-custom-game-btn`)?.addEventListener(`click`,t=>{t.stopPropagation(),Xe(Ye().filter(t=>t.id!==e.id)),Qe(Ee)}),l.querySelector(`.owner-edit-card-btn`)?.addEventListener(`click`,t=>{t.stopPropagation(),V.openOwnerDashboard(`games`,e.id)}),l.addEventListener(`touchstart`,()=>{M===`grid`&&l.classList.add(`hover-effect`)}),l.addEventListener(`touchend`,()=>{l.classList.remove(`hover-effect`)}),l.addEventListener(`touchcancel`,()=>{l.classList.remove(`hover-effect`)}),gt.appendChild(l)})}function Q(){bt(),xt();let e=[...De];j===`web`?e=e.filter(e=>je(e)):j===`pc`&&(e=e.filter(e=>!je(e)));let t=ht?ht.value:`all`;if(t!==`all`){let n=parseInt(t,10);e=n===18?e.filter(e=>parseInt(e.ageRating,10)>=n):e.filter(e=>parseInt(e.ageRating,10)<=n)}let n=L?L.value.trim().toLowerCase():``;n&&(e=e.filter(e=>(e.title||``).toLowerCase().includes(n)||(e.pc||``).toLowerCase().includes(n)||(e.genre||``).toLowerCase().includes(n)||Array.isArray(e.keywords)&&e.keywords.some(e=>String(e).toLowerCase().includes(n)))),e.length===0?St():Ct(e)}function wt(e={}){let{preserveSearch:t=!1}=e;!t&&L&&(L.value=``,R&&(R.style.display=`none`)),j=`all`,B();let n=document.getElementById(`all-games-place`);n&&(n.style.display=`block`),Q()}function Tt(){j=`web`,B();let e=document.getElementById(`all-games-place`);e&&(e.style.display=`block`),Q()}document.getElementById(`home`)?.addEventListener(`click`,e=>{e.preventDefault(),wt()}),document.getElementById(`gamezone-games`)?.addEventListener(`click`,e=>{e.preventDefault(),Tt()}),yt&&yt.querySelectorAll(`.catalog-type-tab`).forEach(e=>{e.addEventListener(`click`,()=>{j=e.getAttribute(`data-type`)||`all`,Q()})}),ht&&ht.addEventListener(`change`,()=>{Q()});function Et(){let e=document.getElementById(`detailIcon`),t=document.getElementById(`gridIcon`);M===`grid`?(M=`detail`,e&&(e.style.display=`inline`),t&&(t.style.display=`none`)):(M=`grid`,e&&(e.style.display=`none`),t&&(t.style.display=`inline`)),document.querySelectorAll(`.game-card`).forEach(e=>{e.classList.remove(`detail-view`,`grid-view`),e.classList.add(`${M}-view`)})}vt&&vt.addEventListener(`click`,Et);var Dt=document.createElement(`script`);Dt.src=`https://www.youtube.com/iframe_api`;var Ot=document.getElementsByTagName(`script`)[0];Ot.parentNode.insertBefore(Dt,Ot);function $(){return/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)}function kt(e){e.target.setVolume(50)}function At(e){if(window.YT){if(e.data===window.YT.PlayerState.PLAYING&&$()){let e=Z.getIframe(),t=e.requestFullscreen||e.mozRequestFullScreen||e.webkitRequestFullscreen;t&&t.call(e),screen.orientation&&typeof screen.orientation.lock==`function`&&screen.orientation.lock(`landscape`).catch(()=>{})}else(e.data===window.YT.PlayerState.ENDED||e.data===window.YT.PlayerState.PAUSED||e.data===window.YT.PlayerState.CUED)&&$()&&screen.orientation&&typeof screen.orientation.unlock==`function`&&screen.orientation.unlock()}}function jt(){if(Z&&typeof Z.setSize==`function`){let e=.6,t=$()?window.innerWidth*e:Math.min(854,window.innerWidth*.9),n=$()?window.innerWidth*e:Math.round(480/854*t);Z.setSize(t,n)}}window.onYouTubeIframeAPIReady=function(){let e=.6;Z=new window.YT.Player(`player`,{height:$()?window.innerWidth*e:480,width:$()?window.innerWidth*e:854,videoId:``,playerVars:{playsinline:1,autoplay:0,controls:1,rel:0},events:{onReady:kt,onStateChange:At}}),window.addEventListener(`resize`,jt)},document.addEventListener(`visibilitychange`,()=>{document.hidden&&$()&&window.YT&&Z&&typeof Z.getPlayerState==`function`&&Z.getPlayerState()===window.YT.PlayerState.PLAYING&&Z.pauseVideo()}),window.addEventListener(`blur`,()=>{$()&&window.YT&&Z&&typeof Z.getPlayerState==`function`&&Z.getPlayerState()===window.YT.PlayerState.PLAYING&&Z.pauseVideo()});function Mt(){let e=document.getElementById(`site-player-wrap`);if(!e){let t=document.getElementById(`video-popup-content`);e=document.createElement(`div`),e.id=`site-player-wrap`,e.style.display=`none`,t.appendChild(e)}return e}function Nt(e){Te=!0;let t=document.getElementById(`player`),n=document.getElementById(`site-player-wrap`);n&&(n.style.display=`none`,n.innerHTML=``),t&&(t.style.display=`block`),Z&&typeof Z.loadVideoById==`function`&&Z.loadVideoById(e),X&&(X.style.display=`flex`)}function Pt(e,t){let n=P(t);if(!n)return;Te=!0;let r=document.getElementById(`player`);Z&&typeof Z.stopVideo==`function`&&Z.stopVideo(),r&&(r.style.display=`none`);let i=Mt();i.innerHTML=`
    <div class="site-popup-header">
      <span class="site-popup-title">${N(e)}</span>
      <a href="${N(n)}" target="_blank" rel="noopener noreferrer" class="site-popup-open-link">Open ${N(new URL(n).hostname)} ↗</a>
    </div>
    <iframe class="site-popup-frame" src="${N(n)}" title="${N(e)}" allow="fullscreen; autoplay" allowfullscreen></iframe>
  `,i.style.display=`block`,X&&(X.style.display=`flex`)}function Ft(){Te=!1,X&&(X.style.display=`none`),Z&&typeof Z.stopVideo==`function`&&Z.stopVideo();let e=document.getElementById(`site-player-wrap`);e&&(e.style.display=`none`,e.innerHTML=``);let t=document.getElementById(`player`);t&&(t.style.display=`block`)}_t?.addEventListener(`click`,Ft),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&Te&&Ft()}),Qe(Ee),V.renderAdSlots(),V.loadPublicFirestoreData();