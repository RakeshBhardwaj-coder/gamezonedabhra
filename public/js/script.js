import { initializeApp } from "https://www.gstatic.com/firebasejs/11.5.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/11.5.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  updateDoc,
  deleteDoc,
  collection,
  query,
  limit,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.5.0/firebase-firestore.js";
import firebaseConfig from "../../firebase-applet-config.json";
import { initAuthLamp, openAuthLamp, refreshAuthLamp } from "./authLamp.js";
import {
  createOwnerController,
  OWNER_EMAIL,
  USER_ROLES,
  normalizeUserRole,
  isVerifiedOwner,
  isOwnerEmail
} from "./ownerDashboard.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo: (auth.currentUser?.providerData || []).map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })),
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

let isVideoPopupOpen = false;
let currentCatalogType = 'all'; // 'all' | 'web' | 'pc'
let currentView = 'detail';
let latestFirestoreGamesById = new Map();
let gameData = [];

// General helpers
function capitalizeFirstLetter(str) {
  if (typeof str !== 'string' || !str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeSiteUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeImageUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return 'img/GameZoneLogo.png';
  if (/^(img|icon|logo)\//i.test(trimmed)) return trimmed;
  return normalizeSiteUrl(trimmed) || 'img/GameZoneLogo.png';
}

function extractYouTubeId(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (parsed.hostname.includes('youtu.be')) {
      return parsed.pathname.replace(/^\//, '').slice(0, 11);
    }
    if (parsed.searchParams.has('v')) {
      return parsed.searchParams.get('v').slice(0, 11);
    }
    const shortsOrEmbed = parsed.pathname.match(/\/(?:shorts|embed)\/([a-zA-Z0-9_-]{11})/);
    if (shortsOrEmbed) return shortsOrEmbed[1];
  } catch {
    return '';
  }
  return '';
}

function isWebPlayableGame(game) {
  return Boolean(normalizeSiteUrl(game?.siteUrl) || game?.isGameZone);
}

// Page-up button
const pageUpBtn = document.getElementById("pageUpButton");
if (pageUpBtn) {
  pageUpBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

window.addEventListener('scroll', () => {
  const btn = document.getElementById('pageUpButton');
  if (!btn) return;
  if (window.scrollY > 300) {
    btn.classList.remove('hidden');
    btn.classList.add('visible');
  } else {
    btn.classList.remove('visible');
    btn.classList.add('hidden');
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('pageUpButton');
  if (btn) btn.classList.add('hidden');
});

// Logo Effect
const gamezoneLogo = document.querySelector('#gamezone-logo img');
const gamepadLogo = document.getElementById('gamepad-logo');
const logoLink = document.querySelector('.col-left a');
let isRotated = false;
const animationDuration = 200;

function rotateGamepad(rotate) {
  if (!gamepadLogo) return;
  const rotation = rotate ? '10deg' : '0deg';
  gamepadLogo.style.transition = `transform ${animationDuration / 1000}s ease`;
  gamepadLogo.style.transform = `rotate(${rotation})`;
}

if (gamezoneLogo && logoLink) {
  gamezoneLogo.addEventListener('mouseenter', () => {
    if (!isRotated) rotateGamepad(true);
  });
  gamezoneLogo.addEventListener('mouseleave', () => {
    if (!isRotated) rotateGamepad(false);
  });
  gamezoneLogo.addEventListener('click', () => {
    isRotated = !isRotated;
    rotateGamepad(isRotated);
    window.location.href = logoLink.getAttribute('href');
  });
  gamezoneLogo.addEventListener('touchstart', (event) => {
    event.preventDefault();
    isRotated = !isRotated;
    rotateGamepad(isRotated);
    setTimeout(() => {
      window.location.href = logoLink.getAttribute('href');
    }, animationDuration);
  });
}

// Search & Suggestions
const searchInput = document.getElementById('search-input');
const clearButton = document.getElementById('clear-button');
const suggestionsBox = document.getElementById('suggestions-box');
const suggestionsList = document.getElementById('suggestions-list');
const searchButton = document.getElementById('search-btn');

if (searchInput && suggestionsBox && suggestionsList) {
  searchInput.addEventListener('input', () => {
    if (clearButton) {
      clearButton.style.display = searchInput.value ? 'block' : 'none';
    }
    const q = searchInput.value.trim().toLowerCase();
    if (q) {
      const dynamicTitles = Array.from(new Set(gameData.map((g) => g.title).filter(Boolean)));
      const filteredSuggestions = dynamicTitles.filter((s) => s.toLowerCase().includes(q));
      suggestionsList.innerHTML = '';
      if (filteredSuggestions.length > 0) {
        filteredSuggestions.forEach((suggestion) => {
          const li = document.createElement('li');
          li.textContent = suggestion;
          li.addEventListener('click', () => {
            searchInput.value = suggestion;
            suggestionsBox.style.display = 'none';
            applyActiveFilters();
          });
          suggestionsList.appendChild(li);
        });
        suggestionsBox.style.display = 'block';
      } else {
        suggestionsBox.style.display = 'none';
      }
    } else {
      suggestionsBox.style.display = 'none';
      applyActiveFilters();
    }
  });

  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      suggestionsBox.style.display = 'none';
      showHomeCatalog({ preserveSearch: true });
    }
  });

  searchInput.addEventListener('focusout', function () {
    if (!this.value && clearButton) {
      clearButton.style.display = 'none';
    }
  });
}

if (clearButton && searchInput) {
  clearButton.addEventListener('click', () => {
    searchInput.value = '';
    searchInput.focus();
    clearButton.style.display = 'none';
    applyActiveFilters();
  });
}

if (searchButton) {
  searchButton.addEventListener('click', (event) => {
    event.preventDefault();
    if (suggestionsBox) suggestionsBox.style.display = 'none';
    showHomeCatalog({ preserveSearch: true });
    const target = document.getElementById('gameContainer');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

document.addEventListener('click', (event) => {
  if (suggestionsBox && !event.target.closest('.search-bar')) {
    suggestionsBox.style.display = 'none';
  }
  const userProfileWrap = document.getElementById('userProfileContainer');
  if (userProfileWrap && !event.target.closest('#userProfileContainer')) {
    userProfileWrap.classList.remove('open');
  }
});

// Improved Night Mode Slider with Persistence
const NIGHT_MODE_STORAGE_KEY = 'gamezone_night_mode';
const nightModeCheckbox = document.getElementById('nightModeCheckbox') || document.querySelector('.switch input');

function applyNightMode(enabled) {
  const isNight = Boolean(enabled);
  document.body.classList.toggle('night-mode', isNight);
  document.body.classList.toggle('dark-mode', isNight);
  if (nightModeCheckbox) {
    nightModeCheckbox.checked = isNight;
  }
}

try {
  // Default to day mode on fresh open/shared link unless user previously set night mode
  const storedNight = localStorage.getItem(NIGHT_MODE_STORAGE_KEY);
  applyNightMode(storedNight === 'true');
} catch {
  applyNightMode(false);
}

if (nightModeCheckbox) {
  nightModeCheckbox.addEventListener('change', function () {
    applyNightMode(this.checked);
    try {
      localStorage.setItem(NIGHT_MODE_STORAGE_KEY, String(this.checked));
    } catch {
      // Ignore storage errors
    }
  });
}

// Mobile Menu
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const navLinksAnchors = document.querySelectorAll('.nav-links a');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
  });

  navLinksAnchors.forEach((link) => {
    link.addEventListener('click', () => {
      if (navLinks.classList.contains('active')) {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
      }
    });
  });
}

// Navigation / View Visibility
function hideAllPlaces() {
  const places = [
    'all-games-place',
    'place-for-user-profile',
    'place-for-owner-dashboard',
    'place-for-add-game',
  ];
  places.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

function ShowUserProfile(data) {
  hideAllPlaces();
  const profilePlace = document.getElementById('place-for-user-profile');
  if (profilePlace) {
    profilePlace.innerHTML = data;
    profilePlace.style.display = 'block';
  }
}

// Firebase-backed Game Catalog (no hardcoded or localStorage games)
let isCatalogLoaded = false;

try {
  localStorage.removeItem('gamezone_custom_games');
} catch {
  // Ignore storage errors
}

function getAllCatalogForOwner() {
  const merged = [];
  latestFirestoreGamesById.forEach((fsItem, id) => {
    merged.push({
      ...fsItem,
      id,
      fromFirestore: true,
    });
  });
  return merged;
}

function rebuildCatalogFromSources(firestoreGamesById, options = {}) {
  if (firestoreGamesById instanceof Map) {
    latestFirestoreGamesById = firestoreGamesById;
  }
  if (options.loaded === true) {
    isCatalogLoaded = true;
  }
  const merged = getAllCatalogForOwner();
  gameData = merged.filter((g) => !g.hidden);
  applyActiveFilters();
}

// Initialize Owner Controller
const ownerCtrl = createOwnerController({
  auth,
  db,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  limit,
  getDocs,
  serverTimestamp,
  handleFirestoreError,
  OperationType,
  escapeHtml,
  normalizeSiteUrl,
  extractYouTubeId,
  openAuthLamp,
  hideAllPlaces,
  isShowingGameZoneGames: () => currentCatalogType === 'web',
  rebuildCatalogFromSources,
  getAllCatalogForOwner,
});

// Wire Inline Controls (visible automatically only when signed in as verified owner)
document.getElementById('inlineEditHeroBtn')?.addEventListener('click', () => {
  ownerCtrl.openInlineEditor('site');
});
document.getElementById('inlineEditCatalogBtn')?.addEventListener('click', () => {
  ownerCtrl.openInlineEditor('site');
});
document.getElementById('inlineAddGameBtn')?.addEventListener('click', () => {
  ownerCtrl.openInlineEditor('games', '__new__');
});

// User Profile & Auth State Sync
const userNameEl = document.querySelector('.user-name');
const userProfileContainer = document.getElementById('userProfileContainer');
const userProfileTrigger = document.getElementById('userProfileTrigger');
const userAvatarImg = document.getElementById('userAvatarImg');
const loginNavBtn = document.getElementById('loginNavBtn');
const inlineEditHeroBtn = document.getElementById('inlineEditHeroBtn');
const inlineEditCatalogBtn = document.getElementById('inlineEditCatalogBtn');
const inlineAddGameBtn = document.getElementById('inlineAddGameBtn');

if (userProfileTrigger && userProfileContainer) {
  userProfileTrigger.addEventListener('click', (event) => {
    event.stopPropagation();
    userProfileContainer.classList.toggle('open');
  });
}

if (userAvatarImg) {
  userAvatarImg.addEventListener('error', () => {
    userAvatarImg.src = 'icon/user.png';
    userAvatarImg.classList.add('is-default-icon');
  });
}

onAuthStateChanged(auth, async (user) => {
  let resolvedRole = USER_ROLES.USER;

  if (user) {
    const isBootstrapped = isOwnerEmail(user.email) && user.emailVerified === true;
    if (isBootstrapped) {
      resolvedRole = USER_ROLES.OWNER;
    }

    if (userProfileContainer) userProfileContainer.style.display = 'inline-flex';
    const hasPhoto = Boolean(user.photoURL);
    if (userAvatarImg) {
      userAvatarImg.src = hasPhoto ? user.photoURL : 'icon/user.png';
      userAvatarImg.classList.toggle('is-default-icon', !hasPhoto);
    }
    if (loginNavBtn) {
      loginNavBtn.style.display = hasPhoto ? 'none' : 'inline-block';
    }

    if (userNameEl && user.displayName) userNameEl.textContent = user.displayName;

    const userPath = `users/${user.uid}`;
    const userRef = doc(db, "users", user.uid);
    try {
      const docSnap = await getDoc(userRef);
      if (docSnap.exists()) {
        const data = docSnap.data() || {};
        if (data.username && userNameEl) {
          userNameEl.textContent = data.username;
        } else if (!user.displayName && userNameEl) {
          userNameEl.textContent = "User";
        }
        resolvedRole = isBootstrapped ? USER_ROLES.OWNER : normalizeUserRole(data.role);

        // Ensure role field exists in Firebase and rb610883@gmail.com is stored as 'owner'
        if (!data.role || (isBootstrapped && data.role !== USER_ROLES.OWNER)) {
          try {
            await updateDoc(userRef, {
              username: (data.username || user.displayName || 'Player').slice(0, 80),
              email: (data.email || user.email || '').slice(0, 254),
              role: resolvedRole,
              updatedAt: serverTimestamp(),
            });
          } catch (syncErr) {
            console.warn('Could not sync user role field:', syncErr?.message || syncErr);
          }
        }
      } else {
        if (!user.displayName && userNameEl) {
          userNameEl.textContent = "User";
        }
        if (isBootstrapped) {
          try {
            await setDoc(userRef, {
              uid: user.uid,
              username: capitalizeFirstLetter(user.displayName || 'Owner').slice(0, 80),
              email: (user.email || '').trim().slice(0, 254),
              role: USER_ROLES.OWNER,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (createErr) {
            console.warn('Could not initialize owner profile role:', createErr?.message || createErr);
          }
        }
      }
    } catch (error) {
      if (!user.displayName && userNameEl) userNameEl.textContent = "User";
      try {
        handleFirestoreError(error, OperationType.GET, userPath);
      } catch (wrappedErr) {
        console.error(wrappedErr);
      }
    }
  } else {
    if (userProfileContainer) {
      userProfileContainer.style.display = 'none';
      userProfileContainer.classList.remove('open');
    }
    if (userAvatarImg) {
      userAvatarImg.src = 'icon/user.png';
      userAvatarImg.classList.add('is-default-icon');
    }
    if (loginNavBtn) loginNavBtn.style.display = 'inline-block';
    if (userNameEl) userNameEl.textContent = "User";

    const ownerDashPlace = document.getElementById('place-for-owner-dashboard');
    if (ownerDashPlace && ownerDashPlace.style.display !== 'none') {
      hideAllPlaces();
      const allGamesPlace = document.getElementById('all-games-place');
      if (allGamesPlace) allGamesPlace.style.display = 'block';
    }
  }

  ownerCtrl.setCurrentUserRole(resolvedRole);
  const ownerActive = isVerifiedOwner(user, resolvedRole);

  if (inlineEditHeroBtn) inlineEditHeroBtn.style.display = ownerActive ? 'inline-block' : 'none';
  if (inlineEditCatalogBtn) inlineEditCatalogBtn.style.display = ownerActive ? 'inline-block' : 'none';
  if (inlineAddGameBtn) inlineAddGameBtn.style.display = ownerActive ? 'inline-block' : 'none';

  refreshAuthLamp();
  ownerCtrl.renderAdSlots();
  applyActiveFilters();
});

// Welcome Box Sparkle & Trail Animation
const centerText = document.querySelector('.center-text');
const sparkle = document.querySelector('.sparkle');
const trailPoints = [];
const cursor = document.querySelector('.cursor');
let isInside = false;

function handlePointerEnter() {
  if (!centerText || !sparkle || !cursor) return;
  centerText.classList.add('hovered');
  sparkle.style.opacity = '1';
  cursor.style.display = 'block';
  isInside = true;
}

function handlePointerLeave() {
  if (!centerText || !sparkle || !cursor) return;
  centerText.classList.remove('hovered');
  sparkle.style.opacity = '0';
  cursor.style.display = 'none';
  isInside = false;

  trailPoints.forEach((point) => point.remove());
  trailPoints.length = 0;
}

function handlePointerMove(e) {
  if (!centerText || !sparkle || !cursor) return;
  let clientX;
  let clientY;
  if (e.touches) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }

  const rect = centerText.getBoundingClientRect();
  if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
    handlePointerLeave();
    return;
  }

  if (!isInside) handlePointerEnter();

  sparkle.style.left = `${clientX}px`;
  sparkle.style.top = `${clientY}px`;
  cursor.style.left = `${clientX}px`;
  cursor.style.top = `${clientY}px`;

  const trailPoint = document.createElement('div');
  trailPoint.classList.add('trail');
  trailPoint.style.left = `${clientX}px`;
  trailPoint.style.top = `${clientY}px`;

  const trailSize = 5;
  trailPoint.style.width = `${trailSize}px`;
  trailPoint.style.height = `${trailSize}px`;
  document.body.appendChild(trailPoint);
  trailPoints.push(trailPoint);

  if (trailPoints.length > 20) {
    const removedPoint = trailPoints.shift();
    removedPoint.remove();
  }

  trailPoints.forEach((point, index) => {
    const size = trailSize * (1 + index / 5);
    point.style.width = `${Math.min(10, size)}px`;
    point.style.height = `${Math.min(10, size)}px`;
    point.style.opacity = String(1 - index / 20);
  });
}

if (centerText && sparkle) {
  centerText.addEventListener('mouseenter', handlePointerEnter);
  centerText.addEventListener('touchstart', handlePointerEnter);
  centerText.addEventListener('mouseleave', handlePointerLeave);
  centerText.addEventListener('touchend', handlePointerLeave);
  centerText.addEventListener('touchcancel', handlePointerLeave);
  centerText.addEventListener('mousemove', handlePointerMove);
  centerText.addEventListener('touchmove', handlePointerMove);
  sparkle.style.opacity = '0';
}

// Logout Button
document.getElementById('logoutOption')?.addEventListener('click', (event) => {
  event.preventDefault();
  signOut(auth)
    .then(() => {
      hideAllPlaces();
      const allGamesPlace = document.getElementById('all-games-place');
      if (allGamesPlace) allGamesPlace.style.display = 'block';
    })
    .catch((error) => {
      console.error("Logout error:", error);
    });
});

// User Profile View
document.getElementById('userProfile')?.addEventListener('click', (event) => {
  event.preventDefault();
  window.scrollBy({ top: 300, behavior: 'smooth' });
  fetch('account/userProfile.html')
    .then((response) => response.text())
    .then((data) => {
      ShowUserProfile(data);
      const activeUser = auth.currentUser;
      if (activeUser) {
        displayUserData(activeUser.uid);
      }
    });
});

async function displayUserData(userId) {
  function setUserStatus(isOnline) {
    const dot = document.getElementById('dot');
    const activeText = document.getElementById('active');
    if (dot) dot.style.backgroundColor = isOnline ? 'green' : 'red';
    if (activeText) activeText.textContent = isOnline ? 'online' : 'offline';
  }

  const userPath = `users/${userId}`;
  try {
    const docSnap = await getDoc(doc(db, "users", userId));
    if (docSnap.exists()) {
      const userData = docSnap.data();
      const safeGender = userData.gender || "N/A";
      const safeDob = userData.dob || "N/A";
      const safeAge = userData.dob ? `${CalculateAge(userData.dob)} yr` : "N/A";
      const safePaid = userData.paidAmount ?? 0;
      const safeTotalHour = userData.totalHour ?? 0;
      const safeLeftHour = userData.leftHour ?? 0;
      const safeUsedHour = userData.usedHour ?? 0;
      const safeStartDate = userData.startDate || "N/A";
      const safePlanDays = userData.planForDays ?? 0;

      document.getElementById("userName").textContent = userData.username || auth.currentUser?.displayName || "Username";
      const emailEl = document.getElementById("email");
      if (emailEl) emailEl.style.display = 'none';
      document.getElementById("gender").innerHTML = `<strong>Gender:</strong> ${escapeHtml(safeGender)}`;
      document.getElementById("dob").innerHTML = `<strong>DOB:</strong> ${escapeHtml(safeDob)}`;
      document.getElementById("age").innerHTML = `<strong>Age:</strong> ${escapeHtml(safeAge)}`;
      document.getElementById("payingAmount").innerHTML = `<strong>Paying Amount:</strong> ${escapeHtml(safePaid)}₹`;

      document.getElementById("totalHour").textContent = ` ${safeTotalHour} Hr`;
      document.getElementById("expiryDate").textContent = `${calculateExpiryDate(userData.startDate, safePlanDays)}`;
      document.getElementById("startDate").innerHTML = `<strong>Start Date:</strong> ${escapeHtml(safeStartDate)}`;
      document.getElementById("planForDays").innerHTML = `<strong>Plan For Days:</strong> ${escapeHtml(safePlanDays)}`;
      document.getElementById("remainingDays").innerHTML = `<strong>Remaining Days:</strong> ${escapeHtml(calculateRemainingDays(userData.startDate, safePlanDays))}`;

      document.getElementById("leftHour").textContent = `${safeLeftHour} Hr`;
      document.getElementById("usedHour").textContent = `${safeUsedHour} Hr`;
      document.getElementById("profilePlan").textContent = `Plan: ${userData.plan || "Standard"}`;
      setUserStatus(Boolean(userData.isActive));
    } else if (auth.currentUser) {
      document.getElementById("userName").textContent = auth.currentUser.displayName || "Player";
      const emailEl = document.getElementById("email");
      if (emailEl) emailEl.style.display = 'none';
      setUserStatus(true);
    }
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.GET, userPath);
    } catch (wrappedErr) {
      console.error(wrappedErr);
    }
  }
}

function CalculateAge(dateString) {
  if (!dateString || typeof dateString !== 'string') return 'N/A';
  const dateParts = dateString.split("/");
  if (dateParts.length < 3) return 'N/A';
  const day = parseInt(dateParts[0], 10);
  const month = parseInt(dateParts[1], 10) - 1;
  const year = parseInt(dateParts[2], 10);
  const birthDate = new Date(year, month, day);
  if (isNaN(birthDate.getTime())) return 'N/A';

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
}

function calculateExpiryDate(startDateStr, planForDays) {
  if (!startDateStr || typeof startDateStr !== 'string') return "N/A";
  const dateParts = startDateStr.split('/');
  if (dateParts.length < 3) return "N/A";
  const [day, month, year] = dateParts.map(Number);
  const startDate = new Date(year, month - 1, day);
  if (isNaN(startDate.getTime())) return "N/A";

  const expiryDate = new Date(startDate.getTime() + planForDays * 24 * 60 * 60 * 1000);
  const expiryDay = String(expiryDate.getDate()).padStart(2, '0');
  const expiryMonth = String(expiryDate.getMonth() + 1).padStart(2, '0');
  const expiryYear = expiryDate.getFullYear();
  return `${expiryDay}/${expiryMonth}/${expiryYear}`;
}

function calculateRemainingDays(startDate, planforDays) {
  if (!startDate || typeof startDate !== 'string') return 0;
  const dateParts = startDate.split('/');
  if (dateParts.length < 3) return 0;
  const [day, month, year] = dateParts.map(Number);
  const startDateObject = new Date(year, month - 1, day);
  if (isNaN(startDateObject.getTime())) return 0;

  const endDateObject = new Date(startDateObject);
  endDateObject.setDate(startDateObject.getDate() + planforDays);
  const timeDifference = endDateObject.getTime() - Date.now();
  return Math.ceil(timeDifference / (1000 * 60 * 60 * 24));
}

// Initialize Interactive Lamp Auth
initAuthLamp({
  auth,
  db,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  handleFirestoreError,
  OperationType,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  signOut,
  capitalizeFirstLetter,
  ownerEmail: OWNER_EMAIL,
  isOwnerEmail,
  isVerifiedOwner,
  onOpenOwnerDashboard: () => {
    ownerCtrl.openOwnerDashboard('site');
  },
  onOpenProfile: () => {
    document.getElementById('userProfile')?.click();
  },
});

if (loginNavBtn) {
  loginNavBtn.addEventListener('click', (event) => {
    event.preventDefault();
    document.querySelector('.nav-links')?.classList.remove('active');
    openAuthLamp('login');
  });
}

document.getElementById('userBtn')?.addEventListener('click', (event) => {
  event.preventDefault();
  document.getElementById('userProfileContainer')?.classList.remove('open');
  openAuthLamp('login');
});

if (window.location.hash === '#login') {
  openAuthLamp('login');
} else if (window.location.hash === '#signup') {
  openAuthLamp('signup');
} else if (window.location.hash === '#forgot') {
  openAuthLamp('forgot');
}

// Game Catalog Rendering & Filtering
const ageFilter = document.getElementById('age-filter');
const gameContainer = document.getElementById('gameContainer');
const videoPopup = document.getElementById('video-popup');
const closeButton = document.getElementById('close-button');
const toggleViewButton = document.getElementById('toggleView');
const catalogTypeTabs = document.getElementById('catalogTypeTabs');
let player;

function updateTypeTabsUI() {
  if (!catalogTypeTabs) return;
  catalogTypeTabs.querySelectorAll('.catalog-type-tab').forEach((btn) => {
    const type = btn.getAttribute('data-type') || 'all';
    const isActive = type === currentCatalogType;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
}

function updateSectionHeadingUI() {
  const availableEl = document.getElementById('available-text');
  const ageFilterTextEl = document.getElementById('age-filter-text');
  const cfg = ownerCtrl.getSiteConfig();
  if (availableEl) {
    if (currentCatalogType === 'web') {
      availableEl.textContent = cfg.gamezoneSectionTitle || 'GameZone Games';
    } else if (currentCatalogType === 'pc') {
      availableEl.textContent = 'PC Games';
    } else {
      availableEl.textContent = cfg.catalogTitle || 'Available Games';
    }
  }
  if (ageFilterTextEl) {
    ageFilterTextEl.textContent =
      currentCatalogType === 'web' ? 'Filter GameZone Games by Age:' : 'Filter by Age Rating:';
  }
}

function createNoGamesMessage() {
  if (!gameContainer) return;
  if (!isCatalogLoaded) {
    gameContainer.innerHTML = `
      <div style="text-align: center; padding: 36px 20px;">
        <p style="font-size: 16px; opacity: 0.85;">Loading games from Firebase...</p>
      </div>
    `;
    return;
  }
  const ownerActive = isVerifiedOwner(auth.currentUser);
  gameContainer.innerHTML = `
    <div style="text-align: center; padding: 36px 20px;">
      <p style="font-size: 17px; margin-bottom: ${ownerActive ? '14px' : '0'};">
        ${ownerActive ? 'No games in Firebase yet. Click "+ Add Game" to add your first game.' : 'No games available yet.'}
      </p>
      ${ownerActive ? '<button type="button" class="inline-owner-edit-btn" id="emptyStateAddGameBtn">+ Add Game</button>' : ''}
    </div>
  `;
  gameContainer.querySelector('#emptyStateAddGameBtn')?.addEventListener('click', () => {
    ownerCtrl.openInlineEditor('games', '__new__');
  });
}

function createGameCards(games) {
  if (!gameContainer) return;
  gameContainer.innerHTML = '';
  const ownerActive = isVerifiedOwner(auth.currentUser);

  games.forEach((game) => {
    const webPlayable = isWebPlayableGame(game);
    const safeSiteUrl = game.siteUrl ? normalizeSiteUrl(game.siteUrl) : '';
    const safeSiteAttr = safeSiteUrl ? escapeHtml(safeSiteUrl) : '';
    const safeTitle = escapeHtml(game.title);
    const safeDesc = escapeHtml(game.description);
    const safePc = escapeHtml(game.pc || (webPlayable ? 'Web Browser' : 'PC'));
    const safeThumb = escapeHtml(sanitizeImageUrl(game.thumbnail));

    const gameCard = document.createElement('div');
    gameCard.classList.add('game-card', `${currentView}-view`, webPlayable ? 'game-card--web' : 'game-card--pc');

    let hostLabel = 'Web Game';
    if (safeSiteUrl) {
      try {
        hostLabel = new URL(safeSiteUrl).hostname;
      } catch {
        hostLabel = 'Web Game';
      }
    }

    const previewMarkup = safeSiteAttr
      ? `
        <div class="live-web-preview" aria-hidden="true">
          <div class="live-web-preview-bar">
            <span>${escapeHtml(hostLabel)}</span>
            <span class="live-web-preview-status">Live Preview</span>
          </div>
        </div>
      `
      : '';

    const typeKicker = webPlayable
      ? 'GameZone · Playable on Web'
      : `PC Game · ${safePc}`;

    gameCard.innerHTML = `
      <div class="game-card-media">
        <img src="${safeThumb}" alt="${safeTitle}" onerror="this.onerror=null;this.src='img/GameZoneLogo.png';">
        ${previewMarkup}
      </div>
      <span class="game-title-overlay">${safeTitle}</span>
      <div class="game-card-content">
        <span class="game-type-kicker">${typeKicker}</span>
        <h3>${safeTitle}</h3>
        <p>${safeDesc}</p>
        <p>${safePc}</p>
        <div class="game-card-actions">
          ${safeSiteAttr ? `<a href="${safeSiteAttr}" target="_blank" rel="noopener noreferrer" class="play-site-btn">Play Game ↗</a>` : ''}
          ${ownerActive ? `<button type="button" class="owner-edit-card-btn">Edit</button>` : ''}
        </div>
      </div>
    `;

    const mediaWrap = gameCard.querySelector('.game-card-media');
    mediaWrap?.addEventListener('click', () => {
      if (safeSiteUrl) {
        openSitePopup(game.title, safeSiteUrl);
      } else if (game.videoId) {
        openPopup(game.videoId);
      }
    });

    // Live interactive-preview iframe on hover for web-playable games
    if (safeSiteUrl) {
      const previewContainer = gameCard.querySelector('.live-web-preview');
      let hoverTimer = null;

      gameCard.addEventListener('mouseenter', () => {
        if (!previewContainer) return;
        hoverTimer = setTimeout(() => {
          if (!previewContainer.querySelector('iframe')) {
            const iframe = document.createElement('iframe');
            iframe.className = 'live-web-preview-frame';
            iframe.src = safeSiteUrl;
            iframe.title = `${game.title} Live Preview`;
            iframe.loading = 'lazy';
            iframe.tabIndex = -1;
            iframe.setAttribute('allow', 'autoplay; fullscreen');
            previewContainer.appendChild(iframe);
          }
          gameCard.classList.add('is-preview-active');
        }, 160);
      });

      gameCard.addEventListener('mouseleave', () => {
        if (hoverTimer) {
          clearTimeout(hoverTimer);
          hoverTimer = null;
        }
        gameCard.classList.remove('is-preview-active');
        if (previewContainer) {
          const existingFrame = previewContainer.querySelector('iframe');
          if (existingFrame) existingFrame.remove();
        }
      });
    }

    gameCard.querySelector('.owner-edit-card-btn')?.addEventListener('click', (event) => {
      event.stopPropagation();
      ownerCtrl.openOwnerDashboard('games', game.id);
    });

    gameCard.addEventListener('touchstart', () => {
      if (currentView === 'grid') {
        gameCard.classList.add('hover-effect');
      }
    });
    gameCard.addEventListener('touchend', () => {
      gameCard.classList.remove('hover-effect');
    });
    gameCard.addEventListener('touchcancel', () => {
      gameCard.classList.remove('hover-effect');
    });

    gameContainer.appendChild(gameCard);
  });
}

function applyActiveFilters() {
  updateTypeTabsUI();
  updateSectionHeadingUI();

  let list = [...gameData];

  if (currentCatalogType === 'web') {
    list = list.filter((g) => isWebPlayableGame(g));
  } else if (currentCatalogType === 'pc') {
    list = list.filter((g) => !isWebPlayableGame(g));
  }

  const selectedAge = ageFilter ? ageFilter.value : 'all';
  if (selectedAge !== 'all') {
    const selectedAgeNum = parseInt(selectedAge, 10);
    if (selectedAgeNum === 18) {
      list = list.filter((g) => parseInt(g.ageRating, 10) >= selectedAgeNum);
    } else {
      list = list.filter((g) => parseInt(g.ageRating, 10) <= selectedAgeNum);
    }
  }

  const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
  if (q) {
    list = list.filter(
      (g) =>
        (g.title || '').toLowerCase().includes(q) ||
        (g.pc || '').toLowerCase().includes(q) ||
        (g.genre || '').toLowerCase().includes(q) ||
        (Array.isArray(g.keywords) && g.keywords.some((k) => String(k).toLowerCase().includes(q)))
    );
  }

  if (list.length === 0) {
    createNoGamesMessage();
  } else {
    createGameCards(list);
  }
}

function showHomeCatalog(options = {}) {
  const { preserveSearch = false } = options;
  if (!preserveSearch && searchInput) {
    searchInput.value = '';
    if (clearButton) clearButton.style.display = 'none';
  }
  currentCatalogType = 'all';
  hideAllPlaces();
  const allGamesPlace = document.getElementById('all-games-place');
  if (allGamesPlace) allGamesPlace.style.display = 'block';
  applyActiveFilters();
}

function showGameZoneGames() {
  currentCatalogType = 'web';
  hideAllPlaces();
  const allGamesPlace = document.getElementById('all-games-place');
  if (allGamesPlace) allGamesPlace.style.display = 'block';
  applyActiveFilters();
}

document.getElementById('home')?.addEventListener('click', (event) => {
  event.preventDefault();
  showHomeCatalog();
});

document.getElementById('gamezone-games')?.addEventListener('click', (event) => {
  event.preventDefault();
  showGameZoneGames();
});

if (catalogTypeTabs) {
  catalogTypeTabs.querySelectorAll('.catalog-type-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentCatalogType = btn.getAttribute('data-type') || 'all';
      applyActiveFilters();
    });
  });
}

if (ageFilter) {
  ageFilter.addEventListener('change', () => {
    applyActiveFilters();
  });
}

function toggleView() {
  const detailIcon = document.getElementById('detailIcon');
  const gridIcon = document.getElementById('gridIcon');

  if (currentView === 'grid') {
    currentView = 'detail';
    if (detailIcon) detailIcon.style.display = 'inline';
    if (gridIcon) gridIcon.style.display = 'none';
  } else {
    currentView = 'grid';
    if (detailIcon) detailIcon.style.display = 'none';
    if (gridIcon) gridIcon.style.display = 'inline';
  }

  document.querySelectorAll('.game-card').forEach((card) => {
    card.classList.remove('detail-view', 'grid-view');
    card.classList.add(`${currentView}-view`);
  });
}

if (toggleViewButton) {
  toggleViewButton.addEventListener('click', toggleView);
}

// YouTube Trailer & Playable Web Popup
const tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

function onPlayerReady(event) {
  event.target.setVolume(50);
}

function onPlayerStateChange(event) {
  if (!window.YT) return;
  if (event.data === window.YT.PlayerState.PLAYING && isMobile()) {
    const iframe = player.getIframe();
    const requestFullScreen = iframe.requestFullscreen || iframe.mozRequestFullScreen || iframe.webkitRequestFullscreen;
    if (requestFullScreen) requestFullScreen.call(iframe);
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      screen.orientation.lock("landscape").catch(() => {});
    }
  } else if (
    event.data === window.YT.PlayerState.ENDED ||
    event.data === window.YT.PlayerState.PAUSED ||
    event.data === window.YT.PlayerState.CUED
  ) {
    if (isMobile() && screen.orientation && typeof screen.orientation.unlock === 'function') {
      screen.orientation.unlock();
    }
  }
}

function onWindowResize() {
  if (player && typeof player.setSize === 'function') {
    const mobileAspect = 0.6;
    const width = isMobile() ? window.innerWidth * mobileAspect : Math.min(854, window.innerWidth * 0.9);
    const height = isMobile() ? window.innerWidth * mobileAspect : Math.round(width * (480 / 854));
    player.setSize(width, height);
  }
}

window.onYouTubeIframeAPIReady = function () {
  const mobileAspect = 0.6;
  player = new window.YT.Player('player', {
    height: isMobile() ? window.innerWidth * mobileAspect : 480,
    width: isMobile() ? window.innerWidth * mobileAspect : 854,
    videoId: '',
    playerVars: {
      playsinline: 1,
      autoplay: 0,
      controls: 1,
      rel: 0,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
    },
  });
  window.addEventListener('resize', onWindowResize);
};

document.addEventListener('visibilitychange', () => {
  if (
    document.hidden &&
    isMobile() &&
    window.YT &&
    player &&
    typeof player.getPlayerState === 'function' &&
    player.getPlayerState() === window.YT.PlayerState.PLAYING
  ) {
    player.pauseVideo();
  }
});

window.addEventListener('blur', () => {
  if (
    isMobile() &&
    window.YT &&
    player &&
    typeof player.getPlayerState === 'function' &&
    player.getPlayerState() === window.YT.PlayerState.PLAYING
  ) {
    player.pauseVideo();
  }
});

function getOrCreateSiteWrapper() {
  let siteWrapper = document.getElementById('site-player-wrap');
  if (!siteWrapper) {
    const popupContent = document.getElementById('video-popup-content');
    siteWrapper = document.createElement('div');
    siteWrapper.id = 'site-player-wrap';
    siteWrapper.style.display = 'none';
    popupContent.appendChild(siteWrapper);
  }
  return siteWrapper;
}

function openPopup(videoId) {
  isVideoPopupOpen = true;
  const playerEl = document.getElementById('player');
  const siteWrapper = document.getElementById('site-player-wrap');
  if (siteWrapper) {
    siteWrapper.style.display = 'none';
    siteWrapper.innerHTML = '';
  }
  if (playerEl) playerEl.style.display = 'block';
  if (player && typeof player.loadVideoById === 'function') {
    player.loadVideoById(videoId);
  }
  if (videoPopup) videoPopup.style.display = 'flex';
}

function openSitePopup(title, rawSiteUrl) {
  const safeSiteUrl = normalizeSiteUrl(rawSiteUrl);
  if (!safeSiteUrl) return;

  isVideoPopupOpen = true;
  const playerEl = document.getElementById('player');
  if (player && typeof player.stopVideo === 'function') {
    player.stopVideo();
  }
  if (playerEl) playerEl.style.display = 'none';

  const siteWrapper = getOrCreateSiteWrapper();
  siteWrapper.innerHTML = `
    <div class="site-popup-header">
      <span class="site-popup-title">${escapeHtml(title)}</span>
      <a href="${escapeHtml(safeSiteUrl)}" target="_blank" rel="noopener noreferrer" class="site-popup-open-link">Open ${escapeHtml(new URL(safeSiteUrl).hostname)} ↗</a>
    </div>
    <iframe class="site-popup-frame" src="${escapeHtml(safeSiteUrl)}" title="${escapeHtml(title)}" allow="fullscreen; autoplay" allowfullscreen></iframe>
  `;
  siteWrapper.style.display = 'block';
  if (videoPopup) videoPopup.style.display = 'flex';
}

function closeTrailerPopup() {
  isVideoPopupOpen = false;
  if (videoPopup) videoPopup.style.display = 'none';
  if (player && typeof player.stopVideo === 'function') {
    player.stopVideo();
  }
  const siteWrapper = document.getElementById('site-player-wrap');
  if (siteWrapper) {
    siteWrapper.style.display = 'none';
    siteWrapper.innerHTML = '';
  }
  const playerEl = document.getElementById('player');
  if (playerEl) playerEl.style.display = 'block';
}

closeButton?.addEventListener('click', closeTrailerPopup);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isVideoPopupOpen) {
    closeTrailerPopup();
  }
});

// Boot Initial Render & Load Public Firestore Config / Ads / Games
rebuildCatalogFromSources(latestFirestoreGamesById);
ownerCtrl.renderAdSlots();
ownerCtrl.loadPublicFirestoreData();