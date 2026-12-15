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
  isVerifiedOwner,
  isOwnerEmail,
  slugifyGameId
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

const allSuggestions = [
  "PlayBladeFight",
  "Valorant",
  "GTA5 Enhanced",
  "Sekiro",
  "Session Skate Sim",
  "Marvel's Spider-Man 2",
  "God of War Ragnarök",
  "RDR 2",
  "The Last of Us Part-1",
  "Assassin's Creed Unity",
  "Watch Dog 2",
  "Need for Speed Payback",
  "Forza horizon 5",
  "Free Fire Max",
  "Goat Simulator 3",
  "Kamla horror",
  "Resident Evil Village",
  "Euro Truck Simulator2",
  "Just Cause 4",
  "World War Z: Aftermath",
  "Speed Storm Disney",
  "Fall Guys",
  "Ghost of Tsushima",
  "Call of Duty®: Warzone™"
];

if (searchInput && suggestionsBox && suggestionsList) {
  searchInput.addEventListener('input', () => {
    if (clearButton) {
      clearButton.style.display = searchInput.value ? 'block' : 'none';
    }
    const q = searchInput.value.trim().toLowerCase();
    if (q) {
      const dynamicTitles = Array.from(new Set([...gameData.map((g) => g.title), ...allSuggestions]));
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
  applyNightMode(localStorage.getItem(NIGHT_MODE_STORAGE_KEY) === 'true');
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

// Default Game Catalog
const defaultGameData = [
  {
    id: "playbladefight",
    title: "PlayBladeFight",
    description: "BLADE Fight: Endless Survival — Top-down fantasy multiplayer arena with orbiting blades, boss battles, AI bots, and live multiplayer at playbladefight.web.app.",
    pc: "Web Browser · playbladefight.web.app",
    siteUrl: "https://playbladefight.web.app",
    thumbnail: "img/playbladefight_cover.jpg",
    keywords: ["playbladefight", "blade fight", "bladefight", "endless survival", "playbladefight.web.app"],
    genre: "Action, Multiplayer, Endless Survival",
    ageRating: "12",
    isGameZone: true,
    trending: true
  },
  {
    id: "valorant",
    title: "Valorant",
    description: "VALORANT is a 5v5 tactical shooter. Character-based combat, a global stage. Use varied abilities, precise gunplay, and adaptive teamwork to outwit foes and fully dominate the competition.",
    pc: "pc1 | pc2 | pc3",
    thumbnail: "https://i.pinimg.com/736x/5a/59/cb/5a59cbcd013100462fd70a73b67ce9cf.jpg",
    videoId: "e_E9W2vsRbQ",
    genre: "Tactical Shooter",
    ageRating: "13",
    isGameZone: false,
    trending: true
  },
  {
    id: "gta5-enhanced",
    title: "GTA5 Enhanced",
    description: "Grand Theft Auto V (GTA V) is an open-world action-adventure game set in the fictional state of San Andreas, focusing on the sprawling city of Los Santos.",
    pc: "pc1 | pc2 | pc3",
    thumbnail: "https://m.media-amazon.com/images/M/MV5BOGI2Yjk1ZTEtZTA2Yy00ZjQ3LTk4MTgtYTgyMGQ1Zjk3YjgzXkEyXkFqcGc@.jpg",
    videoId: "hvoD7ehZPcM",
    genre: "Open world",
    ageRating: "12",
    isGameZone: false,
    trending: true
  },
  {
    id: "sekiro",
    title: "Sekiro",
    description: "Shadows Die Twice you are the 'one-armed wolf', a disgraced and disfigured warrior rescued from the brink of death. Bound to protect a young lord who is the descendant of an ancient bloodline, you become the target of many vicious enemies, including the dangerous Ashina clan.",
    pc: "pc2",
    thumbnail: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/814380/capsule_616x353.jpg",
    videoId: "rXMX4YJ7Lks",
    genre: "Sword fighting, Fighting, Survival",
    ageRating: "18",
    isGameZone: false,
    trending: true
  },
  {
    id: "session-skate-sim",
    title: "Session Skate Sim",
    description: "Session: Skate Sim is a sports video game developed by independent developer Crea-ture Studios for Microsoft Windows, Nintendo Switch, PlayStation, and Xbox.",
    pc: "pc2",
    thumbnail: "https://imgs.search.brave.com/wCKOF4NN-VmiNdt-oNGRwLHt0tOgQOd8Jant5DE7Ht8/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMtcHJkLmlnbmlt/Z3MuY29tLzIwMjIv/MDcvMTIvc2Vzc2lv/bi1za2F0ZS1zaW0t/YnV0dG9uLWZpbi0x/NjU3NjY5NTEwNzIx/LmpwZz9jcm9wPTE6/MSxzbWFydCZmb3Jt/YXQ9anBnJmF1dG89/d2VicCZxdWFsaXR5/PTgw",
    videoId: "kTo59FyCHhs",
    genre: "Adventure, Third Person, Simulation, Competitive",
    ageRating: "12",
    isGameZone: false,
    trending: false
  },
  {
    id: "marvels-spider-man-2",
    title: "Marvel's Spider-Man 2",
    description: "Spider-Sense tingling… Mask-up for more thrilling web-slinging heroics as Marvel's Spider-Man 2 swings onto PC. Developed by Insomniac Games in collaboration with Marvel, and optimized for PC by Nixxes Software.",
    pc: "pc2",
    thumbnail: "https://imgs.search.brave.com/7dQ-MuvyfzS2Sgyxx8VKPqqoNjfHGEFrgMkpq_bWdZY/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLnBp/bmltZy5jb20vb3Jp/Z2luYWxzLzNjLzFi/LzdjLzNjMWI3Yzll/NTk2ZjhhMjc4YTQz/NjRjNDE3YTRkMWU1/LmpwZw",
    videoId: "nq1M_Wc4FIc",
    genre: "Adventure, Third Person, Fighting, Competitive",
    ageRating: "18",
    isGameZone: false,
    trending: true
  },
  {
    id: "god-of-war-ragnarok",
    title: "God of War Ragnarök",
    description: "Death is never the end. Kratos will have access to his weapons, skills, shields and abilities, but each new attempt will reset his Stats, Runic Attacks and Perks.",
    pc: "pc1 | pc2 | pc3",
    thumbnail: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2322010/capsule_616x353.jpg",
    videoId: "dIQGI36BxDE",
    genre: "Action, Adventure",
    ageRating: "18",
    isGameZone: false,
    trending: true
  },
  {
    id: "rdr-2",
    title: "RDR 2",
    description: "Winner of over 175 Game of the Year Awards and recipient of over 250 perfect scores, Red Dead Redemption 2 is the epic tale of outlaw Arthur Morgan and the infamous Van der Linde gang, on the run across America at the dawn of the modern age.",
    pc: "pc1 | pc2",
    thumbnail: "https://i.pinimg.com/originals/c5/2a/78/c52a787b7790ca66c4ae9710d3d30e31.jpg",
    videoId: "gmA6MrX81z4",
    genre: "Adventure, Action",
    ageRating: "16",
    isGameZone: false,
    trending: false
  },
  {
    id: "the-last-of-us-part-1",
    title: "The Last of Us Part-1",
    description: "Experience the emotional storytelling and unforgettable characters in The Last of Us, winner of over 200 Game of the Year awards. Joel is hired to smuggle 14-year-old Ellie out of a military quarantine zone.",
    pc: "pc3",
    thumbnail: "https://imgs.search.brave.com/GhCPSKxVw154IYWRGDkbWkksZLr2sWzyeulKcWa2s9o/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMtcHJkLmlnbmlt/Z3MuY29tLzIwMjIv/MDYvMDkvdGhlLWxh/c3Qtb2YtdXMtcGFy/dC0xLWJ1dHRvbi0x/NjU0NzkxODU1ODcw/LmpwZz9jcm9wPTE6/MSxzbWFydCZmb3Jt/YXQ9anBnJmF1dG89/d2VicCZxdWFsaXR5/PTgw",
    videoId: "R2Ebc_OFeug",
    genre: "Adventure, Action",
    ageRating: "17",
    isGameZone: false,
    trending: false
  },
  {
    id: "assassins-creed-unity",
    title: "Assassin's Creed Unity",
    description: "Paris, 1789 – The French Revolution turns a once-magnificent city into a place of terror and chaos. Its cobblestone streets run red with the blood of commoners who dared to rise up against the oppressive aristocracy.",
    pc: "pc2",
    thumbnail: "https://imgs.search.brave.com/nGzhUQybl5xAauMO_ZsyA0BHzR3NIxj3PVW07IpyBQI/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9nYW1l/bHVzdGVyLmNvbS93/cC1jb250ZW50L3Vw/bG9hZHMvMjAyNC8w/My9JTUdfMjcxMC5q/cGVn",
    videoId: "xzCEdSKMkdU",
    genre: "Strategy, Fighting",
    ageRating: "18",
    isGameZone: false,
    trending: false
  },
  {
    id: "watch-dog-2",
    title: "Watch Dog 2",
    description: "Watch Dogs 2 is an action-adventure game with stealth elements played from a third-person perspective as Marcus Holloway, a young hacker. Explore a massive and dynamic open-world offering an incredible variety of gameplay possibilities.",
    pc: "pc3",
    thumbnail: "https://imgs.search.brave.com/iAqq3ybkgBLvw0IfEKQHcxuSGlDyC1YmO3pZIKpoq0w/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tLm1l/ZGlhLWFtYXpvbi5j/b20vaW1hZ2VzL00v/TVY1Qk16UmpZalEx/WkRJdE5qazRZeTAw/WVRaaUxXRXhOemN0/Tm1ReE9ERTROakky/WmpWaVhrRXlYa0Zx/Y0djQC5qcGc",
    videoId: "hh9x4NqW0Dw",
    genre: "Open world, Strategy, Hacking",
    ageRating: "16",
    isGameZone: false,
    trending: false
  },
  {
    id: "need-for-speed-payback",
    title: "Need for Speed Payback",
    description: "Need for Speed Payback is a racing video game set in the fictional open world of Fortune Valley.",
    pc: "pc1",
    thumbnail: "https://imgs.search.brave.com/MJaW3ZOhLbKK8vj0qhT4uHHTnxwG4dCzzmFnM8qO6Z0/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXZlLmNv/bS93cC93cDIyNjc3/NDguanBn",
    videoId: "kc-OcOduEx0",
    genre: "Racing, Wheel",
    ageRating: "8",
    isGameZone: false,
    trending: true
  },
  {
    id: "forza-horizon-5",
    title: "Forza horizon 5",
    description: "Explore the vibrant open-world landscapes of Mexico with limitless driving action in hundreds of the world's greatest cars.",
    pc: "pc1",
    thumbnail: "https://imgs.search.brave.com/TRYctPO9UU_RUy687jiLQWyKBbv4r8TsW1UK3YHadeY/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMtcHJkLmlnbmlt/Z3MuY29tLzIwMjEv/MDgvMjQvZm9yemEt/aG9yaXpvbi01LWJ1/dHRvbi1maW4tMTYy/OTgzMDA2ODM3OS5q/cGc_Y3JvcD0xOjEs/c21hcnQmZm9ybWF0/PWpwZyZhdXRvPXdl/YnAmcXVhbGl0eT04/MA",
    videoId: "Rv7xLt5yNsM",
    genre: "Racing, Wheel",
    ageRating: "8",
    isGameZone: false,
    trending: true
  },
  {
    id: "free-fire-max",
    title: "Free Fire Max",
    description: "Battle Royale action with fast-paced survival matches and custom squad combat.",
    pc: "pc2",
    thumbnail: "https://imgs.search.brave.com/LFyxzLqwCjIhulFFIajJaQJyyEaEVsHw5kGjbkvwV_k/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXZlLmNv/bS93cC93cDEyMTI1/MzE5LmpwZw",
    videoId: "g4WHiMVq1-8",
    genre: "Shooter, Competitive, Multiplayer",
    ageRating: "12",
    isGameZone: false,
    trending: true
  },
  {
    id: "goat-simulator-3",
    title: "Goat Simulator 3",
    description: "Goat Simulator 3 is a third-person sandbox adventure game where you become the literal GOAT across the island of San Angora.",
    pc: "pc2",
    thumbnail: "https://imgs.search.brave.com/YEF9YS-qvu-VQTfyngTftC2_zcSRGWa-WmF-ZIu6LOA/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMubmludGVuZG8u/Y29tL2ltYWdlL3Vw/bG9hZC9mX2F1dG8v/cV9hdXRvL2Rwcl8x/LjUvc3RvcmUvc29m/dHdhcmUvc3dpdGNo/LzcwMDEwMDAwMDY2/MzYyL2UzOWU2MGYy/YzBhYTdlZmJjYWEw/MDMyMWNiNTY4M2U0/Y2M4NGEzOTIxNzJk/MGJlYWU4ZTc1ODQ2/ODgzMTlhNDc",
    videoId: "2wkTsOoxqQc",
    genre: "Funny, Open-world, Simulation",
    ageRating: "12",
    isGameZone: false,
    trending: true
  },
  {
    id: "kamla-horror",
    title: "Kamla horror",
    description: "Step into the eerie world of Kamla's Exorcism, a chilling survival horror game set in 1980s India. Solve ancient puzzles and perform the exorcism ritual in time.",
    pc: "pc2",
    thumbnail: "https://imgs.search.brave.com/T2huJ-_iKXr2ftn-s3rskyRekqXuExuufKOxAkCLy8g/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWcu/eW91dHViZS5jb20v/dmkvVlNqZ1BBUkxD/dDAvMC5qcGc",
    videoId: "vhYQDGWdxyA",
    genre: "Survival Horror, Horror",
    ageRating: "12",
    isGameZone: false,
    trending: false
  },
  {
    id: "resident-evil-village",
    title: "Resident Evil Village",
    description: "Resident Evil Village is a survival horror game and the eighth main installment in the Resident Evil series.",
    pc: "pc1 | pc2 | pc3",
    thumbnail: "https://imgs.search.brave.com/kjsJe03X_SXWBYuwNITaVIkPMbuZ6CG83fV8hVqwsJE/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXQuY29t/L3cvZnVsbC84LzUv/Ny8xNDM0MTgtMTky/MHgxMDgwLWRlc2t0/b3AtZnVsbC1oZC1y/ZXNpZGVudC1ldmls/LXZpbGxhZ2UtYmFj/a2dyb3VuZC1waG90/by5qcGc",
    videoId: "arEdruKxrQ8",
    genre: "Survival Horror, Horror, Story",
    ageRating: "18",
    isGameZone: false,
    trending: true
  },
  {
    id: "euro-truck-simulator2",
    title: "Euro Truck Simulator2",
    description: "Euro Truck Simulator 2 is a truck simulator game developed and published by SCS Software.",
    pc: "pc0",
    thumbnail: "https://imgs.search.brave.com/GVG2NHtUzE0Sx3POm6Zdlthh_AJkteunEfy9Hb-PByw/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly91cGxv/YWQud2lraW1lZGlh/Lm9yZy93aWtpcGVk/aWEvZW4vdGh1bWIv/MC8wZS9FdXJvX1Ry/dWNrX1NpbXVsYXRv/cl8yX2NvdmVyLmpw/Zy81MTJweC1FdXJv/X1RydWNrX1NpbXVs/YXRvcl8yX2NvdmVy/LmpwZw",
    videoId: "5uvwfskYwl0",
    genre: "Racing Wheel, Simulation",
    ageRating: "18",
    isGameZone: false,
    trending: false
  },
  {
    id: "just-cause-4",
    title: "Just Cause 4",
    description: "Just Cause 4 is an action-adventure game developed by Avalanche Studios and published by Square Enix.",
    pc: "pc0",
    thumbnail: "https://imgs.search.brave.com/374iDve6vAYmYEfKLmaprcU4E-IXpM0LE-nP5xXO7xs/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9hc3Nl/dHMxLmlnbmltZ3Mu/Y29tLzIwMTgvMDYv/MTEvanVzdC1jYXVz/ZS00LS0tYnV0dG9u/LTAtMTUyODY5MzE4/ODQzOS5qcGc_Y3Jv/cD0xOjEsc21hcnQm/Zm9ybWF0PWpwZyZh/dXRvPXdlYnAmcXVh/bGl0eT04MA",
    videoId: "Lfek7Kcq16g",
    genre: "Fight, Open world, Survival",
    ageRating: "16",
    isGameZone: false,
    trending: false
  },
  {
    id: "world-war-z-aftermath",
    title: "World War Z: Aftermath",
    description: "Zombie survival. Battle massive hordes in new, global locations. Intense story episodes, upgraded gameplay, and visceral action.",
    pc: "pc1 | pc2 | pc3",
    thumbnail: "https://i.pinimg.com/736x/39/7d/c4/397dc4777e4190bd6b2459e414565614.jpg",
    videoId: "EYQk3eDa-V8",
    genre: "Survival",
    ageRating: "18",
    isGameZone: false,
    trending: false
  },
  {
    id: "speed-storm-disney",
    title: "Speed Storm Disney",
    description: "An incredible lineup of Disney and Pixar Racers suited up and revved up for racing combat.",
    pc: "pc2 | pc3",
    thumbnail: "https://imgs.search.brave.com/M6PFPNeiTdaiv2tf8l9vTo1xecm9vAzGtG4Vfy2De4Q/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZS5hcGkucGxheXN0/YXRpb24uY29tL3Z1/bGNhbi9hcC9ybmQv/MjAyMzA5LzIyMTQv/NWY1NzZhZTI3M2M0/MzU2ODVjNGNkNzdk/MTk1YWQzMGQxOTY5/MDE5YjE2YzhlMzUy/LmpwZw",
    videoId: "bXOd3Pue-NA",
    genre: "Multiplayer, Competitive",
    ageRating: "12",
    isGameZone: false,
    trending: false
  },
  {
    id: "fall-guys",
    title: "Fall Guys",
    description: "Fall Guys: Stumble through wacky obstacle courses, compete with friends, or create your own wild levels. Multiplayer mayhem!",
    pc: "pc0",
    thumbnail: "https://i.pinimg.com/736x/63/6b/6f/636b6fb101da5efa2e69fa197114c47c.jpg",
    videoId: "Wj3dUvGLjNQ",
    genre: "Multiplayer, Competitive",
    ageRating: "12",
    isGameZone: false,
    trending: false
  },
  {
    id: "ghost-of-tsushima",
    title: "Ghost of Tsushima",
    description: "Ghost of Tsushima is an action-adventure game developed by Sucker Punch Productions. Play as Jin Sakai, a samurai on a quest to protect Tsushima.",
    pc: "pc0",
    keywords: ["tsushima", "tshushima", "tushima", "ghost of"],
    thumbnail: "https://imgs.search.brave.com/qi2rZlquCyIumgEiijYTy2eNODzsFl6eHaizeGrQpeQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YXByb3h5LnR2dHJv/cGVzLm9yZy93aWR0/aC8xMjAwL2h0dHBz/Oi8vc3RhdGljLnR2/dHJvcGVzLm9yZy9w/bXdpa2kvcHViL2lt/YWdlcy9naG9zdG9m/dHN1c2hpbWEucG5n",
    videoId: "RcWk08PBe7k",
    genre: "Fighting, Sword, Competitive",
    ageRating: "16",
    isGameZone: false,
    trending: false
  },
  {
    id: "call-of-duty-warzone",
    title: "Call of Duty®: Warzone™",
    description: "Welcome to Call of Duty: Warzone, the massive combat arena. Experience thrilling modes and new gameplay with different maps and tournaments.",
    pc: "pc0",
    thumbnail: "https://i.pinimg.com/736x/ec/63/30/ec63301f24e5456516c9cd2754b53166.jpg",
    videoId: "0E44DClsX5Q",
    genre: "FPS, Multiplayer, Competitive, Battle Royale",
    ageRating: "18",
    isGameZone: false,
    trending: false
  }
];

const CUSTOM_GAMES_STORAGE_KEY = 'gamezone_custom_games';

function loadCustomGames() {
  try {
    const raw = localStorage.getItem(CUSTOM_GAMES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.map((g) => ({ ...g, id: g.id || slugifyGameId(g.title) }))
      : [];
  } catch {
    return [];
  }
}

function saveCustomGames(games) {
  try {
    localStorage.setItem(CUSTOM_GAMES_STORAGE_KEY, JSON.stringify(games));
  } catch {
    // Ignore storage errors
  }
}

function getAllCatalogForOwner() {
  const mergedMap = new Map();

  defaultGameData.forEach((item) => {
    const id = item.id || slugifyGameId(item.title);
    mergedMap.set(id, { ...item, id });
  });

  loadCustomGames().forEach((item) => {
    const id = item.id || slugifyGameId(item.title);
    mergedMap.set(id, { ...item, id, isCustom: true });
  });

  latestFirestoreGamesById.forEach((fsItem, id) => {
    const prev = mergedMap.get(id) || {};
    mergedMap.set(id, {
      ...prev,
      ...fsItem,
      id,
      fromFirestore: true,
    });
  });

  return Array.from(mergedMap.values());
}

function rebuildCatalogFromSources(firestoreGamesById) {
  if (firestoreGamesById instanceof Map) {
    latestFirestoreGamesById = firestoreGamesById;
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

// Wire Owner Studio Quick Bar & Inline Buttons
document.getElementById('ownerOpenDashboardBtn')?.addEventListener('click', () => {
  ownerCtrl.openOwnerDashboard('site');
});
document.getElementById('ownerDashboardOption')?.addEventListener('click', (event) => {
  event.preventDefault();
  document.getElementById('userProfileContainer')?.classList.remove('open');
  ownerCtrl.openOwnerDashboard('site');
});
document.getElementById('ownerEditHeroBtn')?.addEventListener('click', () => {
  ownerCtrl.openOwnerDashboard('site');
});
document.getElementById('inlineEditHeroBtn')?.addEventListener('click', () => {
  ownerCtrl.openOwnerDashboard('site');
});
document.getElementById('inlineEditCatalogBtn')?.addEventListener('click', () => {
  ownerCtrl.openOwnerDashboard('site');
});
document.getElementById('ownerEditAdsBtn')?.addEventListener('click', () => {
  ownerCtrl.openOwnerDashboard('ads');
});
document.getElementById('ownerSignOutBtn')?.addEventListener('click', () => {
  signOut(auth).catch((error) => console.error('Logout error:', error));
});
document.getElementById('footerOwnerLoginBtn')?.addEventListener('click', (event) => {
  event.preventDefault();
  openAuthLamp('owner');
});

// User Profile & Auth State Sync
const userNameEl = document.querySelector('.user-name');
const userEmailEl = document.querySelector('.user-email');
const userProfileContainer = document.getElementById('userProfileContainer');
const userProfileTrigger = document.getElementById('userProfileTrigger');
const userAvatarImg = document.getElementById('userAvatarImg');
const loginNavBtn = document.getElementById('loginNavBtn');
const ownerBar = document.getElementById('ownerBar');
const ownerBarEmail = document.getElementById('ownerBarEmail');
const ownerDashboardOption = document.getElementById('ownerDashboardOption');
const inlineEditHeroBtn = document.getElementById('inlineEditHeroBtn');
const inlineEditCatalogBtn = document.getElementById('inlineEditCatalogBtn');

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
  const ownerActive = isVerifiedOwner(user);

  if (ownerBar) ownerBar.style.display = ownerActive ? 'block' : 'none';
  if (ownerBarEmail && user) ownerBarEmail.textContent = user.email || '';
  if (ownerDashboardOption) ownerDashboardOption.style.display = ownerActive ? 'block' : 'none';
  if (inlineEditHeroBtn) inlineEditHeroBtn.style.display = ownerActive ? 'inline-block' : 'none';
  if (inlineEditCatalogBtn) inlineEditCatalogBtn.style.display = ownerActive ? 'inline-block' : 'none';

  if (user) {
    if (userProfileContainer) userProfileContainer.style.display = 'inline-flex';
    const hasPhoto = Boolean(user.photoURL);
    if (userAvatarImg) {
      userAvatarImg.src = hasPhoto ? user.photoURL : 'icon/user.png';
      userAvatarImg.classList.toggle('is-default-icon', !hasPhoto);
    }
    // If user has a Google photo/logo, show that logo and hide Login nav button;
    // otherwise keep Login option visible in the navbar.
    if (loginNavBtn) {
      loginNavBtn.style.display = hasPhoto ? 'none' : 'inline-block';
    }

    if (userEmailEl) userEmailEl.textContent = user.email || '';
    if (userNameEl && user.displayName) userNameEl.textContent = user.displayName;

    const userPath = `users/${user.uid}`;
    try {
      const docSnap = await getDoc(doc(db, "users", user.uid));
      if (docSnap.exists() && docSnap.data().username && userNameEl) {
        userNameEl.textContent = docSnap.data().username;
      } else if (!user.displayName && userNameEl) {
        userNameEl.textContent = "User";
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
    if (userEmailEl) userEmailEl.textContent = "example@gmail.com";

    const ownerDashPlace = document.getElementById('place-for-owner-dashboard');
    if (ownerDashPlace && ownerDashPlace.style.display !== 'none') {
      hideAllPlaces();
      const allGamesPlace = document.getElementById('all-games-place');
      if (allGamesPlace) allGamesPlace.style.display = 'block';
    }
  }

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
      document.getElementById("email").innerHTML = `<strong>Email:</strong> ${escapeHtml(userData.email || auth.currentUser?.email || "")}`;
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
      document.getElementById("email").innerHTML = `<strong>Email:</strong> ${escapeHtml(auth.currentUser.email || "")}`;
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
} else if (window.location.hash === '#owner') {
  openAuthLamp('owner');
} else if (window.location.hash === '#forgot') {
  openAuthLamp('forgot');
}

// Add Own Game Page
function openAddGamePage() {
  window.scrollBy({ top: 300, behavior: 'smooth' });
  hideAllPlaces();
  const container = document.getElementById('place-for-add-game');
  if (!container) return;

  container.innerHTML = `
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
  `;
  container.style.display = 'block';

  document.getElementById('cancelAddGameBtn')?.addEventListener('click', () => {
    hideAllPlaces();
    const allGamesPlace = document.getElementById('all-games-place');
    if (allGamesPlace) allGamesPlace.style.display = 'block';
  });

  document.getElementById('addGameForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const feedback = document.getElementById('add-game-feedback');
    const title = document.getElementById('customGameTitle').value.trim();
    const rawSite = document.getElementById('customGameSite').value.trim();
    const rawThumb = document.getElementById('customGameThumbnail').value.trim();
    const rawVideo = document.getElementById('customGameVideo').value.trim();
    const description = document.getElementById('customGameDescription').value.trim();
    const pcInput = document.getElementById('customGamePc').value.trim();
    const ageRating = document.getElementById('customGameAge').value;
    const isGameZone = document.getElementById('customGameIsGameZone').checked;

    if (!title || !description) {
      if (feedback) feedback.textContent = 'Please enter a game title and description.';
      return;
    }

    const siteUrl = rawSite ? normalizeSiteUrl(rawSite) : '';
    if (rawSite && !siteUrl) {
      if (feedback) feedback.textContent = 'Please enter a valid website URL (e.g. playbladefight.web.app).';
      return;
    }

    const newGame = {
      id: `custom-${Date.now()}`,
      isCustom: true,
      title,
      description,
      pc: pcInput || (siteUrl ? new URL(siteUrl).hostname : 'Custom Game'),
      siteUrl,
      thumbnail: sanitizeImageUrl(rawThumb),
      videoId: extractYouTubeId(rawVideo),
      keywords: [title.toLowerCase(), ...(siteUrl ? [new URL(siteUrl).hostname.toLowerCase()] : [])],
      ageRating,
      isGameZone: Boolean(isGameZone || siteUrl),
    };

    const saved = loadCustomGames();
    saved.unshift(newGame);
    saveCustomGames(saved);
    rebuildCatalogFromSources(latestFirestoreGamesById);
    showHomeCatalog();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.getElementById('addGameNavBtn')?.addEventListener('click', (event) => {
  event.preventDefault();
  openAddGamePage();
});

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
  gameContainer.innerHTML = `
    <div style="text-align: center; padding: 20px;">
      <img src="https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExd2N0OHM1dGw5NHRwb3Bvemx5djhhMHJ3ajhncG42bDkxM3V6aTBiMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ch67rqHED7Ue8mKupV/giphy.gif" alt="No Games Available" style="max-width: 200px; margin-bottom: 10px;">
      <p>No games available, Sorry!!!.</p>
    </div>
  `;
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
          ${game.isCustom ? `<button type="button" class="remove-custom-game-btn">Remove</button>` : ''}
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

    gameCard.querySelector('.remove-custom-game-btn')?.addEventListener('click', (event) => {
      event.stopPropagation();
      const remainingCustom = loadCustomGames().filter((item) => item.id !== game.id);
      saveCustomGames(remainingCustom);
      rebuildCatalogFromSources(latestFirestoreGamesById);
    });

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