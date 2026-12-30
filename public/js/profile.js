// Account Button and Overlay functionality
const accountBtn = document.getElementById('accountBtn');
const accountOverlay = document.getElementById('accountOverlay');
const accountCloseBtn = document.getElementById('accountCloseBtn');

function closeProfileAdVideoPopupIfVisible() {
  const popup = document.getElementById('profileAdVideoPopup');
  if (!popup || !popup.classList.contains('is-visible')) return false;

  const player = popup.querySelector('.profile-ad-video-player');
  const iframe = popup.querySelector('.profile-ad-video-iframe');
  if (player) {
    player.pause();
    player.removeAttribute('src');
    player.load();
    player.style.display = 'none';
  }
  if (iframe) {
    iframe.removeAttribute('src');
    iframe.style.display = 'none';
  }
  popup.style.removeProperty('--ad-video-aspect');
  popup.classList.remove('is-visible');
  return true;
}

function handleGlobalProfileEscape(event) {
  if (event.key !== 'Escape') return;

  const metricOverlay = document.getElementById('metricInfoOverlay');
  if (metricOverlay && metricOverlay.classList.contains('active') && typeof closeMetricInfoOverlay === 'function') {
    closeMetricInfoOverlay({ blockOpenMs: 180 });
    return;
  }

  if (typeof closeFaceCaptureOverlay === 'function' && faceCaptureOverlay && faceCaptureOverlay.classList.contains('active')) {
    closeFaceCaptureOverlay();
    return;
  }
  if (typeof closeBusinessPrestigeOverlay === 'function' && businessPrestigeOverlay && businessPrestigeOverlay.classList.contains('active')) {
    closeBusinessPrestigeOverlay();
    return;
  }
  if (typeof closeProPrestigeOverlay === 'function' && proPrestigeOverlay && proPrestigeOverlay.classList.contains('active')) {
    closeProPrestigeOverlay();
    return;
  }
  if (typeof closeFacePrestigeOverlay === 'function' && facePrestigeOverlay && facePrestigeOverlay.classList.contains('active')) {
    closeFacePrestigeOverlay();
    return;
  }
  if (typeof closeNotVerifiedOverlay === 'function' && notVerifiedOverlay && notVerifiedOverlay.classList.contains('active')) {
    closeNotVerifiedOverlay();
    return;
  }
  if (typeof closeVerificationOverlay === 'function' && verificationOverlay && verificationOverlay.classList.contains('active')) {
    closeVerificationOverlay();
    return;
  }
  if (typeof closeExplanationOverlay === 'function' && explanationOverlay && explanationOverlay.classList.contains('active')) {
    closeExplanationOverlay();
    return;
  }
  if (typeof closeGCoinsOverlay === 'function' && gCoinsOverlay && gCoinsOverlay.classList.contains('active')) {
    closeGCoinsOverlay();
    return;
  }

  const editOverlay = document.getElementById('editProfileOverlay');
  if (editOverlay && editOverlay.classList.contains('show') && typeof closeEditProfileOverlay === 'function') {
    closeEditProfileOverlay();
    return;
  }

  if (accountOverlay && accountOverlay.classList.contains('active')) {
    accountOverlay.classList.remove('active');
    document.body.style.overflow = '';
    justCompletedEligiblePurchase = false;
    return;
  }

  if (profileMenuOverlay && profileMenuOverlay.classList.contains('show')) {
    profileMenuOverlay.classList.remove('show');
    return;
  }

  closeProfileAdVideoPopupIfVisible();
}

if (!window.__profileEscapeHandlerBound) {
  document.addEventListener('keydown', handleGlobalProfileEscape);
  window.__profileEscapeHandlerBound = true;
}

function isAllowedTextCharacter(char) {
  if (!char) return true;
  if (/[\p{L}\p{N}\p{M}\p{Zs}\r\n]/u.test(char)) return true;
  if (/[.,!?'"()\/$&@₱-]/.test(char)) return true;
  if (/[\p{Extended_Pictographic}\u200D\uFE0F]/u.test(char)) return true;
  return false;
}

function sanitizeTextInput(value) {
  return Array.from(String(value || ''))
    .filter(isAllowedTextCharacter)
    .join('');
}

function hasUnsupportedTextChars(value) {
  return Array.from(String(value || ''))
    .some((char) => !isAllowedTextCharacter(char));
}

function showInputGuideHint(message) {
  let hint = document.getElementById('profile-input-guide');
  if (!hint) {
    hint = document.createElement('div');
    hint.id = 'profile-input-guide';
    hint.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: min(88vw, 360px);
      padding: 8px;
      border-radius: 16px;
      background: repeating-linear-gradient(
        135deg,
        #facc15 0 10px,
        #111827 10px 20px
      );
      color: #fee2e2;
      text-align: center;
      box-shadow: 0 0 0 2px rgba(250, 204, 21, 0.55), 0 20px 40px rgba(0,0,0,0.45);
      z-index: 11000;
      opacity: 0;
      transition: opacity 0.2s ease, transform 0.2s ease;
      pointer-events: none;
      overflow: hidden;
    `;
    document.body.appendChild(hint);
  }

  hint.innerHTML = `
    <div style="background:linear-gradient(180deg, rgba(127, 29, 29, 0.98), rgba(69, 10, 10, 0.98)); border:1px solid rgba(248,113,113,0.7); border-radius:12px; padding:12px 14px 14px;">
      <div style="font-size:30px; line-height:1; margin-bottom:6px;">🚨</div>
      <div style="font-size:12px; font-weight:800; letter-spacing:0.08em; margin-bottom:8px;">SECURITY ALERT</div>
      <div style="font-size:14px; font-weight:600; line-height:1.38;">
        ${message}
      </div>
    </div>
  `;
  hint.style.opacity = '1';
  hint.style.transform = 'translate(-50%, -50%) scale(1)';
  clearTimeout(window.__profileInputGuideTimer);
  window.__profileInputGuideTimer = setTimeout(() => {
    hint.style.opacity = '0';
    hint.style.transform = 'translate(-50%, -50%) scale(0.98)';
  }, 3200);
}

function blockUnsupportedCharsForInput(inputEl) {
  if (!inputEl || inputEl.dataset.markupCharsBlocked === 'true') return;
  inputEl.dataset.markupCharsBlocked = 'true';

  const showGuide = () => {
    const now = Date.now();
    const lastShownAt = Number(inputEl.dataset.inputGuideShownAt || 0);
    if (now - lastShownAt < 1500) return;
    inputEl.dataset.inputGuideShownAt = String(now);
    showInputGuideHint('Only letters, numbers, emojis, spaces, and basic punctuation are allowed.');
  };

  inputEl.addEventListener('keydown', function(e) {
    if (e.key.length === 1 && !isAllowedTextCharacter(e.key)) {
      e.preventDefault();
      showGuide();
    }
  });

  inputEl.addEventListener('paste', function(e) {
    const pastedText = e.clipboardData ? e.clipboardData.getData('text') : '';
    if (!hasUnsupportedTextChars(pastedText)) return;
    e.preventDefault();
    showGuide();
    const cleaned = sanitizeTextInput(pastedText);
    const start = inputEl.selectionStart ?? inputEl.value.length;
    const end = inputEl.selectionEnd ?? inputEl.value.length;
    inputEl.setRangeText(cleaned, start, end, 'end');
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
  });

  inputEl.addEventListener('input', function() {
    const sanitized = sanitizeTextInput(inputEl.value);
    if (sanitized !== inputEl.value) {
      inputEl.value = sanitized;
      showGuide();
    }
  });
}

if (accountBtn && accountOverlay && accountCloseBtn) {
  // Open account overlay - uses guard function for defense-in-depth
  // FIREBASE TODO: This click handler is protected by both:
  // 1. Button visibility (hidden if not owner) - updateBadgeVisibility()
  // 2. Guard function check (blocks if not logged in or not own profile)
  accountBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    // Use guard function - defined later but available via window when clicked
    if (typeof openAccountSettingsIfOwner === 'function') {
      openAccountSettingsIfOwner();
      document.body.style.overflow = 'hidden';
    } else {
      // Fallback for initial load (guard will be available after DOMContentLoaded)
      accountOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  });

  // Close account overlay via close button
  accountCloseBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    accountOverlay.classList.remove('active');
    document.body.style.overflow = ''; // Restore scrolling
    justCompletedEligiblePurchase = false; // Reset flag when closing
  });

  // Close account overlay via background click
  accountOverlay.addEventListener('click', function(e) {
    if (e.target === accountOverlay) {
      accountOverlay.classList.remove('active');
      document.body.style.overflow = ''; // Restore scrolling
      justCompletedEligiblePurchase = false; // Reset flag when closing
    }
  });

  // Handle account option clicks
  const accountOptions = document.querySelectorAll('.account-option.clickable');
  accountOptions.forEach(option => {
    option.addEventListener('click', function() {
      const action = this.getAttribute('data-action');
      handleAccountAction(action);
    });
  });

  // Handle submit ID button click (separate from account options)
  const submitIdBtn = document.getElementById('submitIdOption');
  if (submitIdBtn) {
    submitIdBtn.addEventListener('click', function() {
      const action = this.getAttribute('data-action');
      handleAccountAction(action);
    });
  }
}

// ===== BUSINESS PRESTIGE OVERLAY FUNCTIONALITY =====

// Get business prestige overlay elements
const businessPrestigeOverlay = document.getElementById('businessPrestigeOverlay');
const businessPrestigeClose = document.getElementById('businessPrestigeClose');
const prestigeUnderstandBtn = document.getElementById('prestigeUnderstandBtn');

// Open business prestige overlay
function openBusinessPrestigeOverlay() {
  if (businessPrestigeOverlay) {
    businessPrestigeOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    console.log('👑 Business prestige overlay opened');
  }
}

// Close business prestige overlay
function closeBusinessPrestigeOverlay() {
  if (businessPrestigeOverlay) {
    businessPrestigeOverlay.classList.remove('active');
    document.body.style.overflow = '';
    console.log('👑 Business prestige overlay closed');
  }
}

// Business verified badge click handler (grid)
const businessVerifiedBadgeGrid = document.getElementById('businessVerifiedBadgeGrid');
if (businessVerifiedBadgeGrid) {
  businessVerifiedBadgeGrid.addEventListener('click', function(e) {
    e.stopPropagation();
    openBusinessPrestigeOverlay();
  });
  
  // Add cursor pointer to indicate clickability
  businessVerifiedBadgeGrid.style.cursor = 'pointer';
}

// ===== PRO VERIFIED OVERLAY FUNCTIONALITY =====

// Get pro prestige overlay elements
const proPrestigeOverlay = document.getElementById('proPrestigeOverlay');
const proPrestigeClose = document.getElementById('proPrestigeClose');
const proPrestigeUnderstandBtn = document.getElementById('proPrestigeUnderstandBtn');
const facePrestigeOverlay = document.getElementById('facePrestigeOverlay');
const facePrestigeClose = document.getElementById('facePrestigeClose');
const facePrestigeUnderstandBtn = document.getElementById('facePrestigeUnderstandBtn');
const facePrestigeLangTabs = document.getElementById('facePrestigeLangTabs');
const facePreviewVideo = document.getElementById('facePreviewVideo');
const facePreviewPlayBtn = document.getElementById('facePreviewPlayBtn');
const facePreviewImage = document.getElementById('facePreviewImage');
const facePreviewEmpty = document.getElementById('facePreviewEmpty');
const facePrestigeNameEls = document.querySelectorAll('.face-prestige-name');
const ENABLE_FV_MEDIA_CALLABLE = false;

// Open pro prestige overlay
function openProPrestigeOverlay() {
  if (proPrestigeOverlay) {
    proPrestigeOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    console.log('⭐ Pro prestige overlay opened');
  }
}

// Close pro prestige overlay
function closeProPrestigeOverlay() {
  if (proPrestigeOverlay) {
    proPrestigeOverlay.classList.remove('active');
    document.body.style.overflow = '';
    console.log('⭐ Pro prestige overlay closed');
  }
}

// Pro verified badge click handler (grid)
const proVerifiedBadgeGrid = document.getElementById('proVerifiedBadgeGrid');
if (proVerifiedBadgeGrid) {
  proVerifiedBadgeGrid.addEventListener('click', function(e) {
    e.stopPropagation();
    openProPrestigeOverlay();
  });
  
  // Add cursor pointer to indicate clickability
  proVerifiedBadgeGrid.style.cursor = 'pointer';
}

// Close button handlers for pro prestige overlay
if (proPrestigeClose) {
  proPrestigeClose.addEventListener('click', closeProPrestigeOverlay);
}

if (proPrestigeUnderstandBtn) {
  proPrestigeUnderstandBtn.addEventListener('click', closeProPrestigeOverlay);
}

// Background click to close
if (proPrestigeOverlay) {
  proPrestigeOverlay.addEventListener('click', function(e) {
    if (e.target === proPrestigeOverlay) {
      closeProPrestigeOverlay();
    }
  });
}

// ===== FACE VERIFIED OVERLAY FUNCTIONALITY =====

const FACE_PRESTIGE_COPY = {
  english: {
    ownerShared: 'shared a Selfie Video greeting!',
    visitorShared: 'shared a Selfie Video greeting!',
    ownerFeatures: [
      'As a FRIENDLY introduction to the Community.',
      'So people can see what you look like before meeting you.',
      'And help other users to take a chance with you.',
      'Required once before you post or apply. This is not a guarantee of safety or work quality.'
    ],
    visitorFeatures: [
      'As a FRIENDLY introduction to the Community.',
      'So you can see what this member looks like before meeting them.',
      'And help you decide whether to take a chance with them.',
      'This member completed Face Verification once. This is not a guarantee of safety or work quality.'
    ]
  },
  bisaya: {
    ownerShared: 'ni-share ug Selfie Video greeting!',
    visitorShared: 'ni-share ug Selfie Video greeting!',
    ownerFeatures: [
      'Isip usa ka FRIENDLY nga introduction sa Community.',
      'Aron makita sa mga tawo ang imong nawong sa dili pa mo magkita.',
      'Ug makatabang sa ubang users nga mo-take ug chance nimo.',
      'Kinahanglan kausa sa dili pa ka mo-post o mo-apply. Dili kini garantiya sa kaluwasan o kalidad sa trabaho.'
    ],
    visitorFeatures: [
      'Isip usa ka FRIENDLY nga introduction sa Community.',
      'Aron makita nimo ang nawong niining member sa dili pa mo magkita.',
      'Ug makatabang nimo pagdesisyon kung mo-take ka ug chance nila.',
      'Nahuman na niining member ang Face Verification kausa. Dili kini garantiya sa kaluwasan o kalidad sa trabaho.'
    ]
  },
  tagalog: {
    ownerShared: 'nag-share ng Selfie Video greeting!',
    visitorShared: 'nag-share ng Selfie Video greeting!',
    ownerFeatures: [
      'Bilang isang FRIENDLY na introduction sa Community.',
      'Para makita ng mga tao ang itsura mo bago kayo magkita.',
      'At makatulong sa ibang users na sumubok at magtiwala sa iyo.',
      'Kailangan isang beses bago ka mag-post o mag-apply. Hindi ito garantiya ng kaligtasan o kalidad ng trabaho.'
    ],
    visitorFeatures: [
      'Bilang isang FRIENDLY na introduction sa Community.',
      'Para makita mo ang itsura ng member na ito bago kayo magkita.',
      'At makatulong sa iyo na magpasya kung susubok at magtitiwala sa kanila.',
      'Natapos na ng member na ito ang Face Verification nang isang beses. Hindi ito garantiya ng kaligtasan o kalidad ng trabaho.'
    ]
  }
};

function applyFacePrestigeCopyForRole() {
  if (!facePrestigeOverlay) return;
  const isOwner = typeof isOwnProfile === 'function' && isOwnProfile();
  facePrestigeOverlay.querySelectorAll('.face-lang-content').forEach((content) => {
    const lang = content.dataset.langContent || 'english';
    const copy = FACE_PRESTIGE_COPY[lang] || FACE_PRESTIGE_COPY.english;
    const sharedEl = content.querySelector('.face-prestige-shared');
    if (sharedEl) sharedEl.textContent = isOwner ? copy.ownerShared : copy.visitorShared;
    const featureEls = content.querySelectorAll('.face-feature-text');
    const features = isOwner ? copy.ownerFeatures : copy.visitorFeatures;
    featureEls.forEach((el, index) => {
      if (features[index]) el.textContent = features[index];
    });
  });
}

function openFacePrestigeOverlay() {
  if (facePrestigeOverlay) {
    facePrestigeOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    applyFacePrestigeCopyForRole();
    activateFacePrestigeLanguage('english');
    populateFacePrestigeName();
    populateFacePrestigePreview();
    console.log('🎥 Face prestige overlay opened');
  }
}

function closeFacePrestigeOverlay() {
  if (facePrestigeOverlay) {
    facePrestigeOverlay.classList.remove('active');
    delete facePrestigeOverlay.dataset.previewRenderToken;
    if (facePreviewVideo) {
      facePreviewVideo.pause();
      facePreviewVideo.onplay = null;
      facePreviewVideo.onpause = null;
      facePreviewVideo.onended = null;
      facePreviewVideo.onclick = null;
      facePreviewVideo.oncontextmenu = null;
      facePreviewVideo.onerror = null;
      facePreviewVideo.onloadedmetadata = null;
      facePreviewVideo.oncanplay = null;
      facePreviewVideo.onstalled = null;
      facePreviewVideo.onwaiting = null;
    }
    if (facePreviewPlayBtn) {
      facePreviewPlayBtn.onclick = null;
      facePreviewPlayBtn.textContent = 'PLAY VIDEO';
      facePreviewPlayBtn.setAttribute('aria-label', 'Play face intro');
      facePreviewPlayBtn.style.display = 'none';
      delete facePreviewPlayBtn.dataset.fallbackOpen;
    }
    document.body.style.overflow = '';
    console.log('🎥 Face prestige overlay closed');
  }
}

const faceVerifiedBadgeGrid = document.getElementById('faceVerifiedBadgeGrid');
if (faceVerifiedBadgeGrid) {
  faceVerifiedBadgeGrid.addEventListener('click', function(e) {
    e.stopPropagation();
    openFacePrestigeOverlay();
  });
  faceVerifiedBadgeGrid.style.cursor = 'pointer';
}

if (facePrestigeClose) {
  facePrestigeClose.addEventListener('click', closeFacePrestigeOverlay);
}

if (facePrestigeUnderstandBtn) {
  facePrestigeUnderstandBtn.addEventListener('click', closeFacePrestigeOverlay);
}

if (facePrestigeOverlay) {
  facePrestigeOverlay.addEventListener('click', function(e) {
    if (e.target === facePrestigeOverlay) {
      closeFacePrestigeOverlay();
    }
  });
}

function activateFacePrestigeLanguage(lang) {
  if (!facePrestigeLangTabs) return;
  const tabs = facePrestigeLangTabs.querySelectorAll('.face-lang-tab');
  const contents = (facePrestigeOverlay || document).querySelectorAll('.face-lang-content');

  tabs.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.lang === lang);
  });

  contents.forEach((content) => {
    const isActive = content.dataset.langContent === lang;
    content.classList.toggle('active', isActive);
    content.style.display = isActive ? 'block' : 'none';
  });
}

if (facePrestigeLangTabs) {
  facePrestigeLangTabs.addEventListener('click', function(e) {
    const tab = e.target.closest('.face-lang-tab');
    if (!tab) return;
    activateFacePrestigeLanguage(tab.dataset.lang || 'english');
  });
}

function getFacePosterUrl(userProfile) {
  const verification = userProfile?.verification || {};
  const privateVerification = window.currentUserPrivateProfile?.verification || {};
  return privateVerification.facePosterUrl
    || verification.facePosterUrl
    || null;
}

function getFaceVideoUrl(userProfile) {
  const verification = userProfile?.verification || {};
  const privateVerification = window.currentUserPrivateProfile?.verification || {};
  return privateVerification.faceVideoUrl
    || verification.faceVideoUrl
    || null;
}

async function resolveFacePosterUrl(userProfile) {
  const verification = userProfile?.verification || {};
  const directPosterUrl = sanitizeUrl(getFacePosterUrl(userProfile), '');
  if (directPosterUrl) return directPosterUrl;

  const profileUserId = String(userProfile?.userId || getProfileUserId() || '').trim();
  const candidatePosterPaths = [];
  if (verification.facePosterPath) candidatePosterPaths.push(verification.facePosterPath);
  if (profileUserId) candidatePosterPaths.push(`face_verification/${profileUserId}/face_poster.jpg`);
  if (candidatePosterPaths.length === 0 || typeof firebase === 'undefined' || !firebase.storage) return '';
  const storageRef = firebase.storage().ref();
  for (const posterPath of candidatePosterPaths) {
    if (!posterPath) continue;
    try {
      const refreshedPosterUrl = await storageRef.child(posterPath).getDownloadURL();
      if (refreshedPosterUrl) {
        verification.facePosterUrl = refreshedPosterUrl;
        verification.facePosterPath = posterPath;
        return refreshedPosterUrl;
      }
    } catch (error) {
      console.warn('⚠️ Could not resolve face poster URL from path:', { posterPath, error: error?.message || error });
    }
  }
  return '';
}

async function resolveStorageDownloadUrlFromCandidates(paths = []) {
  if (!Array.isArray(paths) || paths.length === 0 || typeof firebase === 'undefined' || !firebase.storage) {
    return '';
  }
  const storageRef = firebase.storage().ref();
  for (const rawPath of paths) {
    const path = String(rawPath || '').trim();
    if (!path) continue;
    try {
      const url = await storageRef.child(path).getDownloadURL();
      if (url) return { url, path };
    } catch (_) {
      // try next candidate
    }
  }
  return { url: '', path: '' };
}

async function resolveStorageDownloadUrlsFromCandidates(paths = []) {
  if (!Array.isArray(paths) || paths.length === 0 || typeof firebase === 'undefined' || !firebase.storage) {
    return [];
  }
  const storageRef = firebase.storage().ref();
  const results = [];
  for (const rawPath of paths) {
    const path = String(rawPath || '').trim();
    if (!path) continue;
    try {
      const url = await storageRef.child(path).getDownloadURL();
      if (url) results.push({ url, path });
    } catch (_) {
      // try next candidate
    }
  }
  return results;
}

async function resolveFaceVideoSources(userProfile, options = {}) {
  const verification = userProfile?.verification || {};
  const profileUserId = String(userProfile?.userId || getProfileUserId() || '').trim();
  const sources = [];
  const seen = new Set();
  const includeDirect = options.includeDirect !== false;
  const includeCandidateLookups = options.includeCandidateLookups !== false;

  const pushUnique = (url) => {
    const safeUrl = sanitizeUrl(url, '');
    if (!safeUrl || seen.has(safeUrl)) return;
    seen.add(safeUrl);
    sources.push(safeUrl);
  };

  if (includeDirect) {
    pushUnique(getFaceVideoUrl(userProfile));
  }

  const candidateVideoPaths = [];
  const explicitPath = String(verification.faceVideoPath || '').trim();
  const isWebmPath = explicitPath.endsWith('.webm');
  const isMp4Path = explicitPath.endsWith('.mp4');
  if (profileUserId) {
    // Prefer MP4 first for broader mobile compatibility.
    candidateVideoPaths.push(`face_verification/${profileUserId}/face_intro.mp4`);
    candidateVideoPaths.push(`face_verification/${profileUserId}/face_intro.webm`);
  }
  if (explicitPath) {
    if (isWebmPath && profileUserId) {
      candidateVideoPaths.unshift(`face_verification/${profileUserId}/face_intro.mp4`);
    } else if (isMp4Path && profileUserId) {
      candidateVideoPaths.unshift(`face_verification/${profileUserId}/face_intro.webm`);
    }
    candidateVideoPaths.unshift(explicitPath);
  }

  let resolvedCandidates = [];
  if (includeCandidateLookups && candidateVideoPaths.length > 0) {
    resolvedCandidates = await resolveStorageDownloadUrlsFromCandidates(candidateVideoPaths);
    resolvedCandidates.forEach((item) => {
      if (item?.url) pushUnique(item.url);
    });
  }

  if (sources.length > 0) {
    verification.faceVideoUrl = sources[0];
    const firstResolvedPath = resolvedCandidates.find((item) => item?.url === sources[0])?.path;
    if (firstResolvedPath) verification.faceVideoPath = firstResolvedPath;
  }
  const videoProbe = document.createElement('video');
  const playableSources = sources.filter((url) => {
    try {
      const path = decodeURIComponent(new URL(url, window.location.href).pathname || '').toLowerCase();
      if (path.endsWith('.mp4') || path.endsWith('.m4v')) {
        return videoProbe.canPlayType('video/mp4') !== '';
      }
      if (path.endsWith('.webm')) {
        return videoProbe.canPlayType('video/webm') !== '';
      }
      if (path.endsWith('.mov')) {
        return videoProbe.canPlayType('video/quicktime') !== '' || videoProbe.canPlayType('video/mp4') !== '';
      }
      return true;
    } catch (_) {
      return true;
    }
  });
  if (sources.length > 0 && playableSources.length === 0) {
    console.warn('[FV_PROFILE_UNSUPPORTED_FORMAT]', { sourceCount: sources.length });
  }
  return playableSources;
}

async function fetchFaceVerificationMediaAccess(targetUserId, context = {}) {
  if (!ENABLE_FV_MEDIA_CALLABLE) return null;
  if (!targetUserId || typeof firebase === 'undefined' || !firebase.functions) return null;
  const withTimeout = (promise, ms) => new Promise((resolve, reject) => {
    const timerId = setTimeout(() => resolve(null), ms);
    Promise.resolve(promise)
      .then((value) => {
        clearTimeout(timerId);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timerId);
        reject(error);
      });
  });
  try {
    const callable = firebase.app().functions('asia-southeast1').httpsCallable('getFaceVerificationMediaAccess');
    const payload = {
      targetUserId,
      scope: context.scope || 'profile'
    };
    if (context.jobId) payload.jobId = context.jobId;
    if (context.applicationId) payload.applicationId = context.applicationId;
    const result = await withTimeout(callable(payload), 1500);
    return result?.data || null;
  } catch (error) {
    console.warn('⚠️ getFaceVerificationMediaAccess fallback to local URLs:', {
      targetUserId,
      code: error?.code || '',
      message: error?.message || String(error)
    });
    return null;
  }
}

async function requestFaceVideoNormalization(userId, sourcePath = '') {
  if (!userId || typeof firebase === 'undefined' || !firebase.functions) {
    return { ok: false };
  }
  const withTimeout = (promise, ms) => new Promise((resolve, reject) => {
    const timerId = setTimeout(() => resolve(null), ms);
    Promise.resolve(promise)
      .then((value) => {
        clearTimeout(timerId);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timerId);
        reject(error);
      });
  });
  try {
    const callable = firebase.app().functions('asia-southeast1').httpsCallable('normalizeFaceVerificationVideo');
    const result = await withTimeout(callable({
      targetUserId: userId,
      sourcePath
    }), 20000);
    return result?.data || { ok: false };
  } catch (error) {
    console.warn('⚠️ Face video normalization callable failed:', {
      userId,
      sourcePath,
      code: error?.code || '',
      message: error?.message || String(error)
    });
    return { ok: false };
  }
}

async function resolveFaceVideoUrl(userProfile) {
  const sources = await resolveFaceVideoSources(userProfile);
  return sources[0] || '';
}

function populateFacePrestigeName() {
  if (!facePrestigeNameEls || !facePrestigeNameEls.length) return;
  const fullName = String(window.currentUserProfile?.fullName || '').trim();
  if (!fullName) return;
  facePrestigeNameEls.forEach((el) => {
    el.textContent = fullName;
  });
}

async function populateFacePrestigePreview() {
  if (!facePreviewVideo || !facePreviewPlayBtn || !facePreviewImage || !facePreviewEmpty) return;

  const renderToken = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  if (facePrestigeOverlay) {
    facePrestigeOverlay.dataset.previewRenderToken = renderToken;
  }
  const targetUserId = String(getProfileUserId() || '').trim();
  const secureMedia = await fetchFaceVerificationMediaAccess(targetUserId, { scope: 'profile' });
  const videoSources = [];
  let fallbackSourcesLoaded = false;
  const pushSource = (url) => {
    const safeUrl = sanitizeUrl(url || '', '');
    if (!safeUrl || videoSources.includes(safeUrl)) return;
    videoSources.push(safeUrl);
  };
  pushSource(secureMedia?.videoUrl || '');
  (await resolveFaceVideoSources(window.currentUserProfile, { includeCandidateLookups: false })).forEach(pushSource);
  const videoUrl = videoSources[0] || '';
  const posterUrl = sanitizeUrl(secureMedia?.posterUrl || '', '') || await resolveFacePosterUrl(window.currentUserProfile);
  if (facePrestigeOverlay && facePrestigeOverlay.dataset.previewRenderToken !== renderToken) {
    console.warn('⚠️ Ignoring stale face prestige render (token mismatch)');
    return;
  }
  console.info('[FV_PROFILE_MEDIA_RESOLVE]', {
    profileUserId: targetUserId,
    hasVideoUrl: !!videoUrl,
    hasPosterUrl: !!posterUrl,
    usedSecureMedia: !!secureMedia?.videoUrl
  });

  if (videoUrl) {
    let sourceIndex = 0;
    const loadFallbackSources = async () => {
      if (fallbackSourcesLoaded) return;
      fallbackSourcesLoaded = true;
      const fallbackSources = await resolveFaceVideoSources(window.currentUserProfile, {
        includeDirect: false,
        includeCandidateLookups: true
      });
      fallbackSources.forEach(pushSource);
    };
    const tryNextSource = async () => {
      if (sourceIndex + 1 >= videoSources.length) return false;
      sourceIndex += 1;
      const nextUrl = videoSources[sourceIndex];
      console.warn('[FV_PROFILE_SOURCE_SWITCH]', {
        fromIndex: sourceIndex - 1,
        toIndex: sourceIndex,
        nextUrl
      });
      facePreviewVideo.src = nextUrl;
      facePreviewVideo.load();
      return true;
    };
    const tryNextSourceWithFallback = async () => {
      if (await tryNextSource()) return true;
      await loadFallbackSources();
      return tryNextSource();
    };

    if (facePreviewVideo.src !== videoUrl) {
      facePreviewVideo.src = videoUrl;
    }
    facePreviewVideo.setAttribute('playsinline', '');
    facePreviewVideo.load();
    facePreviewVideo.removeAttribute('controls');
    facePreviewVideo.style.display = 'block';
    facePreviewPlayBtn.style.display = 'inline-flex';
    const playbackSessionId = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    facePreviewVideo.onerror = () => {
      const mediaError = facePreviewVideo.error;
      console.warn('[FV_PROFILE_VIDEO_ERROR]', {
        sessionId: playbackSessionId,
        code: mediaError?.code || null,
        message: mediaError?.message || 'unknown',
        networkState: facePreviewVideo.networkState,
        readyState: facePreviewVideo.readyState,
        currentSrc: facePreviewVideo.currentSrc || videoUrl
      });
      void (async () => {
        if (await tryNextSourceWithFallback()) {
          void facePreviewVideo.play().catch(() => {});
        }
      })();
    };
    facePreviewVideo.onloadedmetadata = () => {
      console.info('[FV_PROFILE_VIDEO_METADATA]', {
        sessionId: playbackSessionId,
        duration: Number.isFinite(facePreviewVideo.duration) ? facePreviewVideo.duration : null,
        width: facePreviewVideo.videoWidth || 0,
        height: facePreviewVideo.videoHeight || 0
      });
    };
    facePreviewVideo.oncanplay = () => {
      console.info('[FV_PROFILE_VIDEO_CANPLAY]', {
        sessionId: playbackSessionId,
        readyState: facePreviewVideo.readyState
      });
    };
    facePreviewVideo.onstalled = () => {
      console.warn('[FV_PROFILE_VIDEO_STALLED]', {
        sessionId: playbackSessionId,
        currentTime: facePreviewVideo.currentTime
      });
    };
    facePreviewVideo.onwaiting = () => {
      console.info('[FV_PROFILE_VIDEO_WAITING]', {
        sessionId: playbackSessionId,
        currentTime: facePreviewVideo.currentTime
      });
    };
    const syncPlayState = () => {
      if (facePreviewPlayBtn.dataset.fallbackOpen === '1') return;
      if (facePreviewVideo.paused || facePreviewVideo.ended) {
        facePreviewPlayBtn.textContent = 'PLAY VIDEO';
        facePreviewPlayBtn.setAttribute('aria-label', 'Play face intro');
      } else {
        facePreviewPlayBtn.textContent = 'PAUSE';
        facePreviewPlayBtn.setAttribute('aria-label', 'Pause face intro');
      }
    };
    const togglePlayback = () => {
      if (facePreviewPlayBtn.dataset.fallbackOpen === '1') {
        window.open(facePreviewVideo.currentSrc || videoSources[sourceIndex] || videoUrl, '_blank', 'noopener,noreferrer');
        return;
      }
      if (facePreviewVideo.paused || facePreviewVideo.ended) {
        if (facePreviewVideo.readyState < 2) facePreviewVideo.load();
        void facePreviewVideo.play().catch((error) => {
          console.warn('⚠️ Could not play profile FV video inline:', {
            sessionId: playbackSessionId,
            errorName: error?.name || 'unknown',
            errorMessage: error?.message || String(error),
            readyState: facePreviewVideo.readyState,
            networkState: facePreviewVideo.networkState,
            currentSrc: facePreviewVideo.currentSrc || videoUrl
          });
          void (async () => {
            if (await tryNextSourceWithFallback()) {
              void facePreviewVideo.play().catch(() => {});
            } else {
              facePreviewPlayBtn.dataset.fallbackOpen = '1';
              facePreviewPlayBtn.textContent = 'OPEN VIDEO';
              facePreviewPlayBtn.setAttribute('aria-label', 'Open face intro video in new tab');
            }
          })();
        });
      } else {
        facePreviewVideo.pause();
      }
    };
    facePreviewPlayBtn.onclick = togglePlayback;
    facePreviewVideo.onclick = togglePlayback;
    facePreviewVideo.onplay = syncPlayState;
    facePreviewVideo.onpause = syncPlayState;
    facePreviewVideo.onended = syncPlayState;
    facePreviewVideo.oncontextmenu = (event) => event.preventDefault();
    facePreviewImage.removeAttribute('src');
    facePreviewImage.style.display = 'none';
    facePreviewEmpty.style.display = 'none';
    if (posterUrl) {
      facePreviewVideo.setAttribute('poster', posterUrl);
    } else {
      facePreviewVideo.removeAttribute('poster');
    }
    syncPlayState();
    return;
  }

  facePreviewVideo.pause();
  facePreviewVideo.removeAttribute('poster');
  facePreviewVideo.removeAttribute('src');
  facePreviewVideo.style.display = 'none';
  facePreviewVideo.onplay = null;
  facePreviewVideo.onpause = null;
  facePreviewVideo.onended = null;
  facePreviewVideo.onclick = null;
  facePreviewVideo.oncontextmenu = null;
  facePreviewVideo.onerror = null;
  facePreviewVideo.onloadedmetadata = null;
  facePreviewVideo.oncanplay = null;
  facePreviewVideo.onstalled = null;
  facePreviewVideo.onwaiting = null;
  facePreviewPlayBtn.onclick = null;
  facePreviewPlayBtn.textContent = 'PLAY VIDEO';
  facePreviewPlayBtn.setAttribute('aria-label', 'Play face intro');
  facePreviewPlayBtn.style.display = 'none';
  delete facePreviewPlayBtn.dataset.fallbackOpen;
  if (posterUrl) {
    facePreviewImage.src = posterUrl;
    facePreviewImage.style.display = 'block';
    facePreviewEmpty.style.display = 'none';
    return;
  }

  facePreviewImage.removeAttribute('src');
  facePreviewImage.style.display = 'none';
  if (facePreviewEmpty) {
    facePreviewEmpty.textContent = getFaceVideoUrl(window.currentUserProfile)
      ? 'This video format is not supported on this browser'
      : 'Face intro will appear here';
  }
  facePreviewEmpty.style.display = 'block';
}

// ===== NOT VERIFIED YET OVERLAY FUNCTIONALITY =====

// Get not verified overlay elements
const notVerifiedOverlay = document.getElementById('notVerifiedOverlay');
const notVerifiedClose = document.getElementById('notVerifiedClose');
const notVerifiedUnderstandBtn = document.getElementById('notVerifiedUnderstandBtn');
const getFaceVerifiedBtn = document.getElementById('getFaceVerifiedBtn');
const notVerifiedCloseOnlyBtn = document.getElementById('notVerifiedCloseOnlyBtn');
const notVerifiedLangTabs = document.getElementById('notVerifiedLangTabs');
const newUserBadgeGrid = document.getElementById('newUserBadgeGrid');
const faceCaptureOverlay = document.getElementById('faceCaptureOverlay');
const faceCaptureCloseBtn = document.getElementById('faceCaptureCloseBtn');
const faceCaptureStartBtn = document.getElementById('faceCaptureStartBtn');
const faceCaptureRetakeBtn = document.getElementById('faceCaptureRetakeBtn');
const faceCaptureUseBtn = document.getElementById('faceCaptureUseBtn');
const faceCaptureVideo = document.getElementById('faceCaptureVideo');
const faceCaptureCountdown = document.getElementById('faceCaptureCountdown');
const faceCapturePrompt = document.getElementById('faceCapturePrompt');
const faceCaptureFeedback = document.getElementById('faceCaptureFeedback');

const FACE_CAPTURE_DURATION_MS = 3400;
const FACE_CAPTURE_VIDEO_WIDTH = 360;
const FACE_CAPTURE_VIDEO_HEIGHT = 640;
const FACE_CAPTURE_VIDEO_FPS_IDEAL = 20;
const FACE_CAPTURE_VIDEO_FPS_MAX = 24;
const FACE_CAPTURE_VIDEO_BITRATE = 220000;
const FACE_CAPTURE_AUDIO_BITRATE = 24000;
const FACE_POSTER_WIDTH = 180;
const FACE_POSTER_HEIGHT = 240;
const FACE_POSTER_JPEG_QUALITY = 0.62;
const faceCaptureState = {
  stream: null,
  mediaRecorder: null,
  chunks: [],
  countdownTimer: null,
  recordStopTimer: null,
  audioMonitorTimer: null,
  audioContext: null,
  audioSource: null,
  analyser: null,
  hasVoiceActivity: false,
  recordedBlob: null,
  recordedObjectUrl: '',
  posterDataUrl: ''
};

// Open not verified overlay
function openNotVerifiedOverlay() {
  if (notVerifiedOverlay) {
    notVerifiedOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    activateNotVerifiedLanguage('english');
    updateNotVerifiedFooterActions();
    console.log('🌱 Not verified overlay opened');
  }
}

// Close not verified overlay
function closeNotVerifiedOverlay() {
  if (notVerifiedOverlay) {
    notVerifiedOverlay.classList.remove('active');
    document.body.style.overflow = '';
    console.log('🌱 Not verified overlay closed');
  }
}

// New user badge click handler
if (newUserBadgeGrid) {
  newUserBadgeGrid.addEventListener('click', function(e) {
    e.stopPropagation();
    openNotVerifiedOverlay();
  });
  
  // Add cursor pointer to indicate clickability
  newUserBadgeGrid.style.cursor = 'pointer';
}

// Close button handlers for not verified overlay
if (notVerifiedClose) {
  notVerifiedClose.addEventListener('click', closeNotVerifiedOverlay);
}

if (notVerifiedUnderstandBtn) {
  notVerifiedUnderstandBtn.addEventListener('click', closeNotVerifiedOverlay);
}

if (notVerifiedCloseOnlyBtn) {
  notVerifiedCloseOnlyBtn.addEventListener('click', closeNotVerifiedOverlay);
}

function openFaceVerificationEntryPoint() {
  if (!isOwnProfile()) {
    closeNotVerifiedOverlay();
    return;
  }
  openFaceCaptureOverlay();
}

let faceIntroGateActive = false;
let faceIntroLeaving = false;

function faceIntroReturnUrl(kind) {
  const draft = (typeof window.gisugoPeekFaceIntroDraft === 'function')
    ? window.gisugoPeekFaceIntroDraft()
    : null;
  if (!draft || !draft.returnUrl) return '';
  try {
    const url = new URL(draft.returnUrl, window.location.origin);
    url.searchParams.delete('fvResume');
    url.searchParams.delete('fvCancel');
    url.searchParams.set(kind === 'resume' ? 'fvResume' : 'fvCancel', '1');
    return `${url.pathname}${url.search}${url.hash}`;
  } catch (_) {
    return '';
  }
}

function leaveFaceIntroGate(kind) {
  const next = faceIntroReturnUrl(kind);
  if (!next) return false;
  faceIntroLeaving = true;
  if (kind === 'resume' && typeof window.gisugoMarkFaceIntroVerified === 'function') {
    window.gisugoMarkFaceIntroVerified();
  }
  window.location.href = next;
  return true;
}

function openFaceIntroExplainer() {
  const overlay = document.getElementById('faceIntroGateOverlay');
  if (!overlay) {
    openFaceCaptureOverlay();
    return;
  }
  faceIntroGateActive = true;
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeFaceIntroExplainer() {
  const overlay = document.getElementById('faceIntroGateOverlay');
  if (overlay) overlay.classList.remove('active');
}

function maybeStartFaceVerificationAfterSignup(userProfile, isViewingOwnProfile) {
  const params = new URLSearchParams(window.location.search);
  const fromGate = params.get('fvGate') === '1';
  const shouldStartFaceVerify = params.get('startFaceVerify') === '1' || params.get('faceVerify') === '1';
  if (!fromGate && !shouldStartFaceVerify) return;

  // Clear one-time query flags so refreshes do not keep reopening capture.
  params.delete('startFaceVerify');
  params.delete('faceVerify');
  params.delete('fvGate');
  const nextQuery = params.toString();
  const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash || ''}`;
  window.history.replaceState({}, '', nextUrl);

  const isAlreadyFaceVerified = !!(userProfile?.verification?.faceVerified);
  if (fromGate && isViewingOwnProfile && isAlreadyFaceVerified) {
    leaveFaceIntroGate('resume');
    return;
  }
  if (!isViewingOwnProfile || isAlreadyFaceVerified) return;

  setTimeout(() => {
    if (fromGate) openFaceIntroExplainer();
    else openFaceVerificationEntryPoint();
  }, 260);
}

function setFaceCaptureFeedback(message, tone = 'info') {
  if (!faceCaptureFeedback) return;
  if (!message) {
    faceCaptureFeedback.style.display = 'none';
    faceCaptureFeedback.textContent = '';
    return;
  }
  faceCaptureFeedback.style.display = 'block';
  faceCaptureFeedback.textContent = message;
  if (tone === 'error') {
    faceCaptureFeedback.style.color = '#fca5a5';
  } else if (tone === 'success') {
    faceCaptureFeedback.style.color = '#86efac';
  } else if (tone === 'warning') {
    faceCaptureFeedback.style.color = '#fde68a';
  } else {
    faceCaptureFeedback.style.color = '#bfdbfe';
  }
}

function setFaceCapturePrompt(message, tone = 'default') {
  if (!faceCapturePrompt) return;
  faceCapturePrompt.textContent = message;
  if (tone === 'warning') {
    faceCapturePrompt.style.color = '#fde68a';
  } else if (tone === 'danger') {
    faceCapturePrompt.style.color = '#fecaca';
  } else {
    faceCapturePrompt.style.color = '#fef08a';
  }
}

function clearFaceCaptureTimers() {
  if (faceCaptureState.countdownTimer) {
    clearInterval(faceCaptureState.countdownTimer);
    faceCaptureState.countdownTimer = null;
  }
  if (faceCaptureState.recordStopTimer) {
    clearTimeout(faceCaptureState.recordStopTimer);
    faceCaptureState.recordStopTimer = null;
  }
  if (faceCaptureState.audioMonitorTimer) {
    clearInterval(faceCaptureState.audioMonitorTimer);
    faceCaptureState.audioMonitorTimer = null;
  }
}

function stopFaceCaptureAudioMonitor() {
  clearFaceCaptureTimers();
  if (faceCaptureState.audioSource) {
    try { faceCaptureState.audioSource.disconnect(); } catch (_) {}
    faceCaptureState.audioSource = null;
  }
  if (faceCaptureState.audioContext) {
    faceCaptureState.audioContext.close().catch(() => {});
    faceCaptureState.audioContext = null;
  }
  faceCaptureState.analyser = null;
}

function stopFaceCaptureStream() {
  if (faceCaptureState.stream) {
    faceCaptureState.stream.getTracks().forEach(track => track.stop());
    faceCaptureState.stream = null;
  }
  if (faceCaptureVideo) {
    faceCaptureVideo.pause();
    faceCaptureVideo.srcObject = null;
  }
}

function resetFaceCaptureDraft() {
  faceCaptureState.chunks = [];
  faceCaptureState.recordedBlob = null;
  faceCaptureState.posterDataUrl = '';
  faceCaptureState.hasVoiceActivity = false;
  if (faceCaptureState.recordedObjectUrl) {
    URL.revokeObjectURL(faceCaptureState.recordedObjectUrl);
    faceCaptureState.recordedObjectUrl = '';
  }
  if (faceCaptureVideo) {
    faceCaptureVideo.removeAttribute('src');
    faceCaptureVideo.muted = true;
    faceCaptureVideo.controls = false;
  }
}

async function startFaceCapturePreview() {
  if (!faceCaptureVideo || !navigator.mediaDevices?.getUserMedia) {
    setFaceCaptureFeedback('Camera is not available on this device. Please try on a phone with camera + microphone.', 'error');
    if (faceCaptureStartBtn) faceCaptureStartBtn.disabled = true;
    return false;
  }

  try {
    stopFaceCaptureStream();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: FACE_CAPTURE_VIDEO_WIDTH, max: 480 },
        height: { ideal: FACE_CAPTURE_VIDEO_HEIGHT, max: 854 },
        frameRate: { ideal: FACE_CAPTURE_VIDEO_FPS_IDEAL, max: FACE_CAPTURE_VIDEO_FPS_MAX }
      },
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });
    faceCaptureState.stream = stream;
    faceCaptureVideo.srcObject = stream;
    faceCaptureVideo.muted = true;
    faceCaptureVideo.controls = false;
    faceCaptureVideo.style.transform = 'scaleX(-1)';
    await faceCaptureVideo.play();
    if (faceCaptureStartBtn) faceCaptureStartBtn.disabled = false;
    setFaceCapturePrompt('Say your FULL NAME\nwhen Recording.');
    setFaceCaptureFeedback('');
    return true;
  } catch (error) {
    console.error('Face capture camera init failed:', error);
    setFaceCaptureFeedback('Cannot access camera or microphone. Please allow permission, then retry.', 'error');
    if (faceCaptureStartBtn) faceCaptureStartBtn.disabled = true;
    return false;
  }
}

function openFaceCaptureOverlay() {
  if (!faceCaptureOverlay) return;
  closeNotVerifiedOverlay();
  faceCaptureOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';

  clearFaceCaptureTimers();
  stopFaceCaptureAudioMonitor();
  resetFaceCaptureDraft();

  if (faceCaptureCountdown) faceCaptureCountdown.style.display = 'none';
  setFaceCapturePrompt('Say your FULL NAME\nwhen Recording.');
  setFaceCaptureFeedback('');
  if (faceCaptureStartBtn) {
    faceCaptureStartBtn.style.display = '';
    faceCaptureStartBtn.disabled = true;
  }
  if (faceCaptureRetakeBtn) faceCaptureRetakeBtn.style.display = 'none';
  if (faceCaptureUseBtn) {
    faceCaptureUseBtn.style.display = 'none';
    faceCaptureUseBtn.disabled = false;
    faceCaptureUseBtn.textContent = 'Use This Video';
  }

  startFaceCapturePreview();
}

function closeFaceCaptureOverlay() {
  if (!faceCaptureOverlay) return;
  faceCaptureOverlay.classList.remove('active');
  if (faceCaptureState.mediaRecorder && faceCaptureState.mediaRecorder.state === 'recording') {
    try {
      faceCaptureState.mediaRecorder.onstop = null;
      faceCaptureState.mediaRecorder.stop();
    } catch (_) {}
  }
  faceCaptureState.mediaRecorder = null;
  clearFaceCaptureTimers();
  stopFaceCaptureAudioMonitor();
  stopFaceCaptureStream();
  resetFaceCaptureDraft();
  document.body.style.overflow = '';
  if (faceIntroGateActive && !faceIntroLeaving) {
    const alreadyVerified = !!(window.currentUserProfile && window.currentUserProfile.verification && window.currentUserProfile.verification.faceVerified);
    if (!alreadyVerified) openFaceIntroExplainer();
  }
}

function startFaceCaptureAudioMonitor(stream) {
  faceCaptureState.hasVoiceActivity = false;
  if (!stream || !stream.getAudioTracks().length) return;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const audioContext = new AudioCtx();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);

    faceCaptureState.audioContext = audioContext;
    faceCaptureState.audioSource = source;
    faceCaptureState.analyser = analyser;

    const data = new Uint8Array(analyser.frequencyBinCount);
    faceCaptureState.audioMonitorTimer = setInterval(() => {
      analyser.getByteTimeDomainData(data);
      let energy = 0;
      for (let i = 0; i < data.length; i += 1) {
        energy += Math.abs(data[i] - 128);
      }
      const avgEnergy = energy / data.length;
      if (avgEnergy > 2.5) {
        faceCaptureState.hasVoiceActivity = true;
      }
    }, 90);
  } catch (error) {
    console.warn('Audio monitor fallback:', error);
  }
}

function generateFacePoster(videoEl) {
  const sourceWidth = videoEl.videoWidth || 480;
  const sourceHeight = videoEl.videoHeight || 640;
  const targetWidth = FACE_POSTER_WIDTH;
  const targetHeight = FACE_POSTER_HEIGHT;
  const sourceRatio = sourceWidth / sourceHeight;
  const targetRatio = targetWidth / targetHeight;

  let sx = 0;
  let sy = 0;
  let sw = sourceWidth;
  let sh = sourceHeight;

  if (sourceRatio > targetRatio) {
    sw = sourceHeight * targetRatio;
    sx = (sourceWidth - sw) / 2;
  } else if (sourceRatio < targetRatio) {
    sh = sourceWidth / targetRatio;
    sy = (sourceHeight - sh) / 2;
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
  return canvas.toDataURL('image/jpeg', FACE_POSTER_JPEG_QUALITY);
}

function hasLikelyFaceInFrame(pixels, width, height) {
  let totalFramePixels = 0;
  let skinLikePixels = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      totalFramePixels += 1;
      const idx = (y * width + x) * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];

      // Broad YCbCr-based skin-tone range for lightweight on-device checks.
      const cb = 128 - (0.168736 * r) - (0.331264 * g) + (0.5 * b);
      const cr = 128 + (0.5 * r) - (0.418688 * g) - (0.081312 * b);
      const yLuma = (0.299 * r) + (0.587 * g) + (0.114 * b);

      const isSkinLike = cb >= 73 && cb <= 135 && cr >= 125 && cr <= 180 && yLuma >= 26;
      if (isSkinLike) skinLikePixels += 1;
    }
  }

  if (totalFramePixels === 0) return false;
  const skinRatio = skinLikePixels / totalFramePixels;

  // Full portrait frame, not a tight oval. A face that fits the camera
  // is a smaller share of the pixels than it was inside the old guide.
  return skinRatio >= 0.035;
}

function getFrameMetrics(pixels, width, height) {
  let brightness = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    brightness += 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
  }
  brightness /= (pixels.length / 4);

  let contrast = 0;
  for (let y = 1; y < height; y += 1) {
    for (let x = 1; x < width; x += 1) {
      const idx = (y * width + x) * 4;
      const prevIdx = (y * width + (x - 1)) * 4;
      contrast += Math.abs(pixels[idx] - pixels[prevIdx]);
    }
  }
  contrast /= (width * height);

  return { brightness, contrast };
}

function runFaceCaptureQualityChecks(videoEl) {
  const warnings = [];
  const hardStops = [];

  if (!faceCaptureState.hasVoiceActivity) {
    hardStops.push('No clear voice detected. Please say your Full Name clearly.');
  }

  if (videoEl && videoEl.videoWidth && videoEl.videoHeight) {
    const canvas = document.createElement('canvas');
    canvas.width = 90;
    canvas.height = 120;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return { warnings, hardStops };

    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const hasLikelyFace = hasLikelyFaceInFrame(pixels, canvas.width, canvas.height);
    if (!hasLikelyFace) {
      hardStops.push('Face not detected in the frame. Center your face and try again.');
    }

    const { brightness, contrast } = getFrameMetrics(pixels, canvas.width, canvas.height);

    if (brightness < 26) hardStops.push('Video is too dark. Please move to better lighting.');
    else if (brightness < 40) warnings.push('Lighting is low. Better lighting improves trust visibility.');

    if (contrast < 4) hardStops.push('Video looks too blurry. Hold your phone steady and try again.');
    else if (contrast < 8) warnings.push('Slight blur detected. Try staying more still while recording.');
  }

  return { warnings, hardStops };
}

function waitForVideoEvent(video, eventName) {
  return new Promise((resolve, reject) => {
    const onEvent = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error(`Video event failed: ${eventName}`));
    };
    const cleanup = () => {
      video.removeEventListener(eventName, onEvent);
      video.removeEventListener('error', onError);
    };
    video.addEventListener(eventName, onEvent, { once: true });
    video.addEventListener('error', onError, { once: true });
  });
}

async function analyzeRecordedFaceContinuity(blob) {
  const tempVideo = document.createElement('video');
  tempVideo.muted = true;
  tempVideo.playsInline = true;
  tempVideo.preload = 'auto';
  const url = URL.createObjectURL(blob);
  tempVideo.src = url;

  try {
    await waitForVideoEvent(tempVideo, 'loadedmetadata');
    const duration = Math.max(0.8, Number(tempVideo.duration || (FACE_CAPTURE_DURATION_MS / 1000)));
    const sampleTimes = [
      Math.min(0.35, Math.max(0.1, duration * 0.15)),
      Math.min(duration - 0.2, Math.max(0.25, duration * 0.55)),
      Math.max(0.35, duration - 0.25)
    ];

    const canvas = document.createElement('canvas');
    canvas.width = 90;
    canvas.height = 120;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return { checked: false, faceFrames: 0, totalFrames: 0, lastFrameHasFace: false };

    let faceFrames = 0;
    let lastFrameHasFace = false;

    for (let i = 0; i < sampleTimes.length; i += 1) {
      const target = Math.min(duration - 0.05, Math.max(0.05, sampleTimes[i]));
      tempVideo.currentTime = target;
      await waitForVideoEvent(tempVideo, 'seeked');

      ctx.drawImage(tempVideo, 0, 0, canvas.width, canvas.height);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const hasFace = hasLikelyFaceInFrame(pixels, canvas.width, canvas.height);
      if (hasFace) faceFrames += 1;
      if (i === sampleTimes.length - 1) {
        lastFrameHasFace = hasFace;
      }
    }

    return {
      checked: true,
      faceFrames,
      totalFrames: sampleTimes.length,
      lastFrameHasFace
    };
  } catch (_) {
    return { checked: false, faceFrames: 0, totalFrames: 0, lastFrameHasFace: false };
  } finally {
    URL.revokeObjectURL(url);
    tempVideo.removeAttribute('src');
    tempVideo.load();
  }
}

async function cleanupStaleFaceIntroVariants(userId, keepPath) {
  if (!userId || typeof firebase === 'undefined' || !firebase.storage) return;
  const normalizedKeepPath = String(keepPath || '').trim().toLowerCase();
  const candidatePaths = [
    `face_verification/${userId}/face_intro.mp4`,
    `face_verification/${userId}/face_intro.webm`,
    `face_verification/${userId}/face_intro.mov`,
    `face_verification/${userId}/face_intro.m4v`
  ];

  const deletions = candidatePaths
    .filter((path) => path.toLowerCase() !== normalizedKeepPath)
    .map(async (path) => {
      try {
        await firebase.storage().ref().child(path).delete();
        console.info('[FV_SAVE_STAGE]', { stage: 'cleanup_variant_deleted', userId, path });
      } catch (error) {
        const code = String(error?.code || '');
        // Ignore missing file; this means no stale variant existed at this path.
        if (code === 'storage/object-not-found') return;
        console.warn('⚠️ Could not delete stale FV variant:', { userId, path, code, message: error?.message || error });
      }
    });

  await Promise.allSettled(deletions);
}

async function finalizeFaceCaptureRecording() {
  clearFaceCaptureTimers();
  stopFaceCaptureAudioMonitor();
  faceCaptureState.mediaRecorder = null;

  if (!faceCaptureState.chunks.length || !faceCaptureVideo) {
    setFaceCaptureFeedback('Recording failed. Please try again.', 'error');
    setFaceCapturePrompt('Please record again.', 'danger');
    if (faceCaptureRetakeBtn) faceCaptureRetakeBtn.style.display = '';
    return;
  }

  const blob = new Blob(faceCaptureState.chunks, { type: faceCaptureState.chunks[0]?.type || 'video/webm' });
  faceCaptureState.recordedBlob = blob;
  console.info('[FV_CAPTURE_STATS]', {
    blobSizeBytes: blob.size,
    durationMs: FACE_CAPTURE_DURATION_MS,
    approxKbps: Math.round((blob.size * 8) / (FACE_CAPTURE_DURATION_MS / 1000) / 1000)
  });

  if (faceCaptureState.recordedObjectUrl) {
    URL.revokeObjectURL(faceCaptureState.recordedObjectUrl);
  }
  faceCaptureState.recordedObjectUrl = URL.createObjectURL(blob);

  faceCaptureVideo.srcObject = null;
  faceCaptureVideo.src = faceCaptureState.recordedObjectUrl;
  faceCaptureVideo.muted = false;
  faceCaptureVideo.controls = true;
  faceCaptureVideo.style.transform = 'none';

  try {
    await faceCaptureVideo.play();
  } catch (_) {
    // Some browsers block autoplay after source switch. User can press play manually.
  }

  faceCaptureState.posterDataUrl = generateFacePoster(faceCaptureVideo) || '';
  const checks = runFaceCaptureQualityChecks(faceCaptureVideo);
  const continuity = await analyzeRecordedFaceContinuity(blob);
  if (continuity.checked) {
    const enoughFaceFrames = continuity.faceFrames >= continuity.totalFrames;
    if (!enoughFaceFrames || !continuity.lastFrameHasFace) {
      checks.hardStops.push('Keep your face in the frame for the whole recording.');
    }
  }

  if (faceCaptureStartBtn) faceCaptureStartBtn.style.display = 'none';
  if (faceCaptureRetakeBtn) faceCaptureRetakeBtn.style.display = '';
  if (faceCaptureUseBtn) {
    faceCaptureUseBtn.style.display = 'none';
    faceCaptureUseBtn.disabled = true;
  }

  if (checks.hardStops.length > 0) {
    setFaceCapturePrompt('Retake Required', 'danger');
    setFaceCaptureFeedback(checks.hardStops.join(' '), 'error');
    return;
  }

  if (faceCaptureUseBtn) {
    faceCaptureUseBtn.style.display = '';
    faceCaptureUseBtn.disabled = false;
  }
  setFaceCapturePrompt('Review your recording.');
  if (checks.warnings.length > 0) {
    setFaceCaptureFeedback(checks.warnings.join(' '), 'warning');
  } else {
    setFaceCaptureFeedback('');
  }
}

function startFaceCaptureRecording() {
  if (!faceCaptureState.stream || !faceCaptureVideo) return;

  if (!window.MediaRecorder) {
    setFaceCaptureFeedback('Recording is not supported on this browser. Please use a modern browser or mobile device.', 'error');
    return;
  }

  const mimeTypes = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp8,opus',
    'video/webm'
  ];
  const mimeType = mimeTypes.find(type => MediaRecorder.isTypeSupported(type));

  faceCaptureState.chunks = [];
  const recorderOptions = {
    videoBitsPerSecond: FACE_CAPTURE_VIDEO_BITRATE,
    audioBitsPerSecond: FACE_CAPTURE_AUDIO_BITRATE
  };
  if (mimeType) {
    recorderOptions.mimeType = mimeType;
  }
  faceCaptureState.mediaRecorder = new MediaRecorder(faceCaptureState.stream, recorderOptions);

  faceCaptureState.mediaRecorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      faceCaptureState.chunks.push(event.data);
    }
  };
  faceCaptureState.mediaRecorder.onstop = finalizeFaceCaptureRecording;

  startFaceCaptureAudioMonitor(faceCaptureState.stream);
  faceCaptureState.mediaRecorder.start(200);

  setFaceCapturePrompt('Say Your Full Name Clearly.', 'warning');
  setFaceCaptureFeedback('');

  faceCaptureState.recordStopTimer = setTimeout(() => {
    if (faceCaptureState.mediaRecorder && faceCaptureState.mediaRecorder.state === 'recording') {
      faceCaptureState.mediaRecorder.stop();
    }
  }, FACE_CAPTURE_DURATION_MS);
}

function beginFaceCaptureCountdown() {
  if (!faceCaptureStartBtn) return;
  faceCaptureStartBtn.disabled = true;
  faceCaptureStartBtn.style.display = 'none';
  startFaceCaptureRecording();
  if (!faceCaptureCountdown) return;

  faceCaptureCountdown.style.display = 'flex';
  let count = 3;
  faceCaptureCountdown.textContent = String(count);
  faceCaptureState.countdownTimer = setInterval(() => {
    count -= 1;
    if (count <= 0) {
      clearInterval(faceCaptureState.countdownTimer);
      faceCaptureState.countdownTimer = null;
      faceCaptureCountdown.style.display = 'none';
      return;
    }
    faceCaptureCountdown.textContent = String(count);
  }, 1000);
}

function facePosterDataUrlToBlob(dataUrl) {
  const comma = String(dataUrl).indexOf(',');
  if (comma < 0) throw new Error('Invalid face poster');
  const binary = atob(String(dataUrl).slice(comma + 1));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: 'image/jpeg' });
}

async function persistFaceVerificationToBackend(posterDataUrl, recordedBlob) {
  const userId = typeof getCurrentUserId === 'function' ? getCurrentUserId() : null;
  if (!userId) {
    return { success: false, message: 'No logged-in user found. Please log in again.' };
  }

  let resolvedPosterUrl = posterDataUrl;
  let resolvedVideoUrl = '';
  let resolvedPosterPath = '';
  let resolvedVideoPath = '';

  if (typeof posterDataUrl === 'string' && posterDataUrl.startsWith('data:image/')) {
    try {
      console.info('[FV_SAVE_STAGE]', { stage: 'poster_upload_start', userId });
      if (typeof firebase !== 'undefined' && firebase.storage) {
        const blob = facePosterDataUrlToBlob(posterDataUrl);
        const storageRef = firebase.storage().ref();
        resolvedPosterPath = `face_verification/${userId}/face_poster.jpg`;
        const facePosterRef = storageRef.child(resolvedPosterPath);
        const snapshot = await facePosterRef.put(blob, {
          contentType: 'image/jpeg',
          cacheControl: 'public,max-age=86400'
        });
        resolvedPosterUrl = await snapshot.ref.getDownloadURL();
        console.info('[FV_SAVE_STAGE]', { stage: 'poster_upload_success', userId, hasPosterUrl: !!resolvedPosterUrl });
      } else {
        return { success: false, message: 'Storage service unavailable. Please try again shortly.' };
      }
    } catch (error) {
      console.error('❌ Face poster upload error:', error);
      const errorCode = error?.code ? ` (${error.code})` : '';
      return { success: false, message: `Could not upload face thumbnail${errorCode}. Please try again.` };
    }
  }

  if (recordedBlob instanceof Blob) {
    try {
      console.info('[FV_SAVE_STAGE]', { stage: 'video_upload_start', userId });
      if (typeof firebase !== 'undefined' && firebase.storage) {
        const storageRef = firebase.storage().ref();
        const extension = (recordedBlob.type || '').includes('webm') ? 'webm' : 'mp4';
        const contentType = recordedBlob.type || (extension === 'webm' ? 'video/webm' : 'video/mp4');
        resolvedVideoPath = `face_verification/${userId}/face_intro.${extension}`;
        const faceVideoRef = storageRef.child(resolvedVideoPath);
        const videoSnapshot = await faceVideoRef.put(recordedBlob, {
          contentType,
          cacheControl: 'public,max-age=86400'
        });
        resolvedVideoUrl = await videoSnapshot.ref.getDownloadURL();
        const normalization = await requestFaceVideoNormalization(userId, resolvedVideoPath);
        if (normalization?.ok) {
          if (normalization.canonicalPath) resolvedVideoPath = normalization.canonicalPath;
          if (normalization.canonicalUrl) resolvedVideoUrl = normalization.canonicalUrl;
        }
        console.info('[FV_SAVE_STAGE]', { stage: 'video_upload_success', userId, hasVideoUrl: !!resolvedVideoUrl });
        await cleanupStaleFaceIntroVariants(userId, resolvedVideoPath);
      } else {
        return { success: false, message: 'Storage service unavailable. Please try again shortly.' };
      }
    } catch (error) {
      console.error('❌ Face video upload error:', error);
      const errorCode = error?.code ? ` (${error.code})` : '';
      return { success: false, message: `Could not upload face video${errorCode}. Please try again.` };
    }
  } else {
    return { success: false, message: 'Face video data missing. Please re-record and try again.' };
  }

  const updateData = {
    'verification.faceVerified': true,
    'verification.status': 'face_verified',
    'verification.facePosterUrl': resolvedPosterUrl,
    'verification.facePosterPath': resolvedPosterPath,
    'verification.faceVideoUrl': resolvedVideoUrl,
    'verification.faceVideoPath': resolvedVideoPath,
    'verification.verificationDate': (typeof firebase !== 'undefined' && firebase.firestore?.FieldValue)
      ? firebase.firestore.FieldValue.serverTimestamp()
      : new Date().toISOString()
  };

  const privateUpdateData = {
    verification: {
      facePosterUrl: resolvedPosterUrl,
      facePosterPath: resolvedPosterPath,
      faceVideoPath: resolvedVideoPath,
      faceVideoUrl: resolvedVideoUrl
    },
    lastModified: (typeof firebase !== 'undefined' && firebase.firestore?.FieldValue)
      ? firebase.firestore.FieldValue.serverTimestamp()
      : new Date().toISOString()
  };

  try {
    console.info('[FV_SAVE_STAGE]', { stage: 'firestore_write_start', userId });
    if (typeof updateUserProfile === 'function') {
      const result = await updateUserProfile(userId, updateData);
      if (result?.success && typeof firebase !== 'undefined' && firebase.firestore) {
        await firebase.firestore().collection('user_private').doc(userId).set(privateUpdateData, { merge: true });
        console.info('[FV_SAVE_STAGE]', { stage: 'firestore_write_success', userId });
        return {
          success: true,
          posterUrl: resolvedPosterUrl,
          videoUrl: resolvedVideoUrl,
          posterPath: resolvedPosterPath,
          videoPath: resolvedVideoPath
        };
      }
      return { success: false, message: result?.message || 'Failed to save Face Verification.' };
    }

    if (typeof firebase !== 'undefined' && firebase.firestore) {
      const batch = firebase.firestore().batch();
      batch.update(firebase.firestore().collection('users').doc(userId), updateData);
      batch.set(firebase.firestore().collection('user_private').doc(userId), privateUpdateData, { merge: true });
      await batch.commit();
      console.info('[FV_SAVE_STAGE]', { stage: 'firestore_write_success', userId });
      return {
        success: true,
        posterUrl: resolvedPosterUrl,
        videoUrl: resolvedVideoUrl,
        posterPath: resolvedPosterPath,
        videoPath: resolvedVideoPath
      };
    }

    return { success: false, message: 'Profile update service is unavailable right now.' };
  } catch (error) {
    console.error('❌ Face verification save error:', error);
    return { success: false, message: 'Could not save Face Verification. Please try again.' };
  }
}

async function useFaceCaptureResult() {
  if (!window.currentUserProfile || !faceCaptureState.posterDataUrl) {
    setFaceCaptureFeedback('No verified preview found. Please record again.', 'error');
    return;
  }

  if (faceCaptureUseBtn) {
    faceCaptureUseBtn.disabled = true;
    faceCaptureUseBtn.textContent = 'Saving...';
  }
  setFaceCapturePrompt('Saving Face Verification...');
  setFaceCaptureFeedback('');

  const saveResult = await persistFaceVerificationToBackend(faceCaptureState.posterDataUrl, faceCaptureState.recordedBlob);
  if (!saveResult.success) {
    setFaceCapturePrompt('Save Failed', 'danger');
    setFaceCaptureFeedback(saveResult.message || 'Could not save Face Verification. Please try again.', 'error');
    if (faceCaptureUseBtn) {
      faceCaptureUseBtn.disabled = false;
      faceCaptureUseBtn.textContent = 'Use This Video';
    }
    return;
  }

  if (!window.currentUserProfile.verification) {
    window.currentUserProfile.verification = {};
  }
  if (!window.currentUserPrivateProfile) {
    window.currentUserPrivateProfile = {};
  }
  if (!window.currentUserPrivateProfile.verification) {
    window.currentUserPrivateProfile.verification = {};
  }

  window.currentUserProfile.verification.faceVerified = true;
  window.currentUserProfile.verification.status = 'face_verified';
  window.currentUserProfile.verification.facePosterUrl = saveResult.posterUrl || faceCaptureState.posterDataUrl;
  window.currentUserProfile.verification.facePosterPath = saveResult.posterPath || '';
  window.currentUserProfile.verification.faceVideoUrl = saveResult.videoUrl || '';
  window.currentUserProfile.verification.faceVideoPath = saveResult.videoPath || '';
  window.currentUserProfile.verification.verificationDate = new Date().toISOString();
  window.currentUserPrivateProfile.verification.facePosterUrl = saveResult.posterUrl || faceCaptureState.posterDataUrl;
  window.currentUserPrivateProfile.verification.facePosterPath = saveResult.posterPath || '';
  window.currentUserPrivateProfile.verification.faceVideoPath = saveResult.videoPath || '';
  window.currentUserPrivateProfile.verification.faceVideoUrl = saveResult.videoUrl || '';

  updateBadgeVisibility(window.currentUserProfile);
  updateAccountOverlayVerificationStatus(window.currentUserProfile);
  updateAccountFaceVerificationControls(window.currentUserProfile);
  populateFacePrestigePreview();
  if (faceCaptureUseBtn) {
    faceCaptureUseBtn.textContent = 'Use This Video';
  }
  closeFaceCaptureOverlay();
  if (faceIntroGateActive && leaveFaceIntroGate('resume')) return;
  openFacePrestigeOverlay();
}

if (getFaceVerifiedBtn) {
  getFaceVerifiedBtn.addEventListener('click', openFaceVerificationEntryPoint);
}

if (faceCaptureCloseBtn) {
  faceCaptureCloseBtn.addEventListener('click', closeFaceCaptureOverlay);
}

function activateFaceIntroGateLanguage(lang) {
  const root = document.getElementById('faceIntroGateOverlay');
  if (!root) return;
  root.querySelectorAll('.face-intro-gate-lang-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.lang === lang);
  });
  root.querySelectorAll('.face-intro-gate-lang-content').forEach((content) => {
    content.classList.toggle('active', content.dataset.langContent === lang);
  });
  const activeTitle = root.querySelector('.face-intro-gate-lang-content.active .face-intro-gate-title');
  const dialog = root.querySelector('[role="dialog"]');
  if (!activeTitle || !dialog) return;
  root.querySelectorAll('.face-intro-gate-title').forEach((title) => {
    if (title !== activeTitle) title.removeAttribute('id');
  });
  activeTitle.id = 'faceIntroGateTitle';
  dialog.setAttribute('aria-labelledby', 'faceIntroGateTitle');
}

const faceIntroGateLangTabs = document.getElementById('faceIntroGateLangTabs');
if (faceIntroGateLangTabs) {
  faceIntroGateLangTabs.addEventListener('click', function(e) {
    const tab = e.target.closest('.face-intro-gate-lang-tab');
    if (!tab) return;
    activateFaceIntroGateLanguage(tab.dataset.lang || 'english');
  });
}

const faceIntroGateRecordBtn = document.getElementById('faceIntroGateRecordBtn');
if (faceIntroGateRecordBtn) {
  faceIntroGateRecordBtn.addEventListener('click', function() {
    closeFaceIntroExplainer();
    openFaceCaptureOverlay();
  });
}

if (faceCaptureStartBtn) {
  faceCaptureStartBtn.addEventListener('click', beginFaceCaptureCountdown);
}

if (faceCaptureRetakeBtn) {
  faceCaptureRetakeBtn.addEventListener('click', openFaceCaptureOverlay);
}

if (faceCaptureUseBtn) {
  faceCaptureUseBtn.addEventListener('click', useFaceCaptureResult);
}

if (faceCaptureOverlay) {
  faceCaptureOverlay.addEventListener('click', function(e) {
    if (e.target === faceCaptureOverlay) {
      closeFaceCaptureOverlay();
    }
  });
}

const NOT_VERIFIED_LABELS = {
  english: { primary: 'Get Face Verified', secondary: 'Maybe Later' },
  bisaya: { primary: 'Pa Face Verify', secondary: 'Sa Sunod Nalang' },
  tagalog: { primary: 'Magpa Face Verify', secondary: 'Mamaya Na' }
};

const NOT_VERIFIED_COPY = {
  english: {
    visitorMessage: 'This member is not Face Verified yet.',
    visitorDisclaimer: 'You may continue with this member. Face Verification is a selfie video, not a guarantee of safety. If you want more peace of mind, ask them to get Face Verified first.',
    ownerMessage: 'You are not Face Verified yet.',
    ownerDisclaimer: 'You can continue using GISUGO while unverified. Get Face Verified anytime when you are ready.',
    ownerFeatures: [
      'Face Verification is a short selfie video saying your name',
      'It helps people trust who they are talking to',
      'You can still use GISUGO while unverified',
      'Your selfie video is not public by default'
    ],
    visitorFeatures: [
      'Face Verification is a short selfie video of this member saying their name',
      'It helps people trust who they are talking to',
      'This member can still use GISUGO while unverified',
      'Selfie videos are not public by default'
    ]
  },
  bisaya: {
    visitorMessage: 'Kining member wala pa ma Face Verified.',
    visitorDisclaimer: 'Pwede ra ka mopadayon. Ang Face Verification kay selfie video, dili garantiya sa kaluwasan. Kung gusto kag dugang kasiguruhan, pwede nimo sila hangyuon nga magpa Face Verified una.',
    ownerMessage: 'Wala pa ka ma Face Verified.',
    ownerDisclaimer: 'Pwede gihapon ka mogamit sa GISUGO bisan unverified pa. Pa Face Verify kung ready na ka.',
    ownerFeatures: [
      'Ang Face Verification kay mubo nga selfie video nga mosulti sa imong ngalan',
      'Makatabang ni para mas kasaligan ang ka-transact nimo',
      'Pwede gihapon ka mogamit sa GISUGO bisan unverified pa',
      'Dili public ang imong selfie video by default'
    ],
    visitorFeatures: [
      'Ang Face Verification kay mubo nga selfie video niining member nga mosulti sa ilang ngalan',
      'Makatabang ni para mas kasaligan ang ka-transact nimo',
      'Pwede gihapon mogamit kining member sa GISUGO bisan unverified pa',
      'Dili public ang selfie video by default'
    ]
  },
  tagalog: {
    visitorMessage: 'Hindi pa Face Verified ang member na ito.',
    visitorDisclaimer: 'Pwede ka pa ring magpatuloy. Ang Face Verification ay selfie video, hindi garantiya ng kaligtasan. Kung gusto mo ng dagdag na confidence, puwede mong hilingin na magpa Face Verified muna sila.',
    ownerMessage: 'Hindi ka pa Face Verified.',
    ownerDisclaimer: 'Pwede ka pa ring gumamit ng GISUGO kahit unverified pa. Magpa Face Verify kapag handa ka na.',
    ownerFeatures: [
      'Ang Face Verification ay maikling selfie video habang sinasabi mo ang iyong pangalan',
      'Nakakatulong ito para mas mapagkatiwalaan ang kausap mo',
      'Pwede ka pa ring gumamit ng GISUGO kahit unverified',
      'Hindi public ang iyong selfie video by default'
    ],
    visitorFeatures: [
      'Ang Face Verification ay maikling selfie video ng member na ito habang sinasabi ang kanilang pangalan',
      'Nakakatulong ito para mas mapagkatiwalaan ang kausap mo',
      'Pwede pa ring gumamit ang member na ito ng GISUGO kahit unverified',
      'Hindi public ang selfie video by default'
    ]
  }
};

function updateNotVerifiedCopyForContext(lang) {
  const activeLang = lang || 'english';
  const content = (notVerifiedOverlay || document).querySelector(`.not-verified-lang-content[data-lang-content="${activeLang}"]`);
  if (!content) return;

  const copy = NOT_VERIFIED_COPY[activeLang] || NOT_VERIFIED_COPY.english;
  const isOwner = isOwnProfile();
  const messageEl = content.querySelector('.message-text');
  const disclaimerEl = content.querySelector('.new-disclaimer-content');

  if (messageEl) {
    messageEl.textContent = isOwner ? copy.ownerMessage : copy.visitorMessage;
  }
  if (disclaimerEl) {
    disclaimerEl.textContent = isOwner ? copy.ownerDisclaimer : copy.visitorDisclaimer;
  }
  const featureEls = content.querySelectorAll('.new-feature-text');
  const features = isOwner ? copy.ownerFeatures : copy.visitorFeatures;
  featureEls.forEach((el, index) => {
    if (features && features[index]) el.textContent = features[index];
  });
}

function activateNotVerifiedLanguage(lang) {
  if (!notVerifiedLangTabs) return;

  const tabs = notVerifiedLangTabs.querySelectorAll('.not-verified-lang-tab');
  const contents = (notVerifiedOverlay || document).querySelectorAll('.not-verified-lang-content');

  tabs.forEach((tab) => {
    const isActive = tab.dataset.lang === lang;
    tab.classList.toggle('active', isActive);
  });

  contents.forEach((content) => {
    const isActive = content.dataset.langContent === lang;
    content.classList.toggle('active', isActive);
    // Inline fallback so language content always switches correctly.
    content.style.display = isActive ? 'block' : 'none';
  });

  const labels = NOT_VERIFIED_LABELS[lang] || NOT_VERIFIED_LABELS.english;
  if (getFaceVerifiedBtn) getFaceVerifiedBtn.textContent = labels.primary;
  if (notVerifiedUnderstandBtn) notVerifiedUnderstandBtn.textContent = labels.secondary;
  updateNotVerifiedCopyForContext(lang);
}

function updateNotVerifiedFooterActions() {
  const isOwner = isOwnProfile();
  if (getFaceVerifiedBtn) getFaceVerifiedBtn.style.display = isOwner ? '' : 'none';
  if (notVerifiedUnderstandBtn) notVerifiedUnderstandBtn.style.display = isOwner ? '' : 'none';
  if (notVerifiedCloseOnlyBtn) notVerifiedCloseOnlyBtn.style.display = isOwner ? 'none' : '';
}

if (notVerifiedLangTabs) {
  notVerifiedLangTabs.addEventListener('click', function(e) {
    const button = e.target.closest('.not-verified-lang-tab');
    if (!button) return;
    activateNotVerifiedLanguage(button.dataset.lang || 'english');
  });
}

// Background click to close
if (notVerifiedOverlay) {
  notVerifiedOverlay.addEventListener('click', function(e) {
    if (e.target === notVerifiedOverlay) {
      closeNotVerifiedOverlay();
    }
  });
}

// Close button handlers
if (businessPrestigeClose) {
  businessPrestigeClose.addEventListener('click', closeBusinessPrestigeOverlay);
}

if (prestigeUnderstandBtn) {
  prestigeUnderstandBtn.addEventListener('click', closeBusinessPrestigeOverlay);
}

// Background click to close
if (businessPrestigeOverlay) {
  businessPrestigeOverlay.addEventListener('click', function(e) {
    if (e.target === businessPrestigeOverlay) {
      closeBusinessPrestigeOverlay();
    }
  });
}

function handleAccountAction(action) {
  switch(action) {
    case 'edit-profile':
      console.log('Edit Profile clicked - opening edit profile overlay');
      openEditProfileOverlay();
      break;
    case 'notification-settings':
      console.log('Notification Settings clicked');
      openNotificationSettingsOverlay();
      break;
    case 'upgrade-explanation':
      console.log('Upgrade Status clicked - opening explanation overlay');
      openExplanationOverlay();
      break;
    case 'submit-id':
      console.log('Submit ID clicked - opening verification overlay');
      // Mark ID as submitted in backend (mock)
      if (window.currentUserProfile && window.currentUserProfile.verification) {
        window.currentUserProfile.verification.idSubmitted = true;
      }
      justCompletedEligiblePurchase = false; // Reset flag after use
      openVerificationOverlay();
      break;
    default:
      console.log('Unknown action:', action);
  }
}

// ===== NOTIFICATION SETTINGS OVERLAY =====
const NOTIF_PUSH_TYPE_KEYS = [
  'application_received',
  'gig_review_needed',
  'offer_accepted',
  'offer_rejected',
  'worker_resigned',
  'application_slots_reopened_batch',
  'offer_sent',
  'contract_voided',
  'job_completed',
  'interview_request',
  'support_admin_message'
];

function getNotificationSettingsOverlay() {
  return document.getElementById('notificationSettingsOverlay');
}

function setNotifStatusEl(el, text, tone) {
  if (!el) return;
  el.textContent = text;
  el.classList.remove('is-ok', 'is-warn', 'is-bad');
  if (tone) el.classList.add(tone);
}

function refreshNotificationDeviceStatus() {
  const permissionEl = document.getElementById('notifDevicePermissionStatus');
  const tokenEl = document.getElementById('notifDeviceTokenStatus');
  const hintEl = document.getElementById('notifDeviceHint');
  const enableBtn = document.getElementById('notifEnableDeviceBtn');
  const push = window.GisugoPushNotifications;
  const status = (push && typeof push.getDeviceStatus === 'function')
    ? push.getDeviceStatus()
    : { permission: 'unsupported', hasStoredToken: false, supported: false, mode: 'unsupported' };

  if (!status.supported) {
    setNotifStatusEl(permissionEl, 'Not supported', 'is-bad');
    setNotifStatusEl(tokenEl, 'Unavailable', 'is-bad');
    if (hintEl) hintEl.textContent = 'Phone push needs a supported mobile browser on HTTPS.';
    if (enableBtn) enableBtn.disabled = true;
    return;
  }

  if (status.permission === 'granted') {
    setNotifStatusEl(permissionEl, 'Allow', 'is-ok');
  } else if (status.permission === 'denied') {
    setNotifStatusEl(permissionEl, 'Blocked', 'is-bad');
  } else {
    setNotifStatusEl(permissionEl, 'Not set', 'is-warn');
  }

  if (status.permission === 'granted' && status.hasStoredToken) {
    setNotifStatusEl(tokenEl, 'Ready', 'is-ok');
    if (hintEl) hintEl.textContent = 'This phone can receive GISUGO tray alerts.';
    if (enableBtn) {
      enableBtn.disabled = false;
      enableBtn.textContent = 'Refresh on this phone';
    }
  } else if (status.permission === 'denied') {
    setNotifStatusEl(tokenEl, 'Blocked', 'is-bad');
    if (hintEl) {
      hintEl.textContent = 'This browser blocked notifications for GISUGO. Allow notifications for gisugo.com in your browser site settings, or clear site data, then tap Enable again.';
    }
    if (enableBtn) {
      enableBtn.disabled = false;
      enableBtn.textContent = 'Enable on this phone';
    }
  } else {
    setNotifStatusEl(tokenEl, 'Not registered', 'is-warn');
    if (hintEl) hintEl.textContent = 'Tap Enable on this phone, then Allow when your browser asks.';
    if (enableBtn) {
      enableBtn.disabled = false;
      enableBtn.textContent = 'Enable on this phone';
    }
  }
}

function applyNotificationTypeToggleEnabledState() {
  const master = document.getElementById('notifPushEnabled');
  const enabled = !!(master && master.checked);
  document.querySelectorAll('.notif-type-toggle').forEach((input) => {
    input.disabled = !enabled;
  });
}

async function loadNotificationSettingsIntoForm() {
  const master = document.getElementById('notifPushEnabled');
  const defaultsOn = true;
  if (master) master.checked = defaultsOn;
  document.querySelectorAll('.notif-type-toggle').forEach((input) => {
    input.checked = defaultsOn;
  });

  try {
    const user = firebase?.auth?.()?.currentUser;
    if (!user) return;
    const db = typeof getFirestore === 'function' ? getFirestore() : firebase.firestore();
    const snap = await db.collection('users').doc(user.uid).get();
    const data = snap.exists ? (snap.data() || {}) : {};
    const settings = data.notificationSettings || data.notifications || {};
    const pushEnabled = !(
      settings.pushEnabled === false ||
      settings.pushNotifications === false ||
      settings.notificationsEnabled === false ||
      settings.allowPush === false
    );
    const disabled = Array.isArray(settings.disabledPushTypes)
      ? settings.disabledPushTypes.map((t) => String(t || '').toLowerCase())
      : (Array.isArray(settings.pushDisabledTypes)
        ? settings.pushDisabledTypes.map((t) => String(t || '').toLowerCase())
        : []);

    if (master) master.checked = pushEnabled;
    document.querySelectorAll('.notif-type-toggle').forEach((input) => {
      const type = String(input.getAttribute('data-push-type') || '').toLowerCase();
      input.checked = pushEnabled && !disabled.includes(type);
    });
  } catch (error) {
    console.warn('⚠️ Could not load notification settings:', error);
  }

  applyNotificationTypeToggleEnabledState();
  refreshNotificationDeviceStatus();
}

async function saveNotificationSettings() {
  const user = firebase?.auth?.()?.currentUser;
  if (!user) {
    alert('You must be logged in to save notification settings.');
    return;
  }
  const master = document.getElementById('notifPushEnabled');
  const pushEnabled = !!(master && master.checked);
  const disabledPushTypes = [];
  if (pushEnabled) {
    document.querySelectorAll('.notif-type-toggle').forEach((input) => {
      const type = String(input.getAttribute('data-push-type') || '').trim();
      if (type && !input.checked) disabledPushTypes.push(type);
    });
  } else {
    NOTIF_PUSH_TYPE_KEYS.forEach((type) => disabledPushTypes.push(type));
  }

  const saveBtn = document.getElementById('notificationSettingsSaveBtn');
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving…';
  }

  try {
    const db = typeof getFirestore === 'function' ? getFirestore() : firebase.firestore();
    await db.collection('users').doc(user.uid).set({
      notificationSettings: {
        pushEnabled,
        pushCriticalEnabled: true,
        disabledPushTypes,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }
    }, { merge: true });

    if (window.GisugoPushNotifications?.clearPreferenceCache) {
      window.GisugoPushNotifications.clearPreferenceCache(user.uid);
    }
    if (pushEnabled && Notification.permission === 'granted' && window.GisugoPushNotifications?.syncCurrentUserToken) {
      await window.GisugoPushNotifications.syncCurrentUserToken();
    }

    if (typeof showLinkModal === 'function') {
      showLinkModal('success', 'Saved', 'Notification preferences updated.');
    } else {
      alert('Notification preferences updated.');
    }
    closeNotificationSettingsOverlay();
  } catch (error) {
    console.error('❌ Failed saving notification settings:', error);
    alert('Could not save notification settings. Please try again.');
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save';
    }
  }
}

async function handleEnableNotificationsOnDevice() {
  const enableBtn = document.getElementById('notifEnableDeviceBtn');
  const hintEl = document.getElementById('notifDeviceHint');
  if (!window.GisugoPushNotifications?.enableFromSettings) {
    if (hintEl) hintEl.textContent = 'Push module not loaded. Reload the page and try again.';
    return;
  }
  if (enableBtn) {
    enableBtn.disabled = true;
    enableBtn.textContent = 'Working…';
  }
  try {
    const result = await window.GisugoPushNotifications.enableFromSettings();
    refreshNotificationDeviceStatus();
    if (result?.ok) {
      if (hintEl) hintEl.textContent = 'Phone delivery ready on this device.';
      return;
    }
    if (result?.reason === 'permission_blocked' || result?.permission === 'denied') {
      if (hintEl) {
        hintEl.textContent = 'This browser still has GISUGO notifications blocked. Allow notifications for gisugo.com in site settings, or clear site data, then try again.';
      }
      return;
    }
    if (result?.reason === 'disabled_by_account_settings') {
      if (hintEl) hintEl.textContent = 'Turn on Phone push alerts below, Save, then Enable on this phone again.';
      return;
    }
    if (hintEl) hintEl.textContent = 'Could not enable on this phone yet. Try Allow if your browser asks, then tap again.';
  } catch (error) {
    console.warn('⚠️ Enable on device failed:', error);
    if (hintEl) hintEl.textContent = 'Enable failed. Reload and try again.';
  } finally {
    refreshNotificationDeviceStatus();
  }
}

function openNotificationSettingsOverlay() {
  const accountOverlay = document.getElementById('accountOverlay');
  if (accountOverlay) {
    accountOverlay.classList.remove('active');
  }
  document.body.style.overflow = '';

  setTimeout(() => {
    const overlay = getNotificationSettingsOverlay();
    if (!overlay) return;
    loadNotificationSettingsIntoForm();
    overlay.classList.add('show');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }, 150);
}

function closeNotificationSettingsOverlay() {
  const overlay = getNotificationSettingsOverlay();
  if (overlay) {
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden', 'true');
  }
  document.body.style.overflow = '';

  // Return to Account Settings
  setTimeout(() => {
    const accountOverlay = document.getElementById('accountOverlay');
    if (accountOverlay && typeof openAccountSettingsIfOwner === 'function') {
      openAccountSettingsIfOwner();
    } else if (accountOverlay) {
      accountOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }, 120);
}

function initNotificationSettingsHandlers() {
  const overlay = getNotificationSettingsOverlay();
  if (!overlay || overlay.dataset.handlersBound === 'true') return;
  overlay.dataset.handlersBound = 'true';

  const closeBtn = document.getElementById('notificationSettingsCloseBtn');
  const cancelBtn = document.getElementById('notificationSettingsCancelBtn');
  const saveBtn = document.getElementById('notificationSettingsSaveBtn');
  const enableBtn = document.getElementById('notifEnableDeviceBtn');
  const master = document.getElementById('notifPushEnabled');

  if (closeBtn) closeBtn.addEventListener('click', closeNotificationSettingsOverlay);
  if (cancelBtn) cancelBtn.addEventListener('click', closeNotificationSettingsOverlay);
  if (saveBtn) saveBtn.addEventListener('click', () => { void saveNotificationSettings(); });
  if (enableBtn) enableBtn.addEventListener('click', () => { void handleEnableNotificationsOnDevice(); });
  if (master) {
    master.addEventListener('change', () => {
      applyNotificationTypeToggleEnabledState();
      if (!master.checked) {
        document.querySelectorAll('.notif-type-toggle').forEach((input) => {
          input.checked = false;
        });
      } else {
        document.querySelectorAll('.notif-type-toggle').forEach((input) => {
          input.checked = true;
        });
      }
    });
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeNotificationSettingsOverlay();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNotificationSettingsHandlers();
});

// ===== EDIT PROFILE OVERLAY FUNCTIONALITY =====
function openEditProfileOverlay() {
  // First close the account overlay (uses 'active' class, not 'show')
  const accountOverlay = document.getElementById('accountOverlay');
  if (accountOverlay) {
    accountOverlay.classList.remove('active');
    // Don't use inline display:none - it persists and breaks reopening
  }
  document.body.style.overflow = ''; // Restore scrolling temporarily
  
  // Then open the edit profile overlay after a brief delay
  setTimeout(() => {
    const overlay = document.getElementById('editProfileOverlay');
    if (overlay) {
      // Populate form with current user data
      populateEditProfileForm();
      // Update login methods UI to show linked providers
      if (typeof updateLoginMethodsUI === 'function') {
        updateLoginMethodsUI();
      }
      if (typeof updateLocationShareToggleUI === 'function') {
        updateLocationShareToggleUI();
      }
      overlay.classList.add('show');
      document.body.style.overflow = 'hidden'; // Prevent scrolling
    }
  }, 150);
}

function closeEditProfileOverlay() {
  console.log('closeEditProfileOverlay called');
  const overlay = document.getElementById('editProfileOverlay');
  if (overlay) {
    overlay.classList.remove('show');
    document.body.style.overflow = ''; // Restore scrolling
    console.log('Edit profile overlay closed');
  }
}

// Make closeEditProfileOverlay globally accessible
window.closeEditProfileOverlay = closeEditProfileOverlay;

// ── "Share My Location" toggle (retroactive opt-in for whoever skipped it at
// signup, or wants to turn it off/on later). See docs/
// ADMIN_DASHBOARD_ARCHITECTURE_STUDY.md (Regional Distribution, resolved
// 2026-07-27) and functions/index.js submitSignupLocation.
let locationShareToggleWired = false;

async function updateLocationShareToggleUI() {
  const toggle = document.getElementById('locationShareToggle');
  const desc = document.getElementById('locationShareToggleDesc');
  if (!toggle) return;

  if (typeof firebase === 'undefined' || !firebase.auth || !firebase.auth().currentUser) return;
  const uid = firebase.auth().currentUser.uid;

  if (typeof getLocationShareState === 'function') {
    const state = await getLocationShareState(uid);
    toggle.checked = !!state.locationShared;
    if (desc) {
      desc.textContent = state.locationShared && state.locationRegion
        ? `Currently sharing: ${state.locationRegion}`
        : 'Used for accuracy in local listings and community insights';
    }
  }

  if (!locationShareToggleWired) {
    locationShareToggleWired = true;
    toggle.addEventListener('change', handleLocationShareToggleChange);
  }
}

async function handleLocationShareToggleChange(event) {
  const toggle = event.target;
  const desc = document.getElementById('locationShareToggleDesc');

  if (toggle.checked) {
    toggle.disabled = true;
    if (desc) desc.textContent = 'Getting location...';

    if (typeof requestAndSubmitDeviceLocation !== 'function') {
      toggle.checked = false;
      toggle.disabled = false;
      return;
    }

    const result = await requestAndSubmitDeviceLocation();
    toggle.disabled = false;

    if (result.success) {
      if (desc) desc.textContent = `Currently sharing: ${result.region}`;
    } else {
      // Permission denied or unavailable -- revert the toggle, don't leave
      // it showing "on" for something that didn't actually happen. Actual
      // reason is always logged to console (see requestAndSubmitDeviceLocation
      // in firebase-auth.js) -- surface a plain-language hint here too so a
      // real user isn't left guessing why it snapped back off.
      toggle.checked = false;
      if (desc) {
        desc.textContent = result.reason === 'denied'
          ? "Location blocked by your browser. Check this site's permissions and try again."
          : 'Could not save your location. Please try again.';
      }
    }
  } else {
    toggle.disabled = true;
    if (typeof disableLocationSharing === 'function' && firebase.auth().currentUser) {
      await disableLocationSharing(firebase.auth().currentUser.uid);
    }
    toggle.disabled = false;
    if (desc) desc.textContent = 'Used for accuracy in local listings and community insights';
  }
}

// ── Phone helpers (mirror sign-up.js so the stored E.164 format stays consistent) ──
const EDIT_PHONE_COUNTRY_CODES = ['+971', '+63', '+44', '+61', '+81', '+82', '+65', '+60', '+66', '+84', '+62', '+49', '+33', '+86', '+91', '+1'];

// Split a stored "+639123456789" back into { code, digits } for the form fields.
function parseStoredPhoneNumber(stored) {
  const s = String(stored || '').trim();
  if (!s) return { code: '+63', digits: '' };
  const codes = EDIT_PHONE_COUNTRY_CODES.slice().sort((a, b) => b.length - a.length);
  for (const code of codes) {
    if (s.startsWith(code)) {
      return { code, digits: s.slice(code.length).replace(/\D/g, '') };
    }
  }
  return { code: '+63', digits: s.replace(/\D/g, '') };
}

// Phone on file when the edit form was opened — compared at save time so the
// phone+password login credential is re-pointed only on a REAL number change.
let editProfileLoadedPhone = '';

// Rebuild the stored E.164-ish string from the edit form's country code + digits.
function buildEditPhoneNumber() {
  const code = document.getElementById('editPhoneCountry')?.value || '+63';
  let digits = String(document.getElementById('editPhone')?.value || '').replace(/\D/g, '');
  if (code === '+63' && digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits ? `${code}${digits}` : '';
}

// Format-only validation (no SMS). PH expects a 10-digit mobile starting with 9.
function isValidEditPhone(value, code = '+63') {
  let digits = String(value || '').replace(/\D/g, '');
  if (!digits) return false;
  if (code === '+63') {
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
    return digits.length === 10 && digits.startsWith('9');
  }
  return digits.length >= 7 && digits.length <= 15;
}

function populateEditProfileForm() {
  const profile = window.currentUserProfile;
  console.log('Populating edit profile form with:', profile);
  if (!profile) {
    console.warn('No profile data available');
    return;
  }

  // Basic Info
  const firstNameInput = document.getElementById('editFirstName');
  const lastNameInput = document.getElementById('editLastName');
  const dobInput = document.getElementById('editDateOfBirth');
  const educationSelect = document.getElementById('editEducation');
  const aboutMeTextarea = document.getElementById('editAboutMe');
  const photoPreview = document.getElementById('editProfilePhotoPreview');

  // Parse fullName into first and last name
  if (profile.fullName) {
    const nameParts = profile.fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    if (firstNameInput) firstNameInput.value = firstName;
    if (lastNameInput) lastNameInput.value = lastName;
  } else {
    // Check for separate firstName/lastName fields
    if (firstNameInput && profile.firstName) firstNameInput.value = profile.firstName;
    if (lastNameInput && profile.lastName) lastNameInput.value = profile.lastName;
  }

  // 🔒 Names are admin-locked after signup (changes require approval). Lock the fields
  // once a name has been entered so users can't edit into the block; brand-new /
  // nameless profiles stay editable.
  const hasEnteredName = !!(
    (profile.fullName && profile.fullName.trim()) ||
    (profile.firstName && profile.firstName.trim()) ||
    (profile.lastName && profile.lastName.trim())
  );
  [firstNameInput, lastNameInput].forEach((input) => {
    if (!input) return;
    input.readOnly = hasEnteredName;
    input.title = hasEnteredName ? 'Name is locked. Contact support to request a change.' : '';
    input.style.opacity = hasEnteredName ? '0.6' : '';
    input.style.cursor = hasEnteredName ? 'not-allowed' : '';
  });
  
  if (dobInput && profile.dateOfBirth) {
    dobInput.value = profile.dateOfBirth;
  }
  if (educationSelect && profile.educationLevel) {
    educationSelect.value = profile.educationLevel;
  }

  // Phone number (contact field) lives in owner-only private storage, not the
  // public profile doc. Fetch it, then split the stored E.164 into code + digits.
  const phoneInput = document.getElementById('editPhone');
  const phoneCountrySelect = document.getElementById('editPhoneCountry');
  if (phoneInput && phoneCountrySelect && typeof getPrivatePhone === 'function') {
    const uid = (typeof getCurrentUserId === 'function') ? getCurrentUserId() : null;
    if (uid) {
      getPrivatePhone(uid).then((stored) => {
        editProfileLoadedPhone = stored || '';
        const parsed = parseStoredPhoneNumber(stored);
        phoneCountrySelect.value = parsed.code;
        // If the stored code isn't one of the options, keep default and full digits.
        if (phoneCountrySelect.value !== parsed.code) phoneCountrySelect.value = '+63';
        phoneInput.value = parsed.digits;
      }).catch(() => {});
    }
    if (phoneInput.dataset.intlSmsWarn !== '1') {
      phoneInput.dataset.intlSmsWarn = '1';
      let warnedPhoneKey = '';
      phoneInput.addEventListener('blur', () => {
        if (typeof currentUserUsesPhonePassword !== 'function' || !currentUserUsesPhonePassword()) return;
        const code = phoneCountrySelect.value || '+63';
        if (typeof needsInternationalPhoneSms !== 'function' || !needsInternationalPhoneSms(code)) return;
        const nextPhone = buildEditPhoneNumber();
        if (!nextPhone || nextPhone === editProfileLoadedPhone) return;
        if (nextPhone === warnedPhoneKey) return;
        warnedPhoneKey = nextPhone;
        if (typeof showLinkModal === 'function') {
          showLinkModal('warning', 'Check phone number carefully', 'A verification code will be sent by SMS.');
        }
      });
    }
  }
  if (aboutMeTextarea && profile.userSummary) {
    aboutMeTextarea.value = profile.userSummary;
    updateCharCount();
  }
  if (photoPreview) {
    const photoSrc = profile.profilePhoto || profile.profileImage;
    const photoPlaceholder = document.getElementById('editPhotoPlaceholder');
    
    if (photoSrc) {
      photoPreview.src = photoSrc;
      photoPreview.style.display = 'block';
      if (photoPlaceholder) photoPlaceholder.style.display = 'none';
    } else {
      photoPreview.style.display = 'none';
      if (photoPlaceholder) photoPlaceholder.style.display = 'flex';
    }
  }


  // Social Media usernames (extracted from URLs)
  const facebookInput = document.getElementById('editFacebook');
  const instagramInput = document.getElementById('editInstagram');
  const linkedinInput = document.getElementById('editLinkedIn');

  // Helper to extract username from URL
  const extractUsername = (url, platform) => {
    if (!url || !url.startsWith('http') || url.includes('/icons/')) return '';
    
    try {
      // Handle different URL patterns
      if (platform === 'facebook') {
        // facebook.com/username or facebook.com/profile.php?id=xxx
        const match = url.match(/facebook\.com\/([^/?]+)/);
        return match ? match[1] : '';
      } else if (platform === 'instagram') {
        // instagram.com/username
        const match = url.match(/instagram\.com\/([^/?]+)/);
        return match ? match[1] : '';
      } else if (platform === 'linkedin') {
        // linkedin.com/in/username
        const match = url.match(/linkedin\.com\/in\/([^/?]+)/);
        return match ? match[1] : '';
      }
    } catch (e) {
      return '';
    }
    return '';
  };

  if (facebookInput) {
    const fbUrl = profile.socialUrls?.facebook || profile.socialMedia?.facebook;
    facebookInput.value = extractUsername(fbUrl, 'facebook');
  }
  if (instagramInput) {
    const igUrl = profile.socialUrls?.instagram || profile.socialMedia?.instagram;
    instagramInput.value = extractUsername(igUrl, 'instagram');
  }
  if (linkedinInput) {
    const liUrl = profile.socialUrls?.linkedin || profile.socialMedia?.linkedin;
    linkedinInput.value = extractUsername(liUrl, 'linkedin');
  }
}

function updateAccountFaceVerificationControls(profile) {
  const statusElement = document.getElementById('accountFaceVerificationStatus');
  const actionButton = document.getElementById('accountFaceVerificationBtn');
  if (!statusElement || !actionButton) return;

  const isFaceVerified = !!(profile?.verification?.faceVerified);
  statusElement.textContent = isFaceVerified ? 'FACE VERIFIED' : 'UNVERIFIED';
  statusElement.classList.toggle('verified', isFaceVerified);
  statusElement.classList.toggle('unverified', !isFaceVerified);
  actionButton.textContent = isFaceVerified ? 'Re-record Video' : 'Verify Now';
}

const accountFaceVerificationBtn = document.getElementById('accountFaceVerificationBtn');
if (accountFaceVerificationBtn) {
  accountFaceVerificationBtn.addEventListener('click', function() {
    const accountOverlay = document.getElementById('accountOverlay');
    if (accountOverlay) accountOverlay.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => openFaceVerificationEntryPoint(), 140);
  });
}

function updateCharCount() {
  const textarea = document.getElementById('editAboutMe');
  const charCount = document.getElementById('aboutMeCharCount');
  if (textarea && charCount) {
    charCount.textContent = textarea.value.length;
  }
}

function initializeEditProfileOverlay() {
  const overlay = document.getElementById('editProfileOverlay');
  const closeBtn = document.getElementById('editProfileCloseBtn');
  const cancelBtn = document.getElementById('editProfileCancelBtn');
  const form = document.getElementById('editProfileForm');
  const aboutMeTextarea = document.getElementById('editAboutMe');
  const photoInput = document.getElementById('editProfilePhotoInput');
  const firstNameInput = document.getElementById('editFirstName');
  const lastNameInput = document.getElementById('editLastName');
  const facebookInput = document.getElementById('editFacebook');
  const instagramInput = document.getElementById('editInstagram');
  const linkedInInput = document.getElementById('editLinkedIn');

  // Close button
  if (closeBtn) {
    closeBtn.addEventListener('click', closeEditProfileOverlay);
  }

  // Cancel button
  if (cancelBtn) {
    cancelBtn.addEventListener('click', closeEditProfileOverlay);
  }

  // Close on overlay background click
  if (overlay) {
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) {
        closeEditProfileOverlay();
      }
    });
  }

  // Character count for About Me
  if (aboutMeTextarea) {
    aboutMeTextarea.addEventListener('input', updateCharCount);
    // Set max length
    aboutMeTextarea.maxLength = 500;
  }

  blockUnsupportedCharsForInput(firstNameInput);
  blockUnsupportedCharsForInput(lastNameInput);
  blockUnsupportedCharsForInput(aboutMeTextarea);
  blockUnsupportedCharsForInput(facebookInput);
  blockUnsupportedCharsForInput(instagramInput);
  blockUnsupportedCharsForInput(linkedInInput);

  // Photo upload preview
  if (photoInput) {
    photoInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
          const preview = document.getElementById('editProfilePhotoPreview');
          const placeholder = document.getElementById('editPhotoPlaceholder');
          
          if (preview) {
            preview.src = e.target.result;
            preview.style.display = 'block';
          }
          
          if (placeholder) {
            placeholder.style.display = 'none';
          }
          
          // ===== MEMORY CLEANUP =====
          reader.onload = null;
          reader.onerror = null;
        };
        reader.onerror = function() {
          console.error('Failed to read profile photo file');
          reader.onload = null;
          reader.onerror = null;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Form submission
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      saveProfileChanges();
    });
  }
}

async function saveProfileChanges() {
  console.log('🚀 saveProfileChanges() called!');
  
  // Show saving modal
  showSavingModal();
  
  const profile = window.currentUserProfile;
  
  // Get form values
  const firstName = document.getElementById('editFirstName')?.value?.trim() || '';
  const lastName = document.getElementById('editLastName')?.value?.trim() || '';
  const dob = document.getElementById('editDateOfBirth')?.value;
  const education = document.getElementById('editEducation')?.value;
  const aboutMe = document.getElementById('editAboutMe')?.value;
  const phoneCountry = document.getElementById('editPhoneCountry')?.value || '+63';
  const phoneRaw = document.getElementById('editPhone')?.value?.trim() || '';
  // Get usernames and build full URLs
  const facebookUsername = document.getElementById('editFacebook')?.value?.trim() || '';
  const instagramUsername = document.getElementById('editInstagram')?.value?.trim() || '';
  const linkedinUsername = document.getElementById('editLinkedIn')?.value?.trim() || '';

  if (
    hasUnsupportedTextChars(firstName) ||
    hasUnsupportedTextChars(lastName) ||
    hasUnsupportedTextChars(aboutMe) ||
    hasUnsupportedTextChars(facebookUsername) ||
    hasUnsupportedTextChars(instagramUsername) ||
    hasUnsupportedTextChars(linkedinUsername)
  ) {
    hideSavingModal();
    showInputGuideHint('Only letters, numbers, emojis, spaces, and basic punctuation are allowed.');
    return;
  }

  // Validate phone format only when something is entered (not forced, so existing
  // accounts editing other fields aren't blocked). Stored as E.164 like signup.
  if (phoneRaw && !isValidEditPhone(phoneRaw, phoneCountry)) {
    hideSavingModal();
    showInputGuideHint(phoneCountry === '+63'
      ? 'Enter a valid Philippine mobile number (e.g. 9123456789).'
      : 'Enter a valid phone number.');
    return;
  }
  const phoneNumber = buildEditPhoneNumber();
  
  // Build full URLs from usernames
  const facebook = facebookUsername ? `https://facebook.com/${facebookUsername}` : '';
  const instagram = instagramUsername ? `https://instagram.com/${instagramUsername}` : '';
  const linkedin = linkedinUsername ? `https://linkedin.com/in/${linkedinUsername}` : '';

  // Combine first and last name
  const fullName = `${firstName} ${lastName}`.trim();

  // Get profile photo if changed
  const photoPreview = document.getElementById('editProfilePhotoPreview');
  const mainProfilePhoto = document.getElementById('profilePhoto');
  let newPhotoUrl = null;
  let photoChanged = false;
  
  if (photoPreview && mainProfilePhoto && photoPreview.src !== mainProfilePhoto.src) {
    photoChanged = true;
    // We'll upload to Firebase Storage below
  }

  // Update profile object
  if (profile) {
    profile.fullName = fullName;
    profile.firstName = firstName;
    profile.lastName = lastName;
    profile.dateOfBirth = dob;
    profile.educationLevel = education;
    profile.userSummary = aboutMe;
    // Phone is kept in private storage; hold it in memory but never on the public doc.
    profile.phoneNumber = phoneNumber;
    if (newPhotoUrl) {
      profile.profilePhoto = newPhotoUrl;
    }
    
    // Store social URLs separately from icon paths
    profile.socialUrls = {
      facebook: facebook || null,
      instagram: instagram || null,
      linkedin: linkedin || null
    };
  }

  // 🔥 SAVE TO FIRESTORE
  const userId = getCurrentUserId();
  if (userId && typeof updateUserProfile === 'function') {
    try {
      console.log('🔥 Saving profile to Firestore...');
      
      const updates = {
        fullName,
        dateOfBirth: dob,
        educationLevel: education,
        userSummary: aboutMe,
        // Purge any legacy phone from the public doc; the real value goes to
        // owner-only private storage via savePrivatePhone below.
        phoneNumber: firebase.firestore.FieldValue.delete(),
        socialUrls: {
          facebook: facebook || null,
          instagram: instagram || null,
          linkedin: linkedin || null
        }
      };
      
      // Upload photo to Firebase Storage if changed
      const oldPhotoUrl = profile.profilePhoto; // Store before upload
      
      if (photoChanged && photoPreview) {
        console.log('📤 Uploading profile photo to Firebase Storage...');
        
        // Convert data URL back to file for upload
        if (typeof uploadProfilePhoto === 'function' && typeof dataUrlToFile === 'function') {
          try {
            // ═══════════════════════════════════════════════════════════════
            // UPLOAD NEW PHOTO FIRST (don't touch old yet)
            // ═══════════════════════════════════════════════════════════════
            const photoFile = dataUrlToFile(photoPreview.src, `profile_${userId}.jpg`);
            const uploadResult = await uploadProfilePhoto(userId, photoFile);
            
            if (!uploadResult.success) {
              // Upload failed - abort operation
              console.error('❌ Photo upload failed:', uploadResult.errors);
              throw new Error('Photo upload failed');
            }
            
              newPhotoUrl = uploadResult.url;
              updates.profilePhoto = newPhotoUrl;
              console.log('✅ Photo uploaded to Storage:', newPhotoUrl.substring(0, 50) + '...');
            
          } catch (uploadError) {
            console.error('❌ Photo upload error:', uploadError);
            alert('Failed to upload photo. Please try again.');
            hideSavingModal();
            return; // Abort - keep old photo
          }
        } else {
          // Storage functions not available - offline mode
          console.warn('⚠️ Storage not available, operation aborted');
          alert('Photo upload requires internet connection.');
          hideSavingModal();
          return;
        }
      }
      
      if (
        phoneNumber &&
        phoneNumber !== editProfileLoadedPhone &&
        typeof currentUserUsesPhonePassword === 'function' &&
        currentUserUsesPhonePassword() &&
        typeof needsInternationalPhoneSms === 'function' &&
        needsInternationalPhoneSms(phoneCountry) &&
        typeof promptInternationalPhoneSms === 'function'
      ) {
        hideSavingModal();
        const verified = await promptInternationalPhoneSms(phoneNumber, {
          title: 'Verify your phone',
          body: 'Enter the 6-digit code sent to your phone.',
          confirm: 'Verify',
          resend: 'Resend code',
          cancel: 'Cancel',
          cancelled: 'Phone verification cancelled.',
          wait: 'Wait before requesting another code.',
          resent: 'A new code was sent.'
        });
        if (!verified || !verified.success) {
          if (!verified || !verified.cancelled) {
            const failMsg = (verified && verified.message) || 'Phone verification failed.';
            if (typeof showLinkModal === 'function') showLinkModal('warning', 'Phone not saved', failMsg);
            else alert(failMsg);
          }
          return;
        }
        showSavingModal();
      }

      if (typeof savePrivatePhone === 'function') {
        const phoneResult = await savePrivatePhone(userId, phoneNumber);
        if (!phoneResult || phoneResult.success === false) {
          hideSavingModal();
          const phoneMsg = (phoneResult && phoneResult.message) || 'This phone number cannot be used.';
          if (typeof showLinkModal === 'function') {
            showLinkModal('warning', 'Phone not saved', phoneMsg);
          } else {
            alert(phoneMsg);
          }
          return;
        }
      }

      const result = await updateUserProfile(userId, updates);
      
      if (result.success) {
        console.log('✅ Profile saved to Firestore!');

        if (typeof savePrivatePhone === 'function') {
          if (phoneNumber !== editProfileLoadedPhone && typeof syncPhonePasswordOnPhoneChange === 'function') {
            // Number actually changed: re-point the phone+password login
            // credential at the new number (no-op for accounts without one).
            try {
              const syncResult = await syncPhonePasswordOnPhoneChange(phoneNumber);
              if (syncResult && syncResult.success === false) {
                console.warn('⚠️ Phone login sync failed:', syncResult.code, syncResult.message);
                if (typeof showLinkModal === 'function' && syncResult.message) {
                  showLinkModal('warning', 'Login Still On Old Number', syncResult.message);
                }
              } else if (syncResult && syncResult.success && !syncResult.skipped && !syncResult.unchanged) {
                console.log('✅ Phone login moved to new number');
                if (typeof updateLoginMethodsUI === 'function') updateLoginMethodsUI();
                if (typeof showLinkModal === 'function') {
                  showLinkModal('success', 'Phone Login Updated', 'Your phone & password login now uses your NEW number. Your password is the same.');
                }
              }
            } catch (syncError) {
              console.warn('⚠️ Phone login sync error:', syncError);
            }
            editProfileLoadedPhone = phoneNumber;
          }
        }
        
        // ═══════════════════════════════════════════════════════════════
        // DELETE OLD PHOTO (LAST - after everything else succeeds)
        // ═══════════════════════════════════════════════════════════════
        if (photoChanged && oldPhotoUrl && oldPhotoUrl.includes('firebasestorage')) {
          if (typeof deletePhotoFromStorageUrl === 'function') {
            console.log('🗑️ Deleting old profile photo...');
            const deleteResult = await deletePhotoFromStorageUrl(oldPhotoUrl);
            
            if (deleteResult.success) {
              console.log('✅ Old profile photo cleaned up');
            } else {
              console.error('⚠️ Old photo deletion failed (orphaned):', deleteResult.message);
              // TODO: Track orphan in Firestore
            }
          }
        }
      } else {
        console.error('❌ Failed to save to Firestore:', result.message);
        hideSavingModal();
        
        // Show specific error for name-locked users
        if (result.code === 'NAME_CHANGE_LOCKED') {
          alert('🔒 Name Change Requires Approval\n\n' + result.message + '\n\nThis protects the trust and safety of the GISUGO community.');
        } else {
          alert('Failed to save profile: ' + result.message);
        }
        return; // Don't update UI if save failed
        // TODO: If we uploaded new photo but Firestore failed, track as orphan
      }
    } catch (error) {
      console.error('❌ Error saving to Firestore:', error);
    }
  } else {
    console.log('⚠️ No user ID or updateUserProfile not available - changes saved locally only');
  }

  // Update displayed profile info - FORCE DOM UPDATES
  console.log('🔄 Updating DOM elements...');
  
  // Update full name
  const fullNameElement = document.querySelector('.full-name');
  if (fullNameElement) {
    fullNameElement.textContent = fullName || 'No Name';
    fullNameElement.title = fullName || 'No Name';
    adjustProfileNameSize();
    console.log('✅ Updated full name to:', fullName);
  }

  // Update About Me / User Summary
  const userSummaryElement = document.getElementById('userSummary');
  if (userSummaryElement) {
    userSummaryElement.textContent = aboutMe || '';
    console.log('✅ Updated user summary');
  }

  // Update profile photo if changed
  if (newPhotoUrl && mainProfilePhoto) {
    mainProfilePhoto.classList.remove('loaded');
    mainProfilePhoto.src = newPhotoUrl;
    // The onload handler in HTML will add 'loaded' class
    console.log('✅ Updated profile photo');
  }

  console.log('✅ Profile changes saved:', {
    fullName, dob, education, aboutMe: aboutMe?.substring(0, 50) + '...'
  });

  // Hide saving modal and close overlay
  // Update social links (make icons clickable)
  updateSocialLinks(profile);
  
  hideSavingModal();
  closeEditProfileOverlay();
  
  console.log('✅ Profile updated successfully!');
}

/**
 * Show saving modal with spinner
 */
function showSavingModal() {
  let modal = document.getElementById('savingModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'savingModal';
    modal.innerHTML = `
      <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; 
                  background: rgba(0, 0, 0, 0.85); z-index: 99999;
                  display: flex; align-items: center; justify-content: center;">
        <div style="background: linear-gradient(160deg, #2d3748 0%, #1f2937 100%);
                    border-radius: 20px; padding: 40px 56px; text-align: center;
                    border: 2px solid rgba(16, 185, 129, 0.4);
                    box-shadow: 0 25px 80px rgba(0, 0, 0, 0.6), 0 0 60px rgba(16, 185, 129, 0.15);">
          
          <!-- Animated Emoji Row -->
          <div style="font-size: 40px; margin-bottom: 20px; display: flex; justify-content: center; gap: 16px;">
            <span style="animation: bounce 0.6s ease-in-out infinite; animation-delay: 0s;">💾</span>
            <span style="animation: bounce 0.6s ease-in-out infinite; animation-delay: 0.2s;">✨</span>
            <span style="animation: bounce 0.6s ease-in-out infinite; animation-delay: 0.4s;">🚀</span>
          </div>
          
          <!-- Spinner -->
          <div style="width: 56px; height: 56px; border: 4px solid rgba(16, 185, 129, 0.2); 
                      border-top-color: #10b981; border-radius: 50%; 
                      animation: spin 0.8s linear infinite; margin: 0 auto 20px;"></div>
          
          <div style="color: #10b981; font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">
            Saving Your Profile
          </div>
          <div style="color: #9ca3af; font-size: 15px; margin-top: 10px;">
            Making you look awesome! ✨
          </div>
        </div>
      </div>
      <style>
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }
      </style>
    `;
    document.body.appendChild(modal);
  }
  modal.style.display = 'block';
}

/**
 * Hide saving modal
 */
function hideSavingModal() {
  const modal = document.getElementById('savingModal');
  if (modal) {
    modal.style.display = 'none';
  }
}

// Make saveProfileChanges globally accessible
window.saveProfileChanges = saveProfileChanges;

// ===== USER AUTHENTICATION & VERIFICATION LOGIC =====

// Check if user is currently logged in
function isUserLoggedIn() {
  // Check Firebase Auth first (for production) - with try-catch for uninitialized Firebase
  try {
    if (typeof firebase !== 'undefined' && firebase.auth) {
      const currentUser = firebase.auth().currentUser;
      if (currentUser) {
        return true;
      }
    }
  } catch (e) {
    // Firebase not initialized - continue to fallback checks
    console.log('📋 Firebase not connected, using fallback auth check');
  }
  
  // No authenticated Firebase user -> fall back to session check.
  // (Demo "always logged in" bypass removed 2026-06-18; reports honest auth state now.)
  const sessionUser = sessionStorage.getItem('currentUserId');
  return sessionUser !== null && sessionUser !== 'undefined';
}

// Check if current user is viewing their own profile
function isOwnProfile() {
  // Get current authenticated user ID
  const currentUserId = getCurrentUserId();
  if (!currentUserId) {
    return false; // Not logged in
  }
  
  // Get profile user ID from URL or loaded profile
  const profileUserId = getProfileUserId();
  
  // Compare IDs
  return currentUserId === profileUserId;
}

/**
 * Get the user ID of the profile being viewed
 * Reads from URL parameter or falls back to current user
 */
function getProfileUserId() {
  // Check URL parameter first
  const urlParams = new URLSearchParams(window.location.search);
  const urlUserId = urlParams.get('userId');
  
  if (urlUserId) {
    return urlUserId;
  }
  
  // Check if profile is already loaded
  if (window.currentUserProfile && window.currentUserProfile.userId) {
    return window.currentUserProfile.userId;
  }
  
  // Fall back to current user (viewing own profile)
  return getCurrentUserId();
}

// Check if user has any verification status
function hasVerificationStatus(userProfile) {
  if (!userProfile || !userProfile.verification) {
    return false;
  }
  
  return userProfile.verification.businessVerified || userProfile.verification.proVerified || userProfile.verification.faceVerified;
}

// Get current user ID (enhanced from existing logic)
function getCurrentUserId() {
  // Check Firebase Auth first (with try-catch for uninitialized Firebase)
  try {
    if (typeof firebase !== 'undefined' && firebase.auth) {
      const currentUser = firebase.auth().currentUser;
      if (currentUser) {
        return currentUser.uid;
      }
    }
  } catch (e) {
    // Firebase not initialized yet.
    return null;
  }
  
  return null;
}

// ===== ACCOUNT SETTINGS ACCESS CONTROL =====
// FIREBASE TODO: This function guards all entry points to Account Settings
// Only the profile owner (logged-in user viewing their own profile) can access Account Settings
function openAccountSettingsIfOwner() {
  const viewingOwnProfile = isUserLoggedIn() && isOwnProfile();
  if (viewingOwnProfile) {
    const accountOverlay = document.getElementById('accountOverlay');
    if (accountOverlay) {
      accountOverlay.classList.add('active');
      console.log('✅ Account Settings opened for profile owner');
    }
    return;
  }

  // Visitor behavior: open profile trust modal from avatar click.
  const isFaceVerified = !!(window.currentUserProfile?.verification?.faceVerified);
  if (isFaceVerified) {
    openFacePrestigeOverlay();
    console.log('🎥 Opened Face Verified modal from visitor avatar click');
    return;
  }

  openNotVerifiedOverlay();
  console.log('🌱 Opened Not Verified modal from visitor avatar click');
}

// Make globally accessible for onclick handlers
window.openAccountSettingsIfOwner = openAccountSettingsIfOwner;

// ===== LINKED LOGIN METHODS MANAGEMENT =====

/**
 * Update the login methods UI based on current user's linked providers
 */
function updateLoginMethodsUI() {
  try {
    if (typeof firebase === 'undefined' || !firebase.auth) {
      console.log('📋 Firebase not available for login methods check');
      return;
    }
    
    const user = firebase.auth().currentUser;
    if (!user) {
      console.log('📋 No user logged in for login methods check');
      return;
    }
    
    // ══════════════════════════════════════════════════════════════
    // DETAILED PROVIDER LOGGING - For debugging provider issues
    // ══════════════════════════════════════════════════════════════
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔐 PROVIDER STATUS CHECK');
    console.log('═══════════════════════════════════════════════════════');
    console.log('📌 User UID:', user.uid);
    console.log('📌 User Email:', user.email);
    console.log('📌 User Phone:', user.phoneNumber);
    console.log('📌 Provider Count:', user.providerData.length);
    
    // Log each provider in detail
    user.providerData.forEach((provider, index) => {
      console.log(`   Provider ${index + 1}:`, {
        providerId: provider.providerId,
        uid: provider.uid,
        email: provider.email,
        phoneNumber: provider.phoneNumber,
        displayName: provider.displayName
      });
    });
    
    // Get linked provider IDs
    const providerIds = user.providerData.map(p => p.providerId);
    console.log('🔗 Linked provider IDs:', providerIds);
    console.log('═══════════════════════════════════════════════════════');
    
    // Update Google
    const googleLinked = providerIds.includes('google.com');
    updateMethodUI('Google', googleLinked, user.providerData.find(p => p.providerId === 'google.com')?.email);
    
    // Update Facebook
    const facebookLinked = providerIds.includes('facebook.com');
    updateMethodUI('Facebook', facebookLinked, user.providerData.find(p => p.providerId === 'facebook.com')?.email);

    // Update Phone & Password: linked only when the password provider uses one
    // of our synthetic phone mailboxes (…@phone.gisugo.app). A legacy account
    // with a REAL email+password must not show as phone-linked.
    const phoneLinked = providerIds.includes('password') &&
      (typeof isSyntheticPhoneEmail === 'function' && isSyntheticPhoneEmail(user.email));
    updateMethodUI('Phone', phoneLinked, phoneLinked ? maskPhoneFromSyntheticEmail(user.email) : null);

  } catch (error) {
    console.error('Error updating login methods UI:', error);
  }
}

/**
 * Recover a masked phone from the synthetic login email for display,
 * e.g. "639171234567@phone.gisugo.app" → "+639•••••4567".
 */
function maskPhoneFromSyntheticEmail(email) {
  const digits = String(email || '').split('@')[0].replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length <= 7) return '+' + digits;
  return '+' + digits.slice(0, 3) + '•'.repeat(digits.length - 7) + digits.slice(-4);
}

/**
 * Update individual method UI
 */
function updateMethodUI(methodName, isLinked, detail) {
  const statusEl = document.getElementById(`${methodName.toLowerCase()}MethodStatus`);
  const btnEl = document.getElementById(`link${methodName}Btn`);
  const itemEl = document.getElementById(`loginMethod${methodName}`);
  
  if (statusEl) {
    if (isLinked) {
      statusEl.textContent = detail ? `Linked: ${detail}` : 'Linked ✓';
      statusEl.classList.add('linked');
    } else {
      statusEl.textContent = 'Not linked';
      statusEl.classList.remove('linked');
    }
  }
  
  if (btnEl) {
    if (isLinked) {
      btnEl.textContent = 'Linked';
      btnEl.classList.remove('login-method-link');
      btnEl.classList.add('login-method-linked');
      btnEl.disabled = true;
    } else {
      btnEl.textContent = 'Link';
      btnEl.classList.add('login-method-link');
      btnEl.classList.remove('login-method-linked');
      btnEl.disabled = false;
    }
  }
  
  if (itemEl) {
    if (isLinked) {
      itemEl.classList.add('linked');
    } else {
      itemEl.classList.remove('linked');
    }
  }
}

// ===== LINK MODAL FUNCTIONS =====

/**
 * Show the link result modal (success/error/info)
 */
function showLinkModal(type, title, message) {
  const overlay = document.getElementById('linkModalOverlay');
  const iconEl = document.getElementById('linkModalIcon');
  const titleEl = document.getElementById('linkModalTitle');
  const messageEl = document.getElementById('linkModalMessage');
  
  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };
  
  iconEl.textContent = icons[type] || icons.info;
  iconEl.className = `link-modal-icon ${type}`;
  titleEl.textContent = title;
  messageEl.textContent = message;
  
  overlay.classList.add('show');
}

function closeLinkModal() {
  document.getElementById('linkModalOverlay').classList.remove('show');
}

// Make modal functions globally accessible
window.showLinkModal = showLinkModal;
window.closeLinkModal = closeLinkModal;

// Initialize link modal event handlers (prevent click-through)
document.addEventListener('DOMContentLoaded', function() {
  // Stop propagation on modal containers to prevent click-through
  const modalContainers = document.querySelectorAll('.link-modal-container');
  modalContainers.forEach(container => {
    container.addEventListener('click', (e) => e.stopPropagation());
    container.addEventListener('mousedown', (e) => e.stopPropagation());
    container.addEventListener('touchstart', (e) => e.stopPropagation());
  });
  
  // Close modals when clicking overlay background
  const overlays = ['linkModalOverlay'];
  overlays.forEach(id => {
    const overlay = document.getElementById(id);
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('show');
        }
      });
    }
  });
});

/**
 * Link Google account to current user
 */
// Shared guard: a popup-based link/sign-in can only run one at a time. A second
// linkWithPopup() while one is still open triggers auth/cancelled-popup-request.
let authLinkInProgress = false;

async function linkGoogleAccount() {
  if (authLinkInProgress) return;
  try {
    if (typeof firebase === 'undefined' || !firebase.auth) {
      showLinkModal('error', 'Connection Error', 'Firebase not available. Please try again later.');
      return;
    }
    
    const user = firebase.auth().currentUser;
    if (!user) {
      showLinkModal('error', 'Not Logged In', 'Please log in first to link accounts.');
      return;
    }
    
    authLinkInProgress = true;
    
    // ══════════════════════════════════════════════════════════════
    // PRE-LINK LOGGING
    // ══════════════════════════════════════════════════════════════
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔗 LINKING GOOGLE - BEFORE');
    console.log('═══════════════════════════════════════════════════════');
    console.log('📌 User UID:', user.uid);
    console.log('📌 Current providers BEFORE link:', user.providerData.map(p => p.providerId));
    user.providerData.forEach((p, i) => {
      console.log(`   [${i}] ${p.providerId}: ${p.email || p.phoneNumber || 'no identifier'}`);
    });
    console.log('═══════════════════════════════════════════════════════');
    
    const provider = new firebase.auth.GoogleAuthProvider();
    const linkResult = await user.linkWithPopup(provider);
    
    // ══════════════════════════════════════════════════════════════
    // POST-LINK LOGGING
    // ══════════════════════════════════════════════════════════════
    console.log('═══════════════════════════════════════════════════════');
    console.log('🔗 LINKING GOOGLE - AFTER');
    console.log('═══════════════════════════════════════════════════════');
    console.log('📌 Link result user UID:', linkResult.user.uid);
    console.log('📌 Linked Google email:', linkResult.user.providerData.find(p => p.providerId === 'google.com')?.email);
    console.log('📌 Current providers AFTER link:', linkResult.user.providerData.map(p => p.providerId));
    linkResult.user.providerData.forEach((p, i) => {
      console.log(`   [${i}] ${p.providerId}: ${p.email || p.phoneNumber || 'no identifier'}`);
    });
    console.log('═══════════════════════════════════════════════════════');
    
    console.log('✅ Google account linked successfully!');
    showLinkModal('success', 'Google Linked!', 'Your Google account has been linked successfully. You can now sign in with Google.');
    updateLoginMethodsUI();
    
  } catch (error) {
    console.error('❌ Error linking Google:', error);
    if (error.code === 'auth/credential-already-in-use') {
      showLinkModal('error', 'Already In Use', 'This Google account is already linked to another GISUGO account.');
    } else if (error.code === 'auth/provider-already-linked') {
      showLinkModal('warning', 'Already Linked', 'A Google account is already linked to your profile.');
    } else if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
      // User closed the popup or double-triggered it; no error needed.
    } else {
      showLinkModal('error', 'Link Failed', error.message);
    }
  } finally {
    authLinkInProgress = false;
  }
}

/**
 * Link Facebook account to current user
 */
async function linkFacebookAccount() {
  if (authLinkInProgress) return;
  try {
    if (typeof firebase === 'undefined' || !firebase.auth) {
      showLinkModal('error', 'Connection Error', 'Firebase not available. Please try again later.');
      return;
    }
    
    const user = firebase.auth().currentUser;
    if (!user) {
      showLinkModal('error', 'Not Logged In', 'Please log in first to link accounts.');
      return;
    }
    
    authLinkInProgress = true;
    const provider = new firebase.auth.FacebookAuthProvider();
    await user.linkWithPopup(provider);
    
    console.log('✅ Facebook account linked successfully!');
    showLinkModal('success', 'Facebook Linked!', 'Your Facebook account has been linked successfully. You can now sign in with Facebook.');
    updateLoginMethodsUI();
    
  } catch (error) {
    console.error('❌ Error linking Facebook:', error);
    if (error.code === 'auth/credential-already-in-use') {
      showLinkModal('error', 'Already In Use', 'This Facebook account is already linked to another GISUGO account.');
    } else if (error.code === 'auth/provider-already-linked') {
      showLinkModal('warning', 'Already Linked', 'A Facebook account is already linked to your profile.');
    } else if (error.code === 'auth/operation-not-allowed') {
      showLinkModal('error', 'Not Enabled', 'Facebook sign-in is not enabled. Please contact support or enable it in Firebase Console.');
    } else if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
      // User closed the popup or double-triggered it; no error needed.
    } else {
      showLinkModal('error', 'Link Failed', error.message);
    }
  } finally {
    authLinkInProgress = false;
  }
}

// ===== PHONE + PASSWORD LINK MODAL =====

let phoneLinkBusy = false;

/**
 * Open the set-password modal for phone+password linking. The phone shown is
 * the PROFILE phone (read-only) — users change it via Edit Profile, not here.
 */
async function openPhoneLinkModal() {
  if (authLinkInProgress || phoneLinkBusy) return;
  try {
    if (typeof firebase === 'undefined' || !firebase.auth) {
      showLinkModal('error', 'Connection Error', 'Firebase not available. Please try again later.');
      return;
    }
    const user = firebase.auth().currentUser;
    if (!user) {
      showLinkModal('error', 'Not Logged In', 'Please log in first to link accounts.');
      return;
    }

    const providerIds = user.providerData.map(p => p.providerId);
    if (providerIds.includes('password')) {
      if (typeof isSyntheticPhoneEmail === 'function' && isSyntheticPhoneEmail(user.email)) {
        showLinkModal('warning', 'Already Linked', 'Phone & password login is already set up on this account.');
      } else {
        showLinkModal('warning', 'Password Already Set', 'This account already signs in with an email & password.');
      }
      return;
    }

    const stored = (typeof getPrivatePhone === 'function')
      ? await getPrivatePhone(user.uid)
      : '';
    if (!stored) {
      showLinkModal('info', 'Add Your Phone First', 'Enter your phone number in Edit Profile and save, then come back here to set a password.');
      return;
    }

    const phoneDisplay = document.getElementById('phoneLinkPhoneDisplay');
    const passwordInput = document.getElementById('phoneLinkPassword');
    const confirmInput = document.getElementById('phoneLinkPasswordConfirm');
    const errorEl = document.getElementById('phoneLinkError');
    if (phoneDisplay) phoneDisplay.value = stored;
    if (passwordInput) passwordInput.value = '';
    if (confirmInput) confirmInput.value = '';
    if (errorEl) { errorEl.style.display = 'none'; errorEl.textContent = ''; }

    document.getElementById('phoneLinkModalOverlay').classList.add('show');
  } catch (error) {
    console.error('❌ Error opening phone link modal:', error);
    showLinkModal('error', 'Something Went Wrong', 'Could not open the phone link form. Please try again.');
  }
}

function closePhoneLinkModal() {
  if (phoneLinkBusy) return;
  document.getElementById('phoneLinkModalOverlay').classList.remove('show');
}

function showPhoneLinkError(message) {
  const errorEl = document.getElementById('phoneLinkError');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
}

async function submitPhoneLink() {
  if (phoneLinkBusy) return;
  const password = document.getElementById('phoneLinkPassword')?.value || '';
  const confirm = document.getElementById('phoneLinkPasswordConfirm')?.value || '';

  if (password.length < 6) {
    showPhoneLinkError('Password must be at least 6 characters.');
    return;
  }
  if (password !== confirm) {
    showPhoneLinkError('Passwords do not match.');
    return;
  }
  if (typeof linkPhonePasswordToCurrentUser !== 'function') {
    showPhoneLinkError('Linking is unavailable right now. Please refresh and try again.');
    return;
  }

  const submitBtn = document.getElementById('phoneLinkSubmitBtn');
  phoneLinkBusy = true;
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Linking…'; }
  try {
    const result = await linkPhonePasswordToCurrentUser(password);
    if (result && result.success) {
      phoneLinkBusy = false;
      closePhoneLinkModal();
      showLinkModal('success', 'Phone & Password Linked!', 'You can now log in with your phone number and this password.');
      updateLoginMethodsUI();
    } else {
      showPhoneLinkError((result && result.message) || 'Could not set up phone & password login. Please try again.');
    }
  } catch (error) {
    console.error('❌ Phone link submit error:', error);
    showPhoneLinkError('Something went wrong. Please try again.');
  } finally {
    phoneLinkBusy = false;
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Set Password'; }
  }
}

// Close the phone-link modal on background click (matches linkModalOverlay,
// but never mid-link).
document.addEventListener('DOMContentLoaded', function() {
  const overlay = document.getElementById('phoneLinkModalOverlay');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closePhoneLinkModal();
    });
  }
});

// Make functions globally accessible
window.linkGoogleAccount = linkGoogleAccount;
window.linkFacebookAccount = linkFacebookAccount;
window.updateLoginMethodsUI = updateLoginMethodsUI;
window.openPhoneLinkModal = openPhoneLinkModal;
window.closePhoneLinkModal = closePhoneLinkModal;
window.submitPhoneLink = submitPhoneLink;

// Update badge and account button visibility based on auth and verification status
function updateBadgeVisibility(userProfile) {
  const businessVerifiedBadgeGrid = document.getElementById('businessVerifiedBadgeGrid');
  const proVerifiedBadgeGrid = document.getElementById('proVerifiedBadgeGrid');
  const faceVerifiedBadgeGrid = document.getElementById('faceVerifiedBadgeGrid');
  const newUserBadgeGrid = document.getElementById('newUserBadgeGrid');
  const accountBtn = document.getElementById('accountBtn');
  const profilePhotoContainer = document.getElementById('profilePhotoContainer');
  const logoutSection = document.getElementById('logoutSection');
  
  console.log('🔍 Updating badge visibility...');
  console.log('User logged in:', isUserLoggedIn());
  console.log('Own profile:', isOwnProfile());
  console.log('Has verification:', hasVerificationStatus(userProfile));
  
  // Determine if user can access Account Settings
  const canAccessAccountSettings = isUserLoggedIn() && isOwnProfile();
  
  // Account button logic: Only show when user is logged in AND viewing their own profile
  if (accountBtn) {
    accountBtn.style.display = canAccessAccountSettings ? 'inline-flex' : 'none';
    console.log('Account button visibility:', canAccessAccountSettings ? 'visible' : 'hidden');
  }
  
  // Logout button logic: Only show when viewing own profile
  if (logoutSection) {
    logoutSection.style.display = canAccessAccountSettings ? 'block' : 'none';
    console.log('Logout button visibility:', canAccessAccountSettings ? 'visible' : 'hidden');
  }
  
  // Profile photo click behavior:
  // - Owner: opens Account Settings
  // - Visitor: opens Face Verified / Not Verified modal for the viewed profile
  if (profilePhotoContainer) {
    profilePhotoContainer.style.cursor = 'pointer';
    if (canAccessAccountSettings) {
      profilePhotoContainer.setAttribute('role', 'button');
      profilePhotoContainer.setAttribute('tabindex', '0');
      profilePhotoContainer.setAttribute('aria-label', 'Open Account Settings');
    } else {
      const visitorLabel = userProfile?.verification?.faceVerified
        ? 'Open Face Verified details'
        : 'Open verification details';
      profilePhotoContainer.setAttribute('role', 'button');
      profilePhotoContainer.setAttribute('tabindex', '0');
      profilePhotoContainer.setAttribute('aria-label', visitorLabel);
    }
    console.log('Profile photo clickable: yes');
  }
  
  // Badge visibility logic
  const hasVerification = hasVerificationStatus(userProfile);
  
  // Badge visibility logic: Show only one badge in grid
  if (businessVerifiedBadgeGrid && proVerifiedBadgeGrid && faceVerifiedBadgeGrid && newUserBadgeGrid && userProfile?.verification) {
    // Priority: Business > Pro > Face > Unverified
    if (userProfile.verification.businessVerified) {
      businessVerifiedBadgeGrid.style.display = 'inline-flex';
      proVerifiedBadgeGrid.style.display = 'none';
      faceVerifiedBadgeGrid.style.display = 'none';
      newUserBadgeGrid.style.display = 'none';
      console.log('Showing: Business Verified badge (grid)');
    } else if (userProfile.verification.proVerified) {
      businessVerifiedBadgeGrid.style.display = 'none';
      proVerifiedBadgeGrid.style.display = 'inline-flex';
      faceVerifiedBadgeGrid.style.display = 'none';
      newUserBadgeGrid.style.display = 'none';
      console.log('Showing: Pro Verified badge (grid)');
    } else if (userProfile.verification.faceVerified) {
      businessVerifiedBadgeGrid.style.display = 'none';
      proVerifiedBadgeGrid.style.display = 'none';
      faceVerifiedBadgeGrid.style.display = 'inline-flex';
      newUserBadgeGrid.style.display = 'none';
      console.log('Showing: Face Verified badge (grid)');
    } else {
      businessVerifiedBadgeGrid.style.display = 'none';
      proVerifiedBadgeGrid.style.display = 'none';
      faceVerifiedBadgeGrid.style.display = 'none';
      newUserBadgeGrid.style.display = 'inline-flex';
      console.log('Showing: Unverified badge (grid)');
    }
  }
  
  // Update account overlay verification status
  updateAccountOverlayVerificationStatus(userProfile);
  updateAccountFaceVerificationControls(userProfile);
  
  // Update G-Coins display
  updateGCoinsDisplay(userProfile);
}

// Update the verification status display in account overlay
function updateAccountOverlayVerificationStatus(userProfile) {
  const verificationStatusIcon = document.getElementById('verificationStatusIcon');
  const verificationStatusName = document.getElementById('verificationStatusName');
  const verificationStatusDesc = document.getElementById('verificationStatusDesc');
  const verificationStatusBadge = document.getElementById('verificationStatusBadge');
  const submitIdOption = document.getElementById('submitIdOption');
  
  if (verificationStatusIcon && verificationStatusName && verificationStatusDesc && verificationStatusBadge && userProfile?.verification) {
    // Determine current verification status
    if (userProfile.verification.businessVerified) {
      // Business Verified
      verificationStatusIcon.textContent = '👑';
      verificationStatusName.textContent = 'Business Verified';
      verificationStatusDesc.textContent = 'Your business account is verified';
      verificationStatusBadge.textContent = 'Active';
      verificationStatusBadge.className = 'account-option-status active';
      console.log('💼 Account overlay showing: Business Verified');
    } else if (userProfile.verification.proVerified) {
      // Pro Verified
      verificationStatusIcon.textContent = '⭐';
      verificationStatusName.textContent = 'Pro Verified';
      verificationStatusDesc.textContent = 'Your account is verified';
      verificationStatusBadge.textContent = 'Active';
      verificationStatusBadge.className = 'account-option-status active';
      console.log('⭐ Account overlay showing: Pro Verified');
    } else if (userProfile.verification.faceVerified) {
      // Face Verified
      verificationStatusIcon.textContent = '🎥';
      verificationStatusName.textContent = 'Face Verified';
      verificationStatusDesc.textContent = 'Your face verification is active';
      verificationStatusBadge.textContent = 'Active';
      verificationStatusBadge.className = 'account-option-status active';
      console.log('🎥 Account overlay showing: Face Verified');
    } else {
      // Unverified
      verificationStatusIcon.textContent = '🌱';
      verificationStatusName.textContent = 'Unverified';
      verificationStatusDesc.textContent = 'Not verified yet';
      verificationStatusBadge.textContent = 'Not Verified';
      verificationStatusBadge.className = 'account-option-status inactive';
      console.log('🌱 Account overlay showing: Unverified');
    }
  }
  
  // Show/hide Submit ID option based on real backend logic
  if (submitIdOption && userProfile?.verification) {
    // Backend Logic: Show if user purchased P250/P500 but hasn't submitted ID yet
    const canSubmitId = userProfile.verification.eligibleForSubmission && 
                        !userProfile.verification.idSubmitted;
    
    if (canSubmitId) {
      submitIdOption.style.display = 'block';
      console.log('💳 Submit ID option shown - user eligible and hasn\'t submitted yet');
    } else {
      submitIdOption.style.display = 'none';
      console.log('💳 Submit ID option hidden - not eligible or already submitted');
    }
  }
}

// ===== G-COINS WALLET SYSTEM =====

// Update G-Coins display in account overlay
function updateGCoinsDisplay(userProfile) {
  const gCoinsBalance = document.getElementById('gCoinsBalance');
  const gCoinsCurrentBalance = document.getElementById('gCoinsCurrentBalance');
  
  if (userProfile?.wallet?.gCoinsBalance !== undefined) {
    const balance = userProfile.wallet.gCoinsBalance;
    
    // Update main balance display
    if (gCoinsBalance) {
      gCoinsBalance.textContent = balance;
    }
    
    // Update current balance in top-up overlay
    if (gCoinsCurrentBalance) {
      gCoinsCurrentBalance.textContent = `${balance} G-Coins`;
    }
    
    console.log(`💰 G-Coins balance updated: ${balance}`);
  }
}

// G-Coins Top-Up Overlay functionality
const gCoinsTopUpBtn = document.getElementById('gCoinsTopUpBtn');
const gCoinsOverlay = document.getElementById('gCoinsOverlay');
const gCoinsCloseBtn = document.getElementById('gCoinsCloseBtn');
const gCoinsCancelBtn = document.getElementById('gCoinsCancelBtn');
const gCoinsPurchaseBtn = document.getElementById('gCoinsPurchaseBtn');

let selectedPackage = null;

if (gCoinsTopUpBtn && gCoinsOverlay) {
  // Open G-Coins overlay
  gCoinsTopUpBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    gCoinsOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    console.log('💰 G-Coins top-up overlay opened');
  });

  // Close overlay functions
  function closeGCoinsOverlay() {
    gCoinsOverlay.classList.remove('active');
    document.body.style.overflow = '';
    selectedPackage = null;
    updatePurchaseButton();
    // Clear any selected packages
    document.querySelectorAll('.gcoins-package').forEach(pkg => {
      pkg.classList.remove('selected');
    });
    console.log('💰 G-Coins overlay closed');
  }

  // Close via close button
  if (gCoinsCloseBtn) {
    gCoinsCloseBtn.addEventListener('click', closeGCoinsOverlay);
  }

  // Close via cancel button
  if (gCoinsCancelBtn) {
    gCoinsCancelBtn.addEventListener('click', closeGCoinsOverlay);
  }

  // Close via background click
  gCoinsOverlay.addEventListener('click', function(e) {
    if (e.target === gCoinsOverlay) {
      closeGCoinsOverlay();
    }
  });

}

// Package selection functionality
const gCoinsPackages = document.querySelectorAll('.gcoins-package');
gCoinsPackages.forEach(package => {
  package.addEventListener('click', function() {
    // Remove selected class from all packages
    gCoinsPackages.forEach(pkg => pkg.classList.remove('selected'));
    
    // Add selected class to clicked package
    this.classList.add('selected');
    
    // Store selected package data
    selectedPackage = {
      amount: parseInt(this.getAttribute('data-amount')),
      coins: parseInt(this.getAttribute('data-coins')),
      verification: this.getAttribute('data-verification') || null
    };
    
    console.log(`💰 Package selected: ₱${selectedPackage.amount} for ${selectedPackage.coins} G-Coins${selectedPackage.verification ? ` + ${selectedPackage.verification} verification` : ''}`);
    
    // Update purchase button
    updatePurchaseButton();
  });
});

// Update purchase button based on selection
function updatePurchaseButton() {
  if (gCoinsPurchaseBtn) {
    if (selectedPackage) {
      gCoinsPurchaseBtn.disabled = false;
      gCoinsPurchaseBtn.textContent = `Purchase ₱${selectedPackage.amount} Package`;
    } else {
      gCoinsPurchaseBtn.disabled = true;
      gCoinsPurchaseBtn.textContent = 'Select Package to Continue';
    }
  }
}

// Purchase button functionality
if (gCoinsPurchaseBtn) {
  gCoinsPurchaseBtn.addEventListener('click', function() {
    if (selectedPackage) {
      handleGCoinsPurchase(selectedPackage);
    }
  });
}

// Handle G-Coins purchase (mock implementation)
function handleGCoinsPurchase(packageData) {
  console.log(`💰 Processing purchase: ₱${packageData.amount} for ${packageData.coins} G-Coins`);
  
  // TODO: PRODUCTION INTEGRATION POINTS
  // 1. Replace with real payment processor API (GCash, PayMaya, Credit Card)
  // 2. Add Firebase transaction logging
  // 3. Implement server-side verification status updates
  // 4. Add proper error handling for failed payments
  // 5. Integrate with backend wallet service
  
  // In production, this would integrate with payment processor
  // For now, we'll simulate the purchase process
  
  // Show loading state
  if (gCoinsPurchaseBtn) {
    gCoinsPurchaseBtn.disabled = true;
    gCoinsPurchaseBtn.textContent = 'Processing Payment...';
  }
  
  // Simulate payment processing delay
  setTimeout(() => {
    // Mock successful purchase
    console.log('💰 Payment successful! Adding G-Coins to account...');
    
    // Update user's G-Coins balance (mock)
    if (window.currentUserProfile && window.currentUserProfile.wallet) {
      window.currentUserProfile.wallet.gCoinsBalance += packageData.coins;
      window.currentUserProfile.wallet.totalPurchased += packageData.coins;
      window.currentUserProfile.wallet.lastTopUp = new Date().toISOString();
      
      // Handle verification upgrades
      let verificationMessage = '';
      if (packageData.verification === 'pro') {
        window.currentUserProfile.verification.proVerified = true;
        window.currentUserProfile.verification.verificationDate = new Date().toISOString();
        window.currentUserProfile.verification.eligibleForSubmission = true; // Can submit ID
        verificationMessage = ' 🆔 BONUS: Your account has been upgraded to Pro Verified status!';
        justCompletedEligiblePurchase = true; // Flag for Submit ID visibility
      } else if (packageData.verification === 'business') {
        window.currentUserProfile.verification.businessVerified = true;
        window.currentUserProfile.verification.verificationDate = new Date().toISOString();
        window.currentUserProfile.verification.eligibleForSubmission = true; // Can submit ID
        verificationMessage = ' 🏢 BONUS: Your account has been upgraded to Business Verified status!';
        justCompletedEligiblePurchase = true; // Flag for Submit ID visibility
      }
      
      // Update displays
      updateGCoinsDisplay(window.currentUserProfile);
      updateBadgeVisibility(window.currentUserProfile);
      updateAccountOverlayVerificationStatus(window.currentUserProfile);
      
      // Show custom success overlay instead of browser alert
      showPurchaseSuccessOverlay(packageData, window.currentUserProfile.wallet.gCoinsBalance, verificationMessage);
      
      // Close G-Coins overlay
      closeGCoinsOverlay();
    }
    
    // Reset button
    if (gCoinsPurchaseBtn) {
      gCoinsPurchaseBtn.disabled = false;
      gCoinsPurchaseBtn.textContent = 'Select Package to Continue';
    }
  }, 2000); // 2 second delay to simulate payment processing
}

// ===== PURCHASE SUCCESS OVERLAY FUNCTIONALITY =====

// Create confetti burst animation from popper icon - EXACT copy from jobs.html
function createConfettiBurst() {
  const container = document.querySelector('.purchase-success-container');
  if (!container) return;
  
  console.log('🎊 Creating confetti effect with 40 particles');
  const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'];
  const particleCount = 40;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'confetti-piece';
    particle.style.background = colors[Math.floor(Math.random() * colors.length)];
    
    // Start all particles at the popper icon position (50% left, 12% top to align with icon)
    particle.style.left = '50%';
    particle.style.top = '12%';
    
    // Calculate random burst direction and distance in pixels
    const angle = Math.random() * 360; // Random angle in degrees
    const velocity = Math.random() * 200 + 100; // Random velocity between 100-300px
    const gravity = -(Math.random() * 150 + 100); // Random upward force (negative gravity)
    
    // Convert angle to radians for calculation
    const angleRad = angle * (Math.PI / 180);
    const endX = Math.cos(angleRad) * velocity;
    const endY = Math.sin(angleRad) * velocity + gravity; // Add gravity
    
    // Set CSS custom properties for animation
    particle.style.setProperty('--end-x', endX + 'px');
    particle.style.setProperty('--end-y', endY + 'px');
    particle.style.setProperty('--rotation', (Math.random() * 720 + 360) + 'deg');
    
    // Random timing for more natural effect
    particle.style.animationDelay = Math.random() * 0.3 + 's';
    particle.style.animationDuration = (Math.random() * 1 + 1.5) + 's';
    
    container.appendChild(particle);
    
    // Remove particle after animation
    setTimeout(() => {
      if (particle.parentNode) {
        particle.parentNode.removeChild(particle);
      }
    }, 3000);
  }
  
  console.log('🎉 Confetti burst triggered!');
}

// Show custom purchase success overlay
function showPurchaseSuccessOverlay(packageData, newBalance, verificationMessage) {
  const purchaseSuccessOverlay = document.getElementById('purchaseSuccessOverlay');
  const purchaseSuccessMessage = document.getElementById('purchaseSuccessMessage');
  const successBalanceAmount = document.getElementById('successBalanceAmount');
  const verificationUpgradeSection = document.getElementById('verificationUpgradeSection');
  const verificationUpgradeMessage = document.getElementById('verificationUpgradeMessage');
  
  if (purchaseSuccessOverlay) {
    // Update purchase message
    if (purchaseSuccessMessage) {
      purchaseSuccessMessage.textContent = `You've successfully purchased ${packageData.coins} G-Coins for ₱${packageData.amount}!`;
    }
    
    // Update balance display
    if (successBalanceAmount) {
      successBalanceAmount.textContent = `${newBalance} G-Coins`;
    }
    
    // Show verification upgrade section if applicable
    if (verificationUpgradeSection && verificationMessage) {
      if (verificationUpgradeMessage) {
        if (packageData.verification === 'pro') {
          verificationUpgradeMessage.textContent = 'Your account is now eligible to be upgraded to Pro Verified status!';
        } else if (packageData.verification === 'business') {
          verificationUpgradeMessage.textContent = 'Your account is now eligible to be upgraded to Business Verified status!';
        }
      }
      verificationUpgradeSection.style.display = 'block';
    } else if (verificationUpgradeSection) {
      verificationUpgradeSection.style.display = 'none';
    }
    
    // Show overlay
    purchaseSuccessOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Trigger confetti burst after a short delay (wait for overlay to render)
    setTimeout(() => {
      createConfettiBurst();
    }, 100);
    
    console.log('💰 Purchase success overlay displayed');
  }
}

// Purchase Success Overlay functionality
const purchaseSuccessCloseBtn = document.getElementById('purchaseSuccessCloseBtn');
const purchaseSuccessOverlay = document.getElementById('purchaseSuccessOverlay');
const verificationSubmitBtn = document.getElementById('verificationSubmitBtn');

// Close purchase success overlay
function closePurchaseSuccessOverlay() {
  if (purchaseSuccessOverlay) {
    purchaseSuccessOverlay.classList.remove('active');
    
    // Smooth transition to Account Settings overlay with updated info
    setTimeout(() => {
      if (accountOverlay) {
        accountOverlay.classList.add('active');
        // Refresh the account overlay with latest user data
        if (window.currentUserProfile) {
          updateGCoinsDisplay(window.currentUserProfile);
          updateAccountOverlayVerificationStatus(window.currentUserProfile);
        }
        console.log('💰 Transitioned to Account Settings with updated info');
      }
    }, 100);
    
    console.log('💰 Purchase success overlay closed');
  }
}

if (purchaseSuccessCloseBtn) {
  purchaseSuccessCloseBtn.addEventListener('click', closePurchaseSuccessOverlay);
}

// Handle verification submit button in success overlay
if (verificationSubmitBtn) {
  verificationSubmitBtn.addEventListener('click', function() {
    closePurchaseSuccessOverlay();
    openVerificationOverlay();
  });
}

// Handle Get Verified button in Account Settings
const getVerifiedBtn = document.getElementById('getVerifiedBtn');
if (getVerifiedBtn) {
  getVerifiedBtn.addEventListener('click', function() {
    // Close account overlay first
    if (accountOverlay) {
      accountOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
    // Open verification overlay
    openVerificationOverlay();
  });
}

// ===== ID VERIFICATION OVERLAY FUNCTIONALITY =====

const verificationOverlay = document.getElementById('verificationOverlay');
const verificationCloseBtn = document.getElementById('verificationCloseBtn');
const verificationCancelBtn = document.getElementById('verificationCancelBtn');
const uploadAreaId = document.getElementById('uploadAreaId');
const uploadAreaSelfie = document.getElementById('uploadAreaSelfie');
const idFileInput = document.getElementById('idFileInput');
const selfieFileInput = document.getElementById('selfieFileInput');
const verificationSubmitIdBtn = document.getElementById('verificationSubmitIdBtn');

let selectedIdFile = null;
let selectedSelfieFile = null;

// Open verification overlay
function openVerificationOverlay() {
  if (verificationOverlay) {
    verificationOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    console.log('🆔 Verification overlay opened');
  }
}

// Close verification overlay
function closeVerificationOverlay() {
  if (verificationOverlay) {
    verificationOverlay.classList.remove('active');
    document.body.style.overflow = '';
    selectedIdFile = null;
    selectedSelfieFile = null;
    updateVerificationSubmitButton();
    
    // Reset ID upload area
    if (uploadAreaId) {
      uploadAreaId.innerHTML = `
        <div class="upload-icon">🆔</div>
        <div class="upload-text">
          <div class="upload-primary">Click to upload your ID photo</div>
          <div class="upload-secondary">JPG, PNG files up to 5MB</div>
        </div>
      `;
    }
    
    // Reset selfie upload area
    if (uploadAreaSelfie) {
      uploadAreaSelfie.innerHTML = `
        <div class="upload-icon">
          <img src="public/images/Selfie-ID.jpg" alt="Selfie with ID example" class="selfie-example-img">
        </div>
        <div class="upload-text">
          <div class="upload-primary">Click to upload selfie holding your ID</div>
          <div class="upload-secondary">Clear photo of you holding the ID next to your face</div>
        </div>
      `;
    }
    
    console.log('🆔 Verification overlay closed');
  }
}

// Close buttons
if (verificationCloseBtn) {
  verificationCloseBtn.addEventListener('click', closeVerificationOverlay);
}

if (verificationCancelBtn) {
  verificationCancelBtn.addEventListener('click', closeVerificationOverlay);
}

// ===== EXPLANATION OVERLAY FUNCTIONALITY =====

// Get explanation overlay elements
const explanationOverlay = document.getElementById('explanationOverlay');
const explanationCloseBtn = document.getElementById('explanationCloseBtn');
const explanationCancelBtn = document.getElementById('explanationCancelBtn');
const explanationPurchaseBtn = document.getElementById('explanationPurchaseBtn');
const copyCodeBtn = document.getElementById('copyCodeBtn');
const facebookShareBtn = document.getElementById('facebookShareBtn');
const smsShareBtn = document.getElementById('smsShareBtn');
const linkShareBtn = document.getElementById('linkShareBtn');
const userReferralCode = document.getElementById('userReferralCode');
const explanationGCoinsBalance = document.getElementById('explanationGCoinsBalance');

// Open explanation overlay
function openExplanationOverlay() {
  if (explanationOverlay) {
    // Update G-Coins balance display
    if (explanationGCoinsBalance && window.currentUserProfile) {
      explanationGCoinsBalance.textContent = window.currentUserProfile.wallet.gCoinsBalance;
    }
    
    // Update referral code and progress
    updateReferralDisplay();
    
    explanationOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    console.log('📋 Explanation overlay opened');
  }
}

// Close explanation overlay
function closeExplanationOverlay() {
  if (explanationOverlay) {
    explanationOverlay.classList.remove('active');
    document.body.style.overflow = '';
    console.log('📋 Explanation overlay closed');
  }
}

// Close buttons
if (explanationCloseBtn) {
  explanationCloseBtn.addEventListener('click', closeExplanationOverlay);
}

if (explanationCancelBtn) {
  explanationCancelBtn.addEventListener('click', closeExplanationOverlay);
}

// Purchase button - redirect to G-Coins overlay
if (explanationPurchaseBtn) {
  explanationPurchaseBtn.addEventListener('click', function() {
    closeExplanationOverlay();
    // Open G-Coins overlay after a brief delay
    setTimeout(() => {
      if (gCoinsTopUpBtn) {
        gCoinsTopUpBtn.click();
      }
    }, 200);
  });
}

// Background click to close
if (explanationOverlay) {
  explanationOverlay.addEventListener('click', function(e) {
    if (e.target === explanationOverlay) {
      closeExplanationOverlay();
    }
  });
}

// ===== REFERRAL SYSTEM FUNCTIONALITY =====

// Generate user referral code
function generateReferralCode(userId) {
  // Format: GISUGO-{userId}-REFER
  return `GISUGO-${userId || 'USER123'}-REFER`;
}

// Update referral display with current user data
function updateReferralDisplay() {
  if (!window.currentUserProfile) return;
  
  const userProfile = window.currentUserProfile;
  const referralData = userProfile.referral || {
    signupCount: 3, // Mock data: 3 signups so far
    proEligible: false,
    businessEligible: false,
    referralCode: generateReferralCode(userProfile.userId || 'USER123')
  };
  
  // Update referral code display
  if (userReferralCode) {
    userReferralCode.textContent = referralData.referralCode;
  }
  
  // Update progress bars
  const proProgressBar = document.querySelector('.pro-progress');
  const businessProgressBar = document.querySelector('.business-progress');
  const proProgressLabel = document.querySelector('.referral-option:first-child .progress-label');
  const businessProgressLabel = document.querySelector('.referral-option:last-child .progress-label');
  
  // Pro progress (10 signups needed)
  const proProgress = Math.min((referralData.signupCount / 10) * 100, 100);
  if (proProgressBar) {
    proProgressBar.style.width = `${proProgress}%`;
  }
  if (proProgressLabel) {
    proProgressLabel.textContent = `${referralData.signupCount} / 10 signups`;
  }
  
  // Business progress (20 signups needed)
  const businessProgress = Math.min((referralData.signupCount / 20) * 100, 100);
  if (businessProgressBar) {
    businessProgressBar.style.width = `${businessProgress}%`;
  }
  if (businessProgressLabel) {
    businessProgressLabel.textContent = `${referralData.signupCount} / 20 signups`;
  }
}

// Copy referral code to clipboard
if (copyCodeBtn) {
  copyCodeBtn.addEventListener('click', async function() {
    const codeText = userReferralCode ? userReferralCode.textContent : '';
    
    try {
      await navigator.clipboard.writeText(codeText);
      copyCodeBtn.textContent = '✅';
      setTimeout(() => {
        copyCodeBtn.textContent = '📋';
      }, 2000);
      console.log('Referral code copied to clipboard');
    } catch (err) {
      console.error('Failed to copy referral code:', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = codeText;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      copyCodeBtn.textContent = '✅';
      setTimeout(() => {
        copyCodeBtn.textContent = '📋';
      }, 2000);
    }
  });
}

// Social sharing functionality
if (facebookShareBtn) {
  facebookShareBtn.addEventListener('click', function() {
    const referralCode = userReferralCode ? userReferralCode.textContent : '';
    const shareText = `Join me on GISUGO.com and help each other find work! Use my referral code: ${referralCode}`;
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://gisugo.com')}&quote=${encodeURIComponent(shareText)}`;
    
    window.open(shareUrl, '_blank', 'width=600,height=400');
    console.log('Facebook share clicked');
  });
}

if (smsShareBtn) {
  smsShareBtn.addEventListener('click', function() {
    const referralCode = userReferralCode ? userReferralCode.textContent : '';
    const shareText = `Join me on GISUGO.com and help each other find work! Use my referral code: ${referralCode}. Visit: https://gisugo.com`;
    const smsUrl = `sms:?body=${encodeURIComponent(shareText)}`;
    
    window.location.href = smsUrl;
    console.log('SMS share clicked');
  });
}

if (linkShareBtn) {
  linkShareBtn.addEventListener('click', async function() {
    const referralCode = userReferralCode ? userReferralCode.textContent : '';
    const shareLink = `https://gisugo.com?ref=${encodeURIComponent(referralCode)}`;
    
    try {
      await navigator.clipboard.writeText(shareLink);
      linkShareBtn.innerHTML = '<span class="share-icon">✅</span><span>Copied!</span>';
      setTimeout(() => {
        linkShareBtn.innerHTML = '<span class="share-icon">🔗</span><span>Copy Link</span>';
      }, 2000);
      console.log('Referral link copied to clipboard');
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  });
}

// Purchase option click handlers (PRO ID and BUSINESS ID)
document.addEventListener('click', function(e) {
  const purchaseOption = e.target.closest('[data-purchase]');
  if (purchaseOption) {
    const purchaseType = purchaseOption.getAttribute('data-purchase');
    console.log(`${purchaseType.toUpperCase()} ID option clicked`);
    
    // Close explanation overlay
    closeExplanationOverlay();
    
    // Open G-Coins overlay and pre-select the appropriate package
    setTimeout(() => {
      if (gCoinsTopUpBtn) {
        gCoinsTopUpBtn.click();
        
        // Pre-select the appropriate package after overlay opens
        setTimeout(() => {
          const targetPackage = purchaseType === 'pro' ? 
            document.querySelector('[data-amount="250"]') : 
            document.querySelector('[data-amount="500"]');
          
          if (targetPackage) {
            // Remove any existing selection
            document.querySelectorAll('.gcoins-package').forEach(pkg => {
              pkg.classList.remove('selected');
            });
            
            // Select the target package
            targetPackage.classList.add('selected');
            selectedPackage = {
              amount: parseInt(targetPackage.getAttribute('data-amount')),
              coins: parseInt(targetPackage.getAttribute('data-coins')),
              verification: targetPackage.getAttribute('data-verification')
            };
            
            console.log(`Pre-selected ${purchaseType} package:`, selectedPackage);
          }
        }, 300);
      }
    }, 200);
  }
});

// ID File upload functionality
if (uploadAreaId && idFileInput) {
  uploadAreaId.addEventListener('click', function() {
    idFileInput.click();
  });
  
  idFileInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
      // Validate file
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('ID file size must be less than 5MB');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file for your ID');
        return;
      }
      
      selectedIdFile = file;
      
      // Update upload area to show selected file
      uploadAreaId.innerHTML = `
        <div class="upload-icon">✅</div>
        <div class="upload-text">
          <div class="upload-primary">ID Selected: ${file.name}</div>
          <div class="upload-secondary">Click to change file</div>
        </div>
      `;
      
      updateVerificationSubmitButton();
      console.log('🆔 ID file selected:', file.name);
    }
  });
}

// Selfie File upload functionality
if (uploadAreaSelfie && selfieFileInput) {
  uploadAreaSelfie.addEventListener('click', function() {
    selfieFileInput.click();
  });
  
  selfieFileInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
      // Validate file
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('Selfie file size must be less than 5MB');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file for your selfie');
        return;
      }
      
      selectedSelfieFile = file;
      
      // Update upload area to show selected file
      uploadAreaSelfie.innerHTML = `
        <div class="upload-icon">✅</div>
        <div class="upload-text">
          <div class="upload-primary">Selfie Selected: ${file.name}</div>
          <div class="upload-secondary">Click to change file</div>
        </div>
      `;
      
      updateVerificationSubmitButton();
      console.log('🤳 Selfie file selected:', file.name);
    }
  });
}

// Update submit button based on file selection
function updateVerificationSubmitButton() {
  if (verificationSubmitIdBtn) {
    if (selectedIdFile && selectedSelfieFile) {
      verificationSubmitIdBtn.disabled = false;
      verificationSubmitIdBtn.textContent = 'Submit for Review';
    } else if (selectedIdFile && !selectedSelfieFile) {
      verificationSubmitIdBtn.disabled = true;
      verificationSubmitIdBtn.textContent = 'Upload Selfie to Continue';
    } else if (!selectedIdFile && selectedSelfieFile) {
      verificationSubmitIdBtn.disabled = true;
      verificationSubmitIdBtn.textContent = 'Upload ID to Continue';
    } else {
      verificationSubmitIdBtn.disabled = true;
      verificationSubmitIdBtn.textContent = 'Upload Both Files to Continue';
    }
  }
}

// Handle ID submission
if (verificationSubmitIdBtn) {
  verificationSubmitIdBtn.addEventListener('click', function() {
    if (selectedIdFile && selectedSelfieFile) {
      handleIdSubmission(selectedIdFile, selectedSelfieFile);
    }
  });
}

// Handle ID submission (mock implementation with Firebase prep)
function handleIdSubmission(idFile, selfieFile) {
  console.log('🆔 Processing ID submission:');
  console.log('- ID file:', idFile.name);
  console.log('- Selfie file:', selfieFile.name);
  
  // TODO: FIREBASE INTEGRATION POINTS
  // 1. Upload file to Firebase Storage
  // 2. Create verification request document in Firestore
  // 3. Send notification to admin panel
  // 4. Update user verification status to 'pending'
  
  // Show loading state
  if (verificationSubmitIdBtn) {
    verificationSubmitIdBtn.disabled = true;
    verificationSubmitIdBtn.textContent = 'Uploading...';
  }
  
  // Simulate upload process
  setTimeout(() => {
    // Mock successful submission
    console.log('🆔 ID submission successful');
    
    // In production, this would call Firebase functions
    // await submitIdForVerification(getCurrentUserId(), file);
    
    // Show success message
    alert('🎉 Your ID and selfie have been submitted for verification! You\'ll receive an email confirmation within 24-48 hours.');
    
    // Close overlay
    closeVerificationOverlay();
    
    // Reset button
    if (verificationSubmitIdBtn) {
      verificationSubmitIdBtn.disabled = false;
      verificationSubmitIdBtn.textContent = 'Submit for Review';
    }
  }, 3000); // 3 second delay to simulate upload
}

// Mobile Menu Overlay functionality
const profileMenuBtn = document.querySelector('.profile-menu-btn');
const profileMenuOverlay = document.getElementById('profileMenuOverlay');

if (profileMenuBtn && profileMenuOverlay) {
  profileMenuBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    profileMenuOverlay.classList.add('show');
  });

  profileMenuOverlay.addEventListener('click', function(e) {
    if (e.target === profileMenuOverlay) {
      profileMenuOverlay.classList.remove('show');
    }
  });

}

// Profile Tab functionality
const profileTabs = document.querySelectorAll('.tab-btn');
const tabContentWrappers = document.querySelectorAll('.tab-content-wrapper');

// Add click listeners to all tab buttons
profileTabs.forEach(tab => {
  tab.addEventListener('click', function(e) {
      e.preventDefault();
    const targetTab = this.getAttribute('data-tab');
      
    // Remove active class from all tabs and content
    profileTabs.forEach(t => t.classList.remove('active'));
    tabContentWrappers.forEach(content => content.classList.remove('active'));
      
    // Add active class to clicked tab
    this.classList.add('active');
      
    // Show corresponding content
    const targetContent = document.getElementById(`${targetTab}-content`);
    if (targetContent) {
      targetContent.classList.add('active');
    }
    
    // Handle the tab change with specific logic
    handleProfileTabChange(targetTab);
  });
});

// Handle profile tab changes
function handleProfileTabChange(tabValue) {
  console.log('Profile tab changed to:', tabValue);
  
  // Load content based on selected tab
  switch(tabValue) {
    case 'user-info':
      console.log('Loading user information...');
      // User info is already populated on page load
      break;
    case 'reviews-customer':
      populateCustomerReviews();
      console.log('Loading customer reviews...');
      break;
    case 'reviews-worker':
      populateWorkerReviews();
      console.log('Loading worker reviews...');
      break;
    default:
      console.log('Unknown tab selected');
  }
}

function applyRequestedProfileTabFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const requestedTab = String(params.get('tab') || '').trim();
  if (!requestedTab) return;

  const allowedTabs = new Set(['user-info', 'reviews-customer', 'reviews-worker']);
  if (!allowedTabs.has(requestedTab)) return;

  const requestedBtn = document.querySelector(`.profile-tabs .tab-btn[data-tab="${requestedTab}"]`);
  const requestedContent = document.getElementById(`${requestedTab}-content`);
  if (!requestedBtn || !requestedContent) return;

  document.querySelectorAll('.profile-tabs .tab-btn').forEach((btn) => btn.classList.remove('active'));
  requestedBtn.classList.add('active');

  // Must match click-handler selector (.tab-content-wrapper). Using .tab-content left
  // #user-info-content still .active, so Alerts deep-links highlighted the reviews tab
  // but kept showing User Info until the user tapped the tab again.
  document.querySelectorAll('.tab-content-wrapper').forEach((content) => content.classList.remove('active'));
  requestedContent.classList.add('active');

  handleProfileTabChange(requestedTab);
}

// Track if user just completed an eligible purchase (for Submit ID visibility)
let justCompletedEligiblePurchase = false;

// ===== CLEAN SINGLE-PROFILE SYSTEM =====
// Single profile model for production Firebase-backed data.

// ===== HELPER FUNCTIONS =====

/**
 * Update social media icons to be clickable links
 * Icons ALWAYS stay as the default icons - URLs are used for href only
 */
function updateSocialLinks(userProfile) {
  const socialIconContainers = document.querySelectorAll('.social-icon');
  if (socialIconContainers.length < 3) return;
  
  // Get URLs from socialUrls (preferred) or socialMedia (if they're valid URLs)
  const socialUrls = userProfile.socialUrls || {};
  const socialMedia = userProfile.socialMedia || {};
  
  // Helper to check if value is a valid URL (not an icon path)
  const isValidUrl = (val) => val && val.startsWith('http') && !val.includes('/icons/');
  
  const platforms = [
    { 
      container: socialIconContainers[0], 
      url: socialUrls.facebook || (isValidUrl(socialMedia.facebook) ? socialMedia.facebook : null),
      icon: 'public/icons/FB.png',
      alt: 'Facebook'
    },
    { 
      container: socialIconContainers[1], 
      url: socialUrls.instagram || (isValidUrl(socialMedia.instagram) ? socialMedia.instagram : null),
      icon: 'public/icons/IG.png',
      alt: 'Instagram'
    },
    { 
      container: socialIconContainers[2], 
      url: socialUrls.linkedin || (isValidUrl(socialMedia.linkedin) ? socialMedia.linkedin : null),
      icon: 'public/icons/IN.png',
      alt: 'LinkedIn'
    }
  ];
  
  platforms.forEach(platform => {
    const container = platform.container;
    const img = container.querySelector('img');
    
    // Always reset icon to default
    if (img) {
      img.src = platform.icon;
      img.alt = platform.alt;
    }
    
    // Remove any existing link wrapper
    const existingLink = container.querySelector('a');
    if (existingLink) {
      // Unwrap: move img out of link
      container.insertBefore(img, existingLink);
      existingLink.remove();
    }
    
    // If URL exists, wrap icon in a link
    if (platform.url) {
      const link = document.createElement('a');
      link.href = platform.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = `Visit ${platform.alt} profile`;
      link.appendChild(img);
      container.appendChild(link);
      container.classList.add('has-link');
    } else {
      container.classList.remove('has-link');
    }
  });
}

// Verification state should come from stored user profile data.

let profileAdRuntime = null;

function getProfileAdConfig() {
  return profileAdRuntime || PROFILE_AD_ZONE_CONFIG;
}

async function applyProfileAdConfigFromServer() {
  if (typeof window.getAdGlobalSettings !== 'function') return;
  const remote = await window.getAdGlobalSettings();
  if (!remote) return;
  profileAdRuntime = remote;
}

const PROFILE_AD_ZONE_CONFIG = {
  enabled: true,
  zoneId: 'profile_logout_slot',
  rotationMode: 'random',
  ads: [
    {
      id: 'profile-safety-video',
      type: 'video_popup',
      subtype: 'in_app_offer',
      imageSrc: 'public/images/womensafety.jpg',
      altText: 'Watch women safety tips while working',
      badgeText: 'Platform Update',
      action: {
        type: 'open_video_popup',
        target: 'https://www.youtube.com/shorts/BVCmz9KnwWk',
        poster: 'public/images/womensafety.jpg',
        aspectRatio: '9:16'
      }
    },
    {
      id: 'profile-sponsored-partner',
      type: 'sponsored_external',
      subtype: 'sponsored_campaign',
      imageSrc: 'public/images/adsponsor.jpg',
      altText: 'Sponsored partner spotlight',
      badgeText: 'Sponsored',
      action: {
        type: 'navigate',
        url: 'https://www.RealinterfaceStudios.com'
      }
    },
    {
      id: 'profile-video-updates',
      type: 'video_popup',
      subtype: 'in_app_offer',
      imageSrc: 'public/images/updatesbanner.jpg',
      altText: 'Watch latest platform updates',
      badgeText: 'Platform Update',
      action: {
        type: 'open_video_popup',
        target: 'https://youtu.be/L2GUEZpNCsQ',
        poster: 'public/images/updatesbanner.jpg',
        aspectRatio: '16:9'
      }
    },
    {
      id: 'profile-offer-verify',
      type: 'site_offer',
      subtype: 'in_app_offer',
      imageSrc: 'public/images/verify.png',
      altText: 'Get verified for safer gigs',
      badgeText: '',
      action: {
        type: 'open_modal',
        modalId: 'accountOverlay'
      }
    },
    {
      id: 'profile-offer-share',
      type: 'site_offer',
      subtype: 'in_app_offer',
      imageSrc: 'public/images/sharebanner.jpg',
      altText: 'Share GisuGo with your network',
      badgeText: '',
      action: {
        type: 'share',
        title: 'Check out GisuGo',
        text: 'Browse local gigs and opportunities on GisuGo.',
        url: 'https://www.Gisugo.com'
      }
    }
  ]
};

const PROFILE_AD_RENDER_STATE = {
  rotationIndex: 0,
  lastRandomAdId: null,
  randomBag: [],
  randomBagSignature: ''
};

function getProfileSlotAd() {
  const config = getProfileAdConfig();
  if (!config.enabled) return null;
  if (config.zones && config.zones.profile_logout_slot === false) return null;
  const ads = Array.isArray(config.activeAds)
    ? config.activeAds
    : (Array.isArray(config.ads) ? config.ads : []);
  const activeAds = ads.filter(ad => ad && ad.imageSrc);
  if (activeAds.length === 0) return null;

  const mode = config.rotationMode || 'sequential';
  if (mode === 'random') {
    return getNextRandomProfileAd(activeAds);
  }

  const nextAd = activeAds[PROFILE_AD_RENDER_STATE.rotationIndex % activeAds.length];
  PROFILE_AD_RENDER_STATE.rotationIndex += 1;
  return nextAd || null;
}

function getProfileAdPoolSignature(activeAds) {
  if (!Array.isArray(activeAds)) return '';
  return activeAds.map(ad => (ad && ad.id) ? ad.id : '').join('|');
}

function shuffleProfileAds(values) {
  const arr = Array.isArray(values) ? [...values] : [];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function refillProfileAdBag(activeAds) {
  const ids = activeAds.map(ad => ad && ad.id).filter(Boolean);
  if (ids.length === 0) {
    PROFILE_AD_RENDER_STATE.randomBag = [];
    return;
  }
  const shuffled = shuffleProfileAds(ids);
  if (
    shuffled.length > 1 &&
    PROFILE_AD_RENDER_STATE.lastRandomAdId &&
    shuffled[0] === PROFILE_AD_RENDER_STATE.lastRandomAdId
  ) {
    const swapIndex = 1 + Math.floor(Math.random() * (shuffled.length - 1));
    const first = shuffled[0];
    shuffled[0] = shuffled[swapIndex];
    shuffled[swapIndex] = first;
  }
  PROFILE_AD_RENDER_STATE.randomBag = shuffled;
}

function getNextRandomProfileAd(activeAds) {
  const signature = getProfileAdPoolSignature(activeAds);
  if (signature !== PROFILE_AD_RENDER_STATE.randomBagSignature) {
    PROFILE_AD_RENDER_STATE.randomBagSignature = signature;
    PROFILE_AD_RENDER_STATE.randomBag = [];
  }
  if (!Array.isArray(PROFILE_AD_RENDER_STATE.randomBag) || PROFILE_AD_RENDER_STATE.randomBag.length === 0) {
    refillProfileAdBag(activeAds);
  }
  if (!Array.isArray(PROFILE_AD_RENDER_STATE.randomBag) || PROFILE_AD_RENDER_STATE.randomBag.length === 0) {
    return activeAds[0] || null;
  }

  const nextId = PROFILE_AD_RENDER_STATE.randomBag.shift();
  const nextAd = activeAds.find(ad => ad && ad.id === nextId);
  if (!nextAd) {
    return getNextRandomProfileAd(activeAds);
  }
  PROFILE_AD_RENDER_STATE.lastRandomAdId = nextAd.id || null;
  return nextAd;
}

function ensureProfileAdVideoPopup() {
  let popup = document.getElementById('profileAdVideoPopup');
  if (popup) return popup;

  popup = document.createElement('div');
  popup.id = 'profileAdVideoPopup';
  popup.className = 'profile-ad-video-popup';
  popup.innerHTML = `
    <div class="profile-ad-video-backdrop" data-close="true"></div>
    <div class="profile-ad-video-dialog" role="dialog" aria-modal="true" aria-label="Video offer">
      <button type="button" class="profile-ad-video-close" aria-label="Close video offer">×</button>
      <video class="profile-ad-video-player" controls playsinline preload="metadata"></video>
      <iframe class="profile-ad-video-iframe" title="Video offer" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
    </div>
  `;
  document.body.appendChild(popup);

  const closePopup = () => {
    const player = popup.querySelector('.profile-ad-video-player');
    const iframe = popup.querySelector('.profile-ad-video-iframe');
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.load();
      player.style.display = 'block';
    }
    if (iframe) {
      iframe.removeAttribute('src');
      iframe.style.display = 'none';
    }
    popup.style.removeProperty('--ad-video-aspect');
    popup.classList.remove('is-visible');
  };

  const closeButton = popup.querySelector('.profile-ad-video-close');
  const backdrop = popup.querySelector('.profile-ad-video-backdrop');
  if (closeButton) closeButton.addEventListener('click', closePopup);
  if (backdrop) backdrop.addEventListener('click', closePopup);

  return popup;
}

function isProfileAdYouTubeUrl(url) {
  if (!url) return false;
  return /youtube\.com|youtu\.be/i.test(url);
}

function toProfileAdYouTubeEmbedUrl(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      if (!id) return '';
      return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
    }

    if (host.includes('youtube.com') && parsed.pathname.includes('/watch')) {
      const id = parsed.searchParams.get('v');
      if (!id) return '';
      return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
    }

    if (host.includes('youtube.com') && parsed.pathname.includes('/shorts/')) {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const id = parts[1];
      if (!id) return '';
      return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
    }

    if (host.includes('youtube.com') && parsed.pathname.includes('/embed/')) {
      const separator = parsed.search ? '&' : '?';
      return `${parsed.toString()}${separator}autoplay=1`;
    }
  } catch (_) {
    // fall through
  }
  return url;
}

function openProfileAdModal(action) {
  if (!action) return;
  const selector = action.modalSelector || action.modalId;
  if (!selector) return;

  const modal = selector.startsWith && selector.startsWith('#')
    ? document.querySelector(selector)
    : document.getElementById(selector) || document.querySelector(selector);

  if (!modal) {
    console.warn('⚠️ Profile ad modal target not found:', selector);
    return;
  }

  modal.classList.add('active');
  modal.classList.add('show');
  modal.classList.add('is-visible');
  modal.classList.add('open');
  modal.style.display = modal.style.display || 'flex';
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function normalizeProfileAdShareUrl(rawUrl) {
  if (!rawUrl) return window.location.href;
  try {
    return new URL(rawUrl, window.location.href).toString();
  } catch (_) {
    return window.location.href;
  }
}

async function openProfileAdShare(action) {
  const shareUrl = normalizeProfileAdShareUrl(action && (action.url || action.target || action.shareUrl));
  const shareData = {
    title: (action && action.title) || 'GisuGo',
    text: (action && action.text) || 'Check this out on GisuGo.',
    url: shareUrl
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (_) {
      // Fallback to copy flow when native share is unavailable/cancelled.
    }
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(shareUrl);
      alert('Link copied. You can now share it anywhere.');
      return;
    } catch (_) {
      // fall through to prompt fallback
    }
  }

  window.prompt('Copy this link to share:', shareUrl);
}

function handleProfileAdAction(event, adConfig) {
  const action = adConfig && adConfig.action ? adConfig.action : null;
  if (!action || !action.type) return;

  if (action.type === 'navigate' && action.url) {
    return;
  }

  event.preventDefault();

  if (action.type === 'open_modal') {
    openProfileAdModal(action);
    return;
  }

  if (action.type === 'open_video_popup') {
    const popup = ensureProfileAdVideoPopup();
    const player = popup ? popup.querySelector('.profile-ad-video-player') : null;
    const iframe = popup ? popup.querySelector('.profile-ad-video-iframe') : null;
    if (!player || !iframe) return;

    const sourceUrl = action.youtubeEmbed || action.videoSrc || action.target;
    if (!sourceUrl) return;
    const configuredAspect = resolveProfileAdAspectRatio(action);

    if (isProfileAdYouTubeUrl(sourceUrl)) {
      player.pause();
      player.removeAttribute('src');
      player.load();
      player.style.display = 'none';

      popup.style.setProperty('--ad-video-aspect', configuredAspect || '16 / 9');
      iframe.src = toProfileAdYouTubeEmbedUrl(sourceUrl);
      iframe.style.display = 'block';
      popup.classList.add('is-visible');
      return;
    }

    iframe.removeAttribute('src');
    iframe.style.display = 'none';
    player.style.display = 'block';
    popup.style.setProperty('--ad-video-aspect', configuredAspect || '16 / 9');
    player.onloadedmetadata = () => {
      if (configuredAspect) return;
      if (player.videoWidth > 0 && player.videoHeight > 0) {
        popup.style.setProperty('--ad-video-aspect', `${player.videoWidth} / ${player.videoHeight}`);
      }
    };
    player.src = sourceUrl;
    if (action.poster) {
      player.poster = action.poster;
    } else {
      player.removeAttribute('poster');
    }

    popup.classList.add('is-visible');
    const playAttempt = player.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => {
        // Playback can require another direct tap on some mobile browsers.
      });
    }
    return;
  }

  if (action.type === 'share') {
    openProfileAdShare(action);
  }
}

function normalizeProfileAdAspectRatio(value) {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  const pairMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*[:/]\s*(\d+(?:\.\d+)?)$/);
  if (pairMatch) {
    const width = Number(pairMatch[1]);
    const height = Number(pairMatch[2]);
    if (width > 0 && height > 0) return `${width} / ${height}`;
    return '';
  }

  const decimal = Number(trimmed);
  if (!Number.isFinite(decimal) || decimal <= 0) return '';
  return `${decimal} / 1`;
}

function resolveProfileAdAspectRatio(actionConfig) {
  if (!actionConfig) return '';
  const raw = actionConfig.aspectRatio || actionConfig.videoAspectRatio || actionConfig.ratio;
  return normalizeProfileAdAspectRatio(raw);
}

function shouldOpenProfileAdInNewTab(adConfig, href) {
  if (!adConfig || adConfig.type !== 'sponsored_external') return false;
  if (!href || href === '#') return false;
  try {
    const parsed = new URL(href, window.location.origin);
    return parsed.origin !== window.location.origin;
  } catch (_) {
    return /^https?:\/\//i.test(href);
  }
}

function createProfileSlotAdCard(adConfig) {
  const adCard = document.createElement('a');
  const href = (adConfig.action && adConfig.action.type === 'navigate' && adConfig.action.url) ? adConfig.action.url : '#';
  adCard.className = 'profile-slot-ad-card';
  adCard.href = href;
  adCard.setAttribute('data-ad-zone', 'profile_logout_slot');
  adCard.setAttribute('data-ad-id', adConfig.id || 'profile-ad');
  adCard.setAttribute('data-ad-type', adConfig.type || 'generic');
  adCard.setAttribute('aria-label', adConfig.altText || 'Featured platform offer');
  if (shouldOpenProfileAdInNewTab(adConfig, href)) {
    adCard.target = '_blank';
    adCard.rel = 'noopener noreferrer';
  }

  adCard.innerHTML = `
    <div class="profile-slot-ad-media">
      <img src="${adConfig.imageSrc}" alt="${adConfig.altText || 'Featured platform offer'}" loading="lazy">
    </div>
  `;

  adCard.addEventListener('click', (event) => handleProfileAdAction(event, adConfig));
  return adCard;
}

function initializeProfileAdSlot() {
  const slots = [
    document.getElementById('profileAdSlot'),
    document.getElementById('profileBottomAdSlot')
  ].filter(Boolean);

  if (slots.length === 0) {
    const fallback = document.querySelector('.profile-logout-section');
    if (!fallback) return;
    slots.push(fallback);
  }

  let previousAdId = null;
  slots.forEach((slot) => {
    slot.innerHTML = '';

    let adConfig = getProfileSlotAd();
    if (!adConfig) return;

    // Prefer a different card for consecutive slots when possible.
    if (previousAdId && adConfig.id === previousAdId) {
      const retry = getProfileSlotAd();
      if (retry) adConfig = retry;
    }

    slot.appendChild(createProfileSlotAdCard(adConfig));
    previousAdId = adConfig.id || null;
  });
}

function adjustProfileNameSize() {
  const nameEl = document.querySelector('.full-name');
  if (!nameEl) return;

  const nameLength = (nameEl.textContent || '').trim().length;
  const viewportWidth = window.innerWidth || 390;
  let sizeRem;

  if (nameLength <= 12) {
    sizeRem = 2.05;
  } else if (nameLength <= 18) {
    sizeRem = 1.72;
  } else if (nameLength <= 22) {
    sizeRem = 1.45;
  } else if (viewportWidth <= 360) {
    sizeRem = 1.05;
  } else if (viewportWidth <= 430) {
    sizeRem = 1.2;
  } else {
    sizeRem = 1.34;
  }

  nameEl.style.setProperty('--profile-name-size', `${sizeRem}rem`);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', async function() {
  console.log('🔥 Profile page loaded with Firebase integration');
  const urlParams = new URLSearchParams(window.location.search);
  const allowUnverifiedForFaceVerify = urlParams.get('startFaceVerify') === '1';

  if (typeof window.requireVerifiedEmailForPage === 'function') {
    const accessAllowed = await window.requireVerifiedEmailForPage({
      pageName: 'Profile',
      redirectOnUnauth: 'login.html?redirect=profile.html',
      allowUnverified: allowUnverifiedForFaceVerify
    });
    if (!accessAllowed) {
      return;
    }
  }

  // Wait for Firebase auth to be ready before loading profile
  await waitForAuthAndLoadProfile();
  applyRequestedProfileTabFromQuery();
  adjustProfileNameSize();
  window.addEventListener('resize', adjustProfileNameSize, { passive: true });
  
  // Initialize star rating system
  initializeStarRating();
  
  // Initialize edit profile overlay
  initializeEditProfileOverlay();

  try {
    await applyProfileAdConfigFromServer();
  } catch (adError) {
    console.warn('Profile ad config stayed on local trial fallback.', adError);
  }
  initializeProfileAdSlot();

  // Activity cards: icon animation + tap-for-description overlay
  initializeMetricInfoCards();
  
  console.log('Profile page initialization complete');
});

/**
 * Wait for auth and load profile using CLEAN DATA SEPARATION pattern
 * - Firebase mode: ONLY loads from Firebase, redirects if not authenticated
 * - Mock mode: ONLY loads from mock data, no Firebase calls
 */
const PROFILE_VISIBILITY_SELECTORS = '.profile-subheader, .profile-tabs, .tab-content-wrapper';

function profileTrace() {
  // iOS on-screen trace removed after stabilization.
}

function setProfileShellVisibility(isVisible) {
  const sections = document.querySelectorAll(PROFILE_VISIBILITY_SELECTORS);
  sections.forEach(section => {
    section.style.visibility = isVisible ? 'visible' : 'hidden';
    section.style.opacity = isVisible ? '1' : '0';
    if (isVisible) {
      section.style.transition = 'opacity 0.3s ease';
    }
  });
}

async function syncPublicFaceVerificationMediaIfNeeded(userId, publicProfile, privateProfile) {
  const publicVerification = publicProfile?.verification || {};
  const privateVerification = privateProfile?.verification || {};
  if (!publicVerification.faceVerified) return;

  const missingPoster = !publicVerification.facePosterUrl && !!privateVerification.facePosterUrl;
  const missingPosterPath = !publicVerification.facePosterPath && !!privateVerification.facePosterPath;
  const privateVideoPath = privateVerification.faceVideoPath || extractStoragePathFromDownloadUrl(privateVerification.faceVideoUrl || '');
  const missingVideoPath = !publicVerification.faceVideoPath && !!privateVideoPath;
  const missingVideoUrl = !publicVerification.faceVideoUrl && !!privateVerification.faceVideoUrl;
  if (!missingPoster && !missingPosterPath && !missingVideoPath && !missingVideoUrl) return;

  const patch = {};
  if (missingPoster) patch['verification.facePosterUrl'] = privateVerification.facePosterUrl;
  if (missingPosterPath) patch['verification.facePosterPath'] = privateVerification.facePosterPath;
  if (missingVideoUrl) patch['verification.faceVideoUrl'] = privateVerification.faceVideoUrl;
  if (missingVideoPath) patch['verification.faceVideoPath'] = privateVideoPath;

  try {
    if (typeof updateUserProfile === 'function') {
      await updateUserProfile(userId, patch);
    } else if (typeof firebase !== 'undefined' && firebase.firestore) {
      await firebase.firestore().collection('users').doc(userId).update(patch);
    }
    if (missingPoster) publicProfile.verification.facePosterUrl = privateVerification.facePosterUrl;
    if (missingPosterPath) publicProfile.verification.facePosterPath = privateVerification.facePosterPath;
    if (missingVideoUrl) publicProfile.verification.faceVideoUrl = privateVerification.faceVideoUrl;
    if (missingVideoPath) publicProfile.verification.faceVideoPath = privateVideoPath;
  } catch (error) {
    console.warn('⚠️ Public FV media sync skipped:', error);
  }
}

async function enforceFaceVerificationIntegrity(userId, publicProfile, privateProfile) {
  const verification = publicProfile?.verification || {};
  if (!verification.faceVerified) return;

  const hasPoster = !!(verification.facePosterUrl || verification.facePosterPath || privateProfile?.verification?.facePosterUrl);
  const hasVideo = !!(verification.faceVideoUrl || verification.faceVideoPath || privateProfile?.verification?.faceVideoUrl);
  if (hasPoster && hasVideo) return;

  // Prevent false-verified state: if required media is missing, revert verification.
  const patch = {
    'verification.faceVerified': false,
    'verification.status': 'needs_reverify'
  };
  try {
    if (typeof updateUserProfile === 'function') {
      await updateUserProfile(userId, patch);
    } else if (typeof firebase !== 'undefined' && firebase.firestore) {
      await firebase.firestore().collection('users').doc(userId).update(patch);
    }
    publicProfile.verification.faceVerified = false;
    publicProfile.verification.status = 'needs_reverify';
  } catch (error) {
    console.warn('⚠️ FV integrity enforcement skipped:', error);
  }
}

function extractStoragePathFromDownloadUrl(url) {
  if (!url || typeof url !== 'string') return '';
  try {
    const parsed = new URL(url);
    const marker = '/o/';
    const index = parsed.pathname.indexOf(marker);
    if (index === -1) return '';
    const encodedPath = parsed.pathname.slice(index + marker.length);
    return decodeURIComponent(encodedPath);
  } catch (_) {
    return '';
  }
}

async function waitForAuthAndLoadProfile() {
  // Hide profile content immediately to avoid template flash before loader decision.
  setProfileShellVisibility(false);

  // Show loading state only for slower loads (avoid full-screen flash on fast/cache paths)
  const PROFILE_LOADING_DELAY_MS = 220;
  let profileLoadingVisible = false;
  const loadingCopy = getProfileLoadingCopy();
  const profileLoadingTimer = setTimeout(() => {
    showProfileLoadingState(loadingCopy);
    profileLoadingVisible = true;
  }, PROFILE_LOADING_DELAY_MS);
  const finishProfileLoading = () => {
    clearTimeout(profileLoadingTimer);
    if (profileLoadingVisible) {
      hideProfileLoadingState();
      profileLoadingVisible = false;
      return;
    }
    // Overlay never shown; still restore hidden content.
    setProfileShellVisibility(true);
    document.body.classList.remove('profile-preload');
  };
  
  // Check which mode we're in using DataService
  const useFirebase = typeof DataService !== 'undefined' && DataService.useFirebase();
  
  console.log(`📊 Profile loading in ${useFirebase ? 'FIREBASE' : 'MOCK'} mode`);
  profileTrace('route:profile', {
    requestedUserId: String(new URLSearchParams(window.location.search).get('userId') || ''),
    mode: useFirebase ? 'FIREBASE' : 'MOCK'
  });
  
  if (useFirebase) {
    // ══════════════════════════════════════════════════════════════
    // FIREBASE MODE - Load ONLY from Firebase
    // ══════════════════════════════════════════════════════════════
    console.log('🔥 FIREBASE MODE: Loading profile from Firestore...');
    
    try {
      // Wait for auth state
      const user = await DataService.waitForAuth();
      
      if (!user) {
        // Not authenticated - redirect to login
        console.log('⚠️ Not authenticated in Firebase mode, redirecting to login...');
        profileTrace('render:error', 'auth_missing_redirect_login');
        finishProfileLoading();
        window.location.href = 'login.html?redirect=profile.html';
        return;
      }
      
      console.log('🔥 User authenticated:', user.uid);
      
      // ══════════════════════════════════════════════════════════════
      // INITIAL PROVIDER STATE LOGGING
      // ══════════════════════════════════════════════════════════════
      console.log('═══════════════════════════════════════════════════════');
      console.log('🔐 INITIAL PROVIDER STATE ON PAGE LOAD');
      console.log('═══════════════════════════════════════════════════════');
      console.log('📌 User UID:', user.uid);
      console.log('📌 User Email:', user.email);
      console.log('📌 User Phone:', user.phoneNumber);
      console.log('📌 Email Verified:', user.emailVerified);
      console.log('📌 Provider Count:', user.providerData.length);
      user.providerData.forEach((provider, index) => {
        console.log(`   Provider ${index + 1}:`, {
          providerId: provider.providerId,
          uid: provider.uid,
          email: provider.email,
          phoneNumber: provider.phoneNumber,
          displayName: provider.displayName
        });
      });
      console.log('═══════════════════════════════════════════════════════');
      
      // Determine which user profile to load
      const profileUserId = getProfileUserId(); // Will check URL param or fall back to current user
      const isViewingOwnProfile = (profileUserId === user.uid);
      profileTrace('route:profile:context', {
        profileUserId: String(profileUserId || ''),
        currentUserId: String(user.uid || ''),
        viewerContext: isViewingOwnProfile ? 'own_profile' : 'other_profile'
      });
      
      console.log('👤 Profile to load:', profileUserId);
      console.log('🔍 Viewing own profile:', isViewingOwnProfile);
      
      // Load profile from Firestore
      if (typeof getUserProfile === 'function') {
        const firebaseProfile = await getUserProfile(profileUserId);
        
        if (firebaseProfile) {
          console.log('✅ Profile loaded from Firebase:', firebaseProfile.fullName);
          window.currentUserPrivateProfile = null;
          const skipBlockingIosFollowups = (typeof isIOSWebKitBrowserForDataPath === 'function'
            && isIOSWebKitBrowserForDataPath())
            || (typeof isLegacyIOSFirestoreHangPath === 'function'
              && isLegacyIOSFirestoreHangPath());
          if (isViewingOwnProfile && typeof firebase !== 'undefined' && firebase.firestore && !skipBlockingIosFollowups) {
            try {
              const privateDoc = await firebase.firestore().collection('user_private').doc(profileUserId).get();
              if (privateDoc.exists) {
                window.currentUserPrivateProfile = privateDoc.data() || null;
              }
            } catch (privateErr) {
              console.warn('⚠️ Private profile metadata load skipped:', privateErr);
            }
          }
          if (isViewingOwnProfile && !skipBlockingIosFollowups) {
            await syncPublicFaceVerificationMediaIfNeeded(profileUserId, firebaseProfile, window.currentUserPrivateProfile);
            await enforceFaceVerificationIntegrity(profileUserId, firebaseProfile, window.currentUserPrivateProfile);
          }
          window.currentUserProfile = firebaseProfile;
          if (!skipBlockingIosFollowups) {
            await reconcileProfileStatisticsIfNeeded(profileUserId, firebaseProfile, isViewingOwnProfile);
          }
          finishProfileLoading();
          loadUserProfile(firebaseProfile);
          profileTrace('render:success', {
            userId: String(profileUserId || ''),
            viewerContext: isViewingOwnProfile ? 'own_profile' : 'other_profile'
          });
          maybeStartFaceVerificationAfterSignup(firebaseProfile, isViewingOwnProfile);
        } else {
          // Profile not found
          if (isViewingOwnProfile) {
          // User is authenticated but has no profile - redirect to sign-up
          console.log('⚠️ No profile found, redirecting to complete sign-up...');
          profileTrace('render:error', 'own_profile_missing_redirect_signup');
          finishProfileLoading();
          window.location.href = 'sign-up.html?complete=true';
          return;
          } else {
            // Viewing someone else's profile that doesn't exist
            console.error('❌ Profile not found for user:', profileUserId);
            profileTrace('render:error', 'other_profile_not_found');
            finishProfileLoading();
            showProfileError('User profile not found.');
            return;
          }
        }
      } else {
        throw new Error('getUserProfile function not available');
      }
      
    } catch (error) {
      console.error('❌ Error loading Firebase profile:', error);
      profileTrace('render:error', (error && error.message) ? error.message : String(error));
      finishProfileLoading();
      // Show error message instead of falling back to mock
      showProfileError('Failed to load profile. Please try again.');
    }
    
  } else {
    console.error('❌ Firebase mode is disabled. Mock profile mode is removed.');
    profileTrace('render:error', 'firebase_mode_disabled');
    finishProfileLoading();
    showProfileError('Profile service is unavailable. Firebase mode must be enabled.');
    return;
  }
}

/**
 * Show profile loading error (Firebase mode only)
 */
function showProfileError(message) {
  const profileContainer = document.querySelector('.profile-content-container');
  if (profileContainer) {
    setProfileShellVisibility(true);
    document.body.classList.remove('profile-preload');
    profileContainer.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; 
                  min-height: 50vh; text-align: center; padding: 40px;">
        <div style="font-size: 60px; margin-bottom: 20px;">😔</div>
        <h2 style="color: #ef4444; margin-bottom: 16px;">Unable to Load Profile</h2>
        <p style="color: #9ca3af; margin-bottom: 24px;">${message}</p>
        <button onclick="location.reload()" 
                style="background: #10b981; color: white; padding: 12px 24px; 
                       border-radius: 8px; border: none; cursor: pointer; font-size: 16px;">
          Try Again
        </button>
      </div>
    `;
    profileContainer.style.visibility = 'visible';
    profileContainer.style.opacity = '1';
  }
}

/**
 * Show loading state while profile is being fetched - CLEAN SLATE
 */
function getProfileLoadingCopy() {
  // If profile is opened with a userId param, it is likely another user's profile.
  const requestedProfileUserId = new URLSearchParams(window.location.search).get('userId');
  if (requestedProfileUserId) {
    return {
      title: 'Loading Profile',
      subtitle: 'Getting this profile ready... ✨'
    };
  }

  return {
    title: 'Loading Your Profile',
    subtitle: 'Getting everything ready for you... ✨'
  };
}

function showProfileLoadingState(copy = {}) {
  const title = copy.title || 'Loading Your Profile';
  const subtitle = copy.subtitle || 'Getting everything ready for you... ✨';

  // Completely hide all profile shell content
  setProfileShellVisibility(false);
  
  // Create full-screen loading overlay with fun animated emojis
  let loadingIndicator = document.getElementById('profileLoadingIndicator');
  if (!loadingIndicator) {
    loadingIndicator = document.createElement('div');
    loadingIndicator.id = 'profileLoadingIndicator';
    loadingIndicator.innerHTML = `
      <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                  background: linear-gradient(180deg, #0f1419 0%, #1a202c 30%, #242936 50%, #1a202c 70%, #0f1419 100%);
                  z-index: 9999; display: flex; align-items: center; justify-content: center;
                  flex-direction: column;">
        
        <!-- Fun Animated Emoji Parade -->
        <div style="font-size: 48px; margin-bottom: 24px; display: flex; gap: 20px;">
          <span style="animation: wave 1.5s ease-in-out infinite; animation-delay: 0s; display: inline-block;">👋</span>
          <span style="animation: pulse 1.2s ease-in-out infinite; animation-delay: 0.2s; display: inline-block;">🎯</span>
          <span style="animation: wave 1.5s ease-in-out infinite; animation-delay: 0.4s; display: inline-block;">⭐</span>
          <span style="animation: pulse 1.2s ease-in-out infinite; animation-delay: 0.6s; display: inline-block;">🔥</span>
        </div>
        
        <!-- Glowing Spinner -->
        <div style="position: relative; margin-bottom: 24px;">
          <div style="width: 64px; height: 64px; border: 4px solid rgba(16, 185, 129, 0.15); 
                      border-top-color: #10b981; border-radius: 50%; 
                      animation: spin 0.8s linear infinite;
                      box-shadow: 0 0 30px rgba(16, 185, 129, 0.3);"></div>
          <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                      font-size: 24px; animation: heartbeat 1s ease-in-out infinite;">🚀</div>
        </div>
        
        <div style="color: #10b981; font-size: 24px; font-weight: 700; margin-bottom: 10px;
                    text-shadow: 0 0 20px rgba(16, 185, 129, 0.4);">
          ${title}
        </div>
        <div style="color: #6b7280; font-size: 15px; animation: fadeInOut 2s ease-in-out infinite;">
          ${subtitle}
        </div>
        
        <!-- Animated dots -->
        <div style="margin-top: 20px; display: flex; gap: 8px;">
          <div style="width: 10px; height: 10px; background: #10b981; border-radius: 50%; 
                      animation: dotPulse 1.4s ease-in-out infinite; animation-delay: 0s;"></div>
          <div style="width: 10px; height: 10px; background: #10b981; border-radius: 50%; 
                      animation: dotPulse 1.4s ease-in-out infinite; animation-delay: 0.2s;"></div>
          <div style="width: 10px; height: 10px; background: #10b981; border-radius: 50%; 
                      animation: dotPulse 1.4s ease-in-out infinite; animation-delay: 0.4s;"></div>
        </div>
      </div>
      <style>
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(20deg); }
          75% { transform: rotate(-20deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        @keyframes heartbeat {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.15); }
        }
        @keyframes fadeInOut {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes dotPulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.3); opacity: 1; }
        }
      </style>
    `;
    document.body.appendChild(loadingIndicator);
  }
}

/**
 * Hide loading state when profile is ready
 */
function hideProfileLoadingState() {
  // Show all profile shell content with fade-in
  setProfileShellVisibility(true);
  document.body.classList.remove('profile-preload');
  
  // Remove loading indicator with fade
  const loadingIndicator = document.getElementById('profileLoadingIndicator');
  if (loadingIndicator) {
    loadingIndicator.style.opacity = '0';
    loadingIndicator.style.transition = 'opacity 0.3s ease';
    setTimeout(() => loadingIndicator.remove(), 300);
  }
}

// Helper function to format account creation date for display
function formatRegistrationDate(accountCreated) {
  const date = new Date(accountCreated);
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

// Load user profile data (backend ready)
function loadUserProfile(userProfile) { // Main profile with dynamic verification states
  if (!userProfile) return;
  // Store reference for G-Coins purchase system
  window.currentUserProfile = userProfile;
  // Update user name (updated field name)
  const nameElement = document.querySelector('.full-name');
  if (nameElement && userProfile.fullName) {
    nameElement.textContent = userProfile.fullName;
    nameElement.title = userProfile.fullName;
    adjustProfileNameSize();
  }
  
  // Update user photo (updated field name - check both profilePhoto and profileImage)
  const photoElement = document.getElementById('profilePhoto');
  if (photoElement && (userProfile.profilePhoto || userProfile.profileImage)) {
    // Reset loaded state before changing src (for fade-in effect)
    photoElement.classList.remove('loaded');
    photoElement.src = userProfile.profilePhoto || userProfile.profileImage;
    photoElement.alt = userProfile.fullName || 'User Profile';
  }
  
  // Update star rating and review count
  const starsContainer = document.getElementById('profileStars');
  const reviewsCountElement = document.getElementById('reviewsCount');
  
  // Get rating value from Firebase fields (averageRating) or fallback to old format
  const ratingValue = userProfile.averageRating !== undefined 
    ? userProfile.averageRating 
    : (typeof userProfile.rating === 'number' ? userProfile.rating : userProfile.rating?.average);
  
  // Get review count from Firebase fields (totalReviews) or fallback to old format
  const reviewCount = userProfile.totalReviews !== undefined
    ? userProfile.totalReviews
    : (userProfile.reviewCount || userProfile.rating?.totalReviews || 0);
  
  if (starsContainer && ratingValue !== undefined) {
    starsContainer.setAttribute('data-rating', ratingValue);
    renderStars(starsContainer, ratingValue);
    starsContainer.setAttribute('data-count', reviewCount);
    console.log(`⭐ Profile rating updated: ${ratingValue} stars with ${reviewCount} reviews`);
  }
  
  if (reviewsCountElement) {
    reviewsCountElement.textContent = reviewCount;
  }
  
  // Update social media links (make icons clickable if URLs provided)
  updateSocialLinks(userProfile);
  
  // Update user information section
  populateUserInformation(userProfile);
  
  // Update badge and account button visibility
  updateBadgeVisibility(userProfile);
  
  console.log(`Profile loaded for: ${userProfile.fullName}`);
}

const PROFILE_STATS_DEFAULTS = {
  worker: {
    totalGigsAccepted: 0,
    totalGigsCompleted: 0,
    totalGigsResigned: 0,
    totalGigsRemoved: 0,
    totalEarned: 0,
    yearlyStats: {}
  },
  customer: {
    totalGigsPosted: 0,
    totalGigsCompleted: 0,
    totalWorkersFired: 0,
    totalWorkersQuit: 0,
    totalSpent: 0,
    yearlyStats: {}
  }
};

function getNestedValue(source, path) {
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), source);
}

async function reconcileProfileStatisticsIfNeeded(userId, userProfile, isViewingOwnProfile) {
  if (!isViewingOwnProfile || !userId || !userProfile) return;
  if (typeof firebase === 'undefined' || !firebase.firestore) return;

  const checks = [
    { path: 'worker.totalGigsAccepted', type: 'number' },
    { path: 'worker.totalGigsCompleted', type: 'number' },
    { path: 'worker.totalGigsResigned', type: 'number' },
    { path: 'worker.totalGigsRemoved', type: 'number' },
    { path: 'worker.totalEarned', type: 'number' },
    { path: 'worker.yearlyStats', type: 'object' },
    { path: 'customer.totalGigsPosted', type: 'number' },
    { path: 'customer.totalGigsCompleted', type: 'number' },
    { path: 'customer.totalWorkersFired', type: 'number' },
    { path: 'customer.totalWorkersQuit', type: 'number' },
    { path: 'customer.totalSpent', type: 'number' },
    { path: 'customer.yearlyStats', type: 'object' }
  ];

  const updateData = {};
  const localStats = userProfile.statistics || {};

  checks.forEach(({ path, type }) => {
    const currentValue = getNestedValue(localStats, path);
    const defaultValue = getNestedValue(PROFILE_STATS_DEFAULTS, path);
    const isValid = type === 'number'
      ? Number.isFinite(currentValue)
      : (currentValue && typeof currentValue === 'object' && !Array.isArray(currentValue));
    if (!isValid) {
      updateData[`statistics.${path}`] = defaultValue;
    }
  });

  if (Object.keys(updateData).length === 0) return;

  try {
    await firebase.firestore().collection('users').doc(userId).update(updateData);
    console.log('✅ Reconciled missing profile statistics fields');
    userProfile.statistics = {
      worker: {
        ...PROFILE_STATS_DEFAULTS.worker,
        ...(userProfile.statistics?.worker || {})
      },
      customer: {
        ...PROFILE_STATS_DEFAULTS.customer,
        ...(userProfile.statistics?.customer || {})
      }
    };
  } catch (error) {
    console.warn('⚠️ Profile statistics reconciliation skipped:', error);
  }
}

// Populate user information section (backend ready)
function populateUserInformation(userProfile) {
  // Update registered since (from accountCreated timestamp)
  const registeredSinceElement = document.getElementById('registeredSince');
  if (registeredSinceElement && userProfile.accountCreated) {
    registeredSinceElement.textContent = formatRegistrationDate(userProfile.accountCreated);
  }
  
  // Update user summary (updated field name)
  const userSummaryElement = document.getElementById('userSummary');
  if (userSummaryElement && userProfile.userSummary) {
    userSummaryElement.textContent = userProfile.userSummary;
  }
  
  // Display activity statistics
  displayActivityStatistics(userProfile);
}

// ===== VERIFICATION SYSTEM BACKEND MAPPING =====

/*
 * COMPREHENSIVE VERIFICATION OVERLAY SYSTEM:
 * 
 * 1. VERIFICATION STATES:
 *    - businessVerified: true  → Shows "BUSINESS VERIFIED" badge → Opens Business Prestige Overlay
 *    - proVerified: true       → Shows "PRO VERIFIED" badge → Opens Pro Prestige Overlay (TO BE CREATED)
 *    - Neither verified        → Shows "NOT VERIFIED YET" badge → Opens Not Verified Overlay
 * 
 * 2. BADGE VISIBILITY LOGIC (updateBadgeVisibility function):
 *    if (userProfile.verification.businessVerified) {
 *      Show: businessVerifiedBadge + cursor pointer + click → Business Prestige Overlay
 *    } else if (userProfile.verification.proVerified) {
 *      Show: proVerifiedBadge + cursor pointer + click → Pro Prestige Overlay (TODO)
 *    } else {
 *      Show: newUserBadge ("NOT VERIFIED YET") + cursor pointer + click → Not Verified Overlay
 *    }
 * 
 * 3. FIREBASE DATA STRUCTURE:
 *    /users/{userId}/verification: {
 *      businessVerified: boolean,
 *      proVerified: boolean,
 *      verificationDate: timestamp,
 *      verificationLevel: string ('none', 'pro', 'business'),
 *      idSubmitted: boolean,
 *      eligibleForSubmission: boolean
 *    }
 * 
 * 4. SECURITY RULES:
 *    - Only verified admins can update verification status
 *    - Users can read their own verification status
 *    - Public profiles show verification badges publicly
 * 
 * 5. CLOUD FUNCTIONS NEEDED:
 *    - processVerificationRequest(userId, documents)
 *    - updateVerificationStatus(userId, level, approved)
 *    - notifyVerificationComplete(userId, level)
 * 
 * 6. TODO - PRO VERIFIED OVERLAY:
 *    Create proPrestigeOverlay similar to businessPrestigeOverlay but with:
 *    - Green/blue color theme instead of gold
 *    - "PRO VERIFIED" title with ⭐ icon
 *    - "Trusted Community Member" subtitle
 *    - Different feature list (ID verified, priority listing, etc.)
 *    - Same safety disclaimer structure
 */

// ===== FIREBASE BACKEND INTEGRATION DOCUMENTATION =====
/*
 * FIREBASE INTEGRATION CHECKLIST FOR PRODUCTION:
 * 
 * 1. USER AUTHENTICATION
 *    - Replace isUserLoggedIn() mock logic with firebase.auth().onAuthStateChanged()
 *    - Update getCurrentUserId() to use firebase.auth().currentUser.uid
 *    - Add proper error handling for authentication failures
 *    
 *    ACCOUNT SETTINGS ACCESS CONTROL:
 *    - openAccountSettingsIfOwner() guards ALL entry points to Account Settings
 *    - Account button visibility controlled by updateBadgeVisibility()
 *    - Profile photo clickability also controlled by updateBadgeVisibility()
 *    - isOwnProfile() must compare firebase.auth().currentUser.uid with profile's userId
 *    - getProfileUserId() should extract userId from URL params (e.g., /profile?userId=xxx)
 * 
 * 2. FIRESTORE DATA STRUCTURE
 *    Required Collections:
 *    
 *    /users/{userId}
 *      - fullName: string
 *      - profilePhoto: string (URL)
 *      - dateOfBirth: timestamp
 *      - educationLevel: string
 *      - userSummary: string
 *      - accountCreated: timestamp
 *      - rating: number
 *      - reviewCount: number
 *      - socialMedia: {facebook: string, instagram: string, linkedin: string}
 *      - verification: {
 *          businessVerified: boolean,
 *          proVerified: boolean,
 *          verificationDate: timestamp,
 *          status: string ('none', 'pending', 'approved', 'rejected'),
 *          pendingRequestId: string,
 *          submittedAt: timestamp,
 *          idSubmitted: boolean,
 *          eligibleForSubmission: boolean
 *        }
 *      - wallet: {
 *          gCoinsBalance: number,
 *          lastTopUp: timestamp,
 *          totalSpent: number,
 *          totalPurchased: number
 *        }
 * 
 *    /transactions/{transactionId}
 *      - userId: string
 *      - amount: number (PHP)
 *      - coins: number
 *      - verification: string | null ('pro', 'business', null)
 *      - timestamp: timestamp
 *      - paymentMethod: string
 *      - status: string ('pending', 'completed', 'failed')
 * 
 * 3. PAYMENT INTEGRATION
 *    - Integrate with Philippine payment gateways (GCash, PayMaya, Credit Card)
 *    - Add webhook handlers for payment confirmation
 *    - Implement transaction logging and reconciliation
 * 
 * 
 *    /verification_requests/{requestId}
 *      - userId: string
 *      - fileUrl: string (Firebase Storage URL)
 *      - fileName: string
 *      - fileSize: number
 *      - status: string ('pending', 'approved', 'rejected')
 *      - submittedAt: timestamp
 *      - reviewedAt: timestamp
 *      - reviewedBy: string (admin userId)
 *      - rejectionReason: string
 *      - verificationType: string ('id_verification', 'business_verification')
 * 
 *    /admin_notifications/{notificationId}
 *      - type: string ('verification_request', 'payment_received', etc.)
 *      - userId: string
 *      - requestId: string
 *      - message: string
 *      - createdAt: timestamp
 *      - read: boolean
 * 
 * 4. FIREBASE STORAGE STRUCTURE
 *    /verification_ids/{userId}/{timestamp}_{filename}
 *      - Store uploaded ID documents securely
 *      - Implement proper access controls (admin-only read)
 *      - Set up automatic deletion after verification completion
 * 
 * 5. VERIFICATION SYSTEM WORKFLOW
 *    - Create admin panel for manual verification approval
 *    - Add document upload for ID verification (✅ IMPLEMENTED)
 *    - Implement automated verification workflows
 *    - Set up email notifications for status updates
 *    - Add appeal process for rejected verifications
 * 
 * 6. CLOUD FUNCTIONS REQUIRED
 *    - onVerificationSubmitted: Trigger admin notifications
 *    - processVerificationApproval: Update user verification status
 *    - sendVerificationEmails: Email confirmation and status updates
 *    - cleanupExpiredDocuments: Remove old ID files from storage
 * 
 * 7. REFERRAL SYSTEM BACKEND REQUIREMENTS
 *    
 *    /referrals/{referralId}
 *      - referralCode: string (unique, indexed for fast lookup)
 *      - referredBy: string (userId of referrer)
 *      - referredUser: string (userId of new signup)
 *      - signupDate: timestamp
 *      - verified: boolean (email/phone verification completed)
 *      - socialLoginProvider: string ('facebook', 'google', 'instagram')
 *      - rewardEarned: number (PHP value earned by referrer)
 *      - gCoinsAwarded: number (G-Coins awarded to referrer)
 *      - status: string ('pending', 'verified', 'rejected', 'expired')
 *    
 *    /referral_tracking/{userId}
 *      - totalReferrals: number
 *      - verifiedReferrals: number
 *      - totalEarned: number (PHP)
 *      - gCoinsEarned: number
 *      - proEligible: boolean (>= 10 verified referrals)
 *      - businessEligible: boolean (>= 20 verified referrals)
 *      - lastReferralDate: timestamp
 *      - referralCode: string (user's unique code)
 *      - rewardsClaimHistory: array of claim records
 *    
 *    /referral_codes/{code} (for fast code lookup)
 *      - userId: string
 *      - createdAt: timestamp
 *      - active: boolean
 *    
 * 8. REFERRAL CLOUD FUNCTIONS REQUIRED
 *    - processNewSignup: Validate referral codes, check for abuse
 *    - updateReferralProgress: Award G-Coins and verification eligibility
 *    - validateSocialLogin: Prevent fake accounts with duplicate social IDs
 *    - processReferralRewards: Calculate and distribute rewards
 *    - checkVerificationEligibility: Update user verification status
 *    - preventReferralAbuse: Rate limiting, IP checking, device fingerprinting
 *    
 * 9. REFERRAL SYSTEM VALIDATION RULES
 *    - Only one referral reward per unique social media account
 *    - Referred user must complete email/phone verification
 *    - Referred user must remain active for 30 days to qualify
 *    - Maximum 20 referrals per referrer (stops at Business level)
 *    - G-Coins awarded in batches: 25 G-Coins at 10 signups, 50 G-Coins total at 20 signups
 *    - Each signup worth ₱25, total rewards capped at ₱1,250 (₱250 Pro + ₱500 Business + ₱500 G-Coins)
 *    - Verification badges awarded automatically when thresholds met
 *    
 * 10. SECURITY RULES
 *    - Users can only read/write their own profile data
 *    - Wallet transactions require server-side verification
 *    - Verification status changes require admin approval
 *    - ID documents in Storage accessible only to admins and document owner
 *    - Verification requests readable only by user and admins
 *    - Referral data readable only by referrer and admin
 *    - Referral code creation requires authentication
 *    - Signup attribution validated server-side only
 */

// ===== PRODUCTION FIREBASE FUNCTIONS =====

// Production function to load user profile from Firebase
async function loadUserProfileFromFirebase(userId) {
  try {
    const userDoc = await firebase.firestore().collection('users').doc(userId).get();
    if (userDoc.exists) {
      const userData = userDoc.data();
      loadUserProfile(userData);
    } else {
      console.error('User profile not found');
      // Handle new user creation flow
    }
  } catch (error) {
    console.error('Error loading user profile:', error);
    // Handle error state
  }
}

// Production function to update G-Coins balance in Firebase
async function updateGCoinsInFirebase(userId, newBalance, transactionData) {
  try {
    const batch = firebase.firestore().batch();
    
    // Update user wallet
    const userRef = firebase.firestore().collection('users').doc(userId);
    batch.update(userRef, {
      'wallet.gCoinsBalance': newBalance,
      'wallet.lastTopUp': firebase.firestore.FieldValue.serverTimestamp(),
      'wallet.totalPurchased': firebase.firestore.FieldValue.increment(transactionData.coins)
    });
    
    // Log transaction
    const transactionRef = firebase.firestore().collection('transactions').doc();
    batch.set(transactionRef, {
      userId: userId,
      amount: transactionData.amount,
      coins: transactionData.coins,
      verification: transactionData.verification,
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      status: 'completed'
    });
    
    await batch.commit();
    console.log('G-Coins balance updated successfully');
  } catch (error) {
    console.error('Error updating G-Coins balance:', error);
    throw error;
  }
}

// Production function to update verification status in Firebase
async function updateVerificationInFirebase(userId, verificationType) {
  try {
    const updateData = {
      'verification.verificationDate': firebase.firestore.FieldValue.serverTimestamp()
    };
    
    if (verificationType === 'pro') {
      updateData['verification.proVerified'] = true;
    } else if (verificationType === 'business') {
      updateData['verification.businessVerified'] = true;
    }
    
    await firebase.firestore().collection('users').doc(userId).update(updateData);
    console.log('Verification status updated successfully');
  } catch (error) {
    console.error('Error updating verification status:', error);
    throw error;
  }
}

// Production function to submit ID for verification
async function submitIdForVerification(userId, file) {
  try {
    // 1. Upload file to Firebase Storage
    const storageRef = firebase.storage().ref();
    const idRef = storageRef.child(`verification_ids/${userId}/id.jpg`);
    
    console.log('Uploading ID file to Firebase Storage...');
    const uploadTask = await idRef.put(file);
    const downloadUrl = await uploadTask.ref.getDownloadURL();
    if (typeof deleteStaleVerificationIdFiles === 'function') {
      await deleteStaleVerificationIdFiles(userId, [`verification_ids/${userId}/id.jpg`]);
    }
    
    // 2. Create verification request document
    const verificationData = {
      userId: userId,
      fileUrl: downloadUrl,
      fileName: file.name,
      fileSize: file.size,
      status: 'pending', // pending, approved, rejected
      submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
      reviewedAt: null,
      reviewedBy: null,
      rejectionReason: null,
      verificationType: 'id_verification' // or 'business_verification'
    };
    
    const verificationRef = await firebase.firestore()
      .collection('verification_requests')
      .add(verificationData);
    
    // 3. Update user status to indicate pending verification
    await firebase.firestore().collection('users').doc(userId).update({
      'verification.status': 'pending',
      'verification.pendingRequestId': verificationRef.id,
      'verification.submittedAt': firebase.firestore.FieldValue.serverTimestamp()
    });
    
    // 4. Send notification to admin (Cloud Function trigger)
    // This would be handled by a Firebase Cloud Function
    await firebase.firestore().collection('admin_notifications').add({
      type: 'verification_request',
      userId: userId,
      requestId: verificationRef.id,
      message: `New verification request from user ${userId}`,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      read: false
    });
    
    console.log('ID verification request submitted successfully');
    return verificationRef.id;
    
  } catch (error) {
    console.error('Error submitting ID for verification:', error);
    throw error;
  }
}

// Production function to check verification status
async function checkVerificationStatus(userId) {
  try {
    const userDoc = await firebase.firestore().collection('users').doc(userId).get();
    
    if (userDoc.exists) {
      const userData = userDoc.data();
      return {
        status: userData.verification?.status || 'none',
        businessVerified: userData.verification?.businessVerified || false,
        proVerified: userData.verification?.proVerified || false,
        faceVerified: userData.verification?.faceVerified || false,
        pendingRequestId: userData.verification?.pendingRequestId || null
      };
    }
    
    return { status: 'none', businessVerified: false, proVerified: false, faceVerified: false };
  } catch (error) {
    console.error('Error checking verification status:', error);
    throw error;
  }
}

// ===== CLEANUP AND MEMORY MANAGEMENT =====

// Simple cleanup function appropriate for traditional websites
function cleanupProfilePage() {
  console.log('🧹 Starting profile page cleanup...');
  
  // Clear global references (important for Firebase integration)
  window.currentUserProfile = null;
  selectedPackage = null;
  selectedIdFile = null;
  selectedSelfieFile = null;
  
  // Ensure overlays are closed and body scrolling is restored
  document.body.style.overflow = '';
  
  // Close any active overlays (using 'active' class)
  const activeOverlays = ['accountOverlay', 'gCoinsOverlay', 'purchaseSuccessOverlay', 'verificationOverlay', 'businessPrestigeOverlay', 'proPrestigeOverlay', 'facePrestigeOverlay', 'notVerifiedOverlay', 'explanationOverlay'];
  activeOverlays.forEach(overlayId => {
    const overlay = document.getElementById(overlayId);
    if (overlay && overlay.classList.contains('active')) {
      overlay.classList.remove('active');
    }
  });
  
  // Close edit profile overlay (uses 'show' class)
  const editProfileOverlay = document.getElementById('editProfileOverlay');
  if (editProfileOverlay && editProfileOverlay.classList.contains('show')) {
    editProfileOverlay.classList.remove('show');
  }

  // Clear review caches to avoid long-session accumulation.
  if (window.__profileReviewDataCache && typeof window.__profileReviewDataCache.clear === 'function') {
    window.__profileReviewDataCache.clear();
  }
  if (window.__profileReviewRequestCache && typeof window.__profileReviewRequestCache.clear === 'function') {
    window.__profileReviewRequestCache.clear();
  }
  
  console.log('🧹 Profile page cleanup completed');
}

// Use pagehide to preserve bfcache on back/forward navigation.
// If event.persisted is true, browser is storing this page in bfcache,
// so we skip cleanup to keep instant back navigation.
window.addEventListener('pagehide', (event) => {
  if (event.persisted) return;
  cleanupProfilePage();
});

// Production initialization (currently commented for development)
/*
firebase.auth().onAuthStateChanged((user) => {
  if (user) {
    loadUserProfileFromFirebase(user.uid);
  } else {
    // Redirect to login page
    window.location.href = '/login.html';
  }
});
*/

// Star Rating System
function renderStars(container, rating) {
  if (!container) return;
  
  const stars = container.querySelectorAll('.star');
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  
  stars.forEach((star, index) => {
    // Clear existing classes
    star.classList.remove('filled', 'half-filled');
    
    if (index < fullStars) {
      // Full stars
      star.classList.add('filled');
    } else if (index === fullStars && hasHalfStar) {
      // Half star
      star.classList.add('half-filled');
    }
    // Else: empty star (default state)
  });
}

function initializeStarRating() {
  const starsContainer = document.getElementById('profileStars');
  const reviewsCountElement = document.getElementById('reviewsCount');
  
  if (starsContainer) {
    const rating = parseFloat(starsContainer.getAttribute('data-rating')) || 0;
    const count = parseInt(starsContainer.getAttribute('data-count')) || 0;
    
    // Render the stars based on rating
    renderStars(starsContainer, rating);
    
    // Update the reviews count display
    if (reviewsCountElement) {
      reviewsCountElement.textContent = count;
    }
    
    console.log(`Profile rating initialized: ${rating} stars with ${count} reviews`);
  }
}

// Update star rating (for future Firebase integration)
function updateProfileRating(newRating, newCount) {
  const starsContainer = document.getElementById('profileStars');
  const reviewsCountElement = document.getElementById('reviewsCount');
  
  if (starsContainer) {
    // Update data attributes
    starsContainer.setAttribute('data-rating', newRating);
    starsContainer.setAttribute('data-count', newCount);
    
    // Re-render stars
    renderStars(starsContainer, newRating);
    
    // Update count display
    if (reviewsCountElement) {
      reviewsCountElement.textContent = newCount;
    }
    
    console.log(`Profile rating updated: ${newRating} stars with ${newCount} reviews`);
  }
}

// Available user thumbnails (excluding Peter's own photo)
const availableUserThumbnails = [
  "public/users/User-02.jpg",
  "public/users/User-03.jpg", 
  "public/users/User-04.jpg",
  "public/users/User-05.jpg",
  "public/users/User-06.jpg",
  "public/users/User-07.jpg",
  "public/users/User-08.jpg",
  "public/users/User-09.jpg",
  "public/users/User-10.jpg",
  "public/users/User-11.jpg"
];

// Function to get random user thumbnail
function getRandomUserThumbnail() {
  const randomIndex = Math.floor(Math.random() * availableUserThumbnails.length);
  return availableUserThumbnails[randomIndex];
}

// Review data - will be loaded from Firebase when available
// Empty arrays = "No reviews yet" message shown
const sampleCustomerReviews = [];
const sampleWorkerReviews = [];

// ═══════════════════════════════════════════════════════════════
// FIREBASE REVIEWS INTEGRATION
// ═══════════════════════════════════════════════════════════════

/**
 * Get user ID from profile being viewed (not necessarily the logged-in user)
 * @returns {string|null} User ID of the profile being viewed
 */
function getUserIdFromProfile() {
  return getProfileUserId();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(url, fallback = '') {
  if (!url) return fallback;
  try {
    const parsed = new URL(url, window.location.href);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch (error) {
    // fall through
  }
  return fallback;
}

const REVIEW_PAGE_FIRST = 15;
const REVIEW_PAGE_MORE = 15;
const reviewPageState = window.__profileReviewPageState || new Map();
window.__profileReviewPageState = reviewPageState;

function getReviewStateKey(userId, role) {
  return `${userId}:${role}`;
}

function getReviewPageState(userId, role) {
  return reviewPageState.get(getReviewStateKey(userId, role)) || null;
}

/**
 * Fetch reviews for a user from Firestore
 * @param {string} userId - The user ID to fetch reviews for
 * @param {string} role - 'customer' or 'worker' - the role being reviewed
 * @returns {Promise<Array>} Array of formatted review objects
 */
function reviewCreatedAtDate(createdAt) {
  if (!createdAt) return null;
  if (typeof createdAt.seconds === 'number') return new Date(createdAt.seconds * 1000);
  if (typeof createdAt.toDate === 'function') {
    try { return createdAt.toDate(); } catch (_) { return null; }
  }
  const parsed = new Date(createdAt);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

async function fetchUserReviews(userId, role, options = {}) {
  const emptyPage = { reviews: [], hasMore: false, cursor: null };
  try {
    console.log(`🔍 Fetching ${role} reviews for user:`, userId);
    const useTimedHttp = typeof isIOSWebKitBrowserForDataPath === 'function'
      && isIOSWebKitBrowserForDataPath();
    if (typeof getUserReviewsPage !== 'function') return emptyPage;

    const page = await getUserReviewsPage(userId, role, {
      limit: options.limit,
      cursor: options.cursor || null
    });
    const records = Array.isArray(page && page.reviews) ? page.reviews : [];

    console.log(`📊 Found ${records.length} ${role} reviews`);
    if (!records.length) {
      return { reviews: [], hasMore: false, cursor: null };
    }

    const userDocCache = new Map();
    const jobDocCache = new Map();

    const getReviewerPhoto = async (reviewerUserId) => {
      if (!reviewerUserId) return 'public/users/default-user.jpg';
      if (!userDocCache.has(reviewerUserId)) {
        userDocCache.set(reviewerUserId, (async () => {
          try {
            if (useTimedHttp && typeof fetchUserProfileViaFirestoreRest === 'function') {
              const restProfile = typeof withFirestoreReadTimeout === 'function'
                ? await withFirestoreReadTimeout(fetchUserProfileViaFirestoreRest(reviewerUserId), 8000)
                : await fetchUserProfileViaFirestoreRest(reviewerUserId);
              return restProfile?.profilePhoto || restProfile?.profileImage || 'public/users/default-user.jpg';
            }
            const reviewerDoc = await firebase.firestore().collection('users').doc(reviewerUserId).get();
            if (reviewerDoc && reviewerDoc.exists) {
              const reviewerData = reviewerDoc.data() || {};
              return reviewerData.profilePhoto || reviewerData.profileImage || 'public/users/default-user.jpg';
            }
          } catch (err) {
            console.warn('⚠️ Could not fetch reviewer thumbnail:', err);
          }
          return 'public/users/default-user.jpg';
        })());
      }
      return userDocCache.get(reviewerUserId);
    };

    const getJobDetails = async (jobId) => {
      if (!jobId) return { jobTitle: 'Completed Gig', jobPostUrl: null };
      if (!jobDocCache.has(jobId)) {
        jobDocCache.set(jobId, (async () => {
          try {
            if (useTimedHttp && typeof fetchJobByIdViaFirestoreRest === 'function') {
              const restJob = typeof withFirestoreReadTimeout === 'function'
                ? await withFirestoreReadTimeout(fetchJobByIdViaFirestoreRest(jobId), 8000)
                : await fetchJobByIdViaFirestoreRest(jobId);
              return {
                jobTitle: restJob?.title || 'Completed Gig',
                jobPostUrl: restJob?.jobPageUrl || null
              };
            }
            const jobDoc = await firebase.firestore().collection('jobs').doc(jobId).get();
            if (jobDoc && jobDoc.exists) {
              const jobData = jobDoc.data() || {};
              return {
                jobTitle: jobData.title || 'Completed Gig',
                jobPostUrl: jobData.jobPageUrl || null
              };
            }
          } catch (err) {
            console.warn('⚠️ Could not fetch job details:', err);
          }
          return { jobTitle: 'Completed Gig', jobPostUrl: null };
        })());
      }
      return jobDocCache.get(jobId);
    };

    const reviews = await Promise.all(records.map(async (data) => {
      const created = reviewCreatedAtDate(data.createdAt);
      const feedbackDate = created
        ? created.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : 'Recent';
      const stamped = data
        && typeof data.gigTitle === 'string'
        && typeof data.reviewerPhoto === 'string';
      let jobTitle = data.gigTitle;
      let jobPostUrl = data.gigLink || null;
      let userThumbnail = data.reviewerPhoto;
      if (!stamped) {
        userThumbnail = await getReviewerPhoto(data.reviewerUserId);
        const jobDetails = await getJobDetails(data.jobId);
        jobTitle = jobDetails.jobTitle;
        jobPostUrl = jobDetails.jobPostUrl;
      }

      return {
        jobTitle: jobTitle,
        feedbackDate: feedbackDate,
        rating: data.rating || 0,
        userThumbnail: userThumbnail,
        feedbackText: data.feedbackText || 'No feedback provided.',
        jobPostUrl: jobPostUrl,
        reviewId: data.id
      };
    }));

    console.log(`✅ Formatted ${reviews.length} ${role} reviews`);
    return {
      reviews: reviews,
      hasMore: page.hasMore === true,
      cursor: page.cursor || null
    };
  } catch (error) {
    console.error(`❌ Error fetching ${role} reviews:`, error);
    return emptyPage;
  }
}

// Create a review card element
function createReviewCard(reviewData) {
  const reviewCard = document.createElement('div');
  reviewCard.className = 'review-card';
  const safeJobPostUrl = sanitizeUrl(reviewData.jobPostUrl, '');
  
  // Add click functionality if jobPostUrl exists
  if (safeJobPostUrl) {
    reviewCard.style.cursor = 'pointer';
    reviewCard.addEventListener('click', function() {
      window.location.href = safeJobPostUrl;
    });
    
    // Add hover effect
    reviewCard.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-2px)';
      this.style.boxShadow = '0 4px 16px rgba(0,0,0,0.16)';
    });
    
    reviewCard.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
      this.style.boxShadow = '0 2px 8px rgba(0,0,0,0.12)';
    });
  }

  const safeJobTitle = escapeHtml(reviewData.jobTitle || 'Completed Gig');
  const safeFeedbackDate = escapeHtml(reviewData.feedbackDate || 'Recent');
  const safeUserThumbnail = escapeHtml(sanitizeUrl(reviewData.userThumbnail, 'public/users/default-user.jpg'));
  const safeFeedbackText = escapeHtml(reviewData.feedbackText || 'No feedback provided.');
  
  reviewCard.innerHTML = `
    <div class="review-job-title">${safeJobTitle}</div>
    <div class="review-feedback-section">
      <div class="review-feedback-left">
        <div class="review-feedback-date">${safeFeedbackDate}</div>
        <div class="review-rating">
          ${generateStarsHTML(reviewData.rating)}
        </div>
        <div class="review-feedback-label">FEEDBACK:</div>
      </div>
      <div class="review-user-thumbnail">
        <img src="${safeUserThumbnail}" alt="User thumbnail">
      </div>
    </div>
    <div class="review-feedback-text">
      ${safeFeedbackText}
    </div>
  `;
  
  return reviewCard;
}

// Generate stars HTML for review cards
function generateStarsHTML(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  let starsHTML = '';
  
  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      starsHTML += '<span class="star filled">★</span>';
    } else if (i === fullStars && hasHalfStar) {
      starsHTML += '<span class="star half-filled">★</span>';
    } else {
      starsHTML += '<span class="star">★</span>';
    }
  }
  
  return starsHTML;
}

function renderReviewEmptyState(container, profileName, roleLabel) {
  const safeProfileName = escapeHtml(profileName);
  container.innerHTML = `
    <div style="text-align: center; color: #e6d6ae; padding: 2rem;">
      <h3 style="color: #e6d6ae; font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem;">No Reviews Yet</h3>
      <p style="color: #bfc6d0; font-size: 1rem; line-height: 1.8;">All reviews of ${safeProfileName} as a ${roleLabel} will be displayed here.</p>
    </div>
  `;
}

function renderReviewCards(container, reviews) {
  container.innerHTML = '';
  reviews.forEach((review) => {
    container.appendChild(createReviewCard(review));
  });
}

function bindReviewListScroll(container, role) {
  const scroller = container.closest('.tab-scroll-container');
  if (!scroller || scroller.dataset.reviewScrollBound === role) return;
  scroller.dataset.reviewScrollBound = role;
  scroller.addEventListener('scroll', () => {
    const remaining = scroller.scrollHeight - (scroller.scrollTop + scroller.clientHeight);
    if (remaining > 280) return;
    const userId = getUserIdFromProfile();
    if (!userId) return;
    loadMoreProfileReviews(userId, role, container);
  }, { passive: true });
}

async function loadMoreProfileReviews(userId, role, container) {
  const state = getReviewPageState(userId, role);
  if (!state || state.loading || !state.hasMore) return;
  state.loading = true;
  try {
    const page = await fetchUserReviews(userId, role, {
      limit: REVIEW_PAGE_MORE,
      cursor: state.cursor
    });
    const incoming = Array.isArray(page.reviews) ? page.reviews : [];
    const seen = new Set(state.reviews.map((review) => String(review.reviewId || '')));
    incoming.forEach((review) => {
      const id = String(review.reviewId || '');
      if (id && seen.has(id)) return;
      if (id) seen.add(id);
      state.reviews.push(review);
      container.appendChild(createReviewCard(review));
    });
    state.cursor = page.cursor;
    state.hasMore = page.hasMore === true;
  } catch (error) {
    console.warn(`⚠️ Could not load more ${role} reviews:`, error);
  } finally {
    state.loading = false;
  }
}

async function populateReviewRole(role, containerId, roleLabel, sampleReviews) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const profileName = document.querySelector('.full-name')?.textContent || 'this user';
  const userId = getUserIdFromProfile();
  if (!userId) {
    const samples = Array.isArray(sampleReviews) ? sampleReviews : [];
    if (!samples.length) {
      renderReviewEmptyState(container, profileName, roleLabel);
      return;
    }
    renderReviewCards(container, samples);
    return;
  }

  const existing = getReviewPageState(userId, role);
  if (existing && existing.loading) return;
  if (existing && existing.loaded) {
    if (!existing.reviews.length) {
      renderReviewEmptyState(container, profileName, roleLabel);
    } else {
      renderReviewCards(container, existing.reviews);
    }
    bindReviewListScroll(container, role);
    return;
  }

  container.innerHTML = `
    <div style="text-align: center; color: #bfc6d0; padding: 2rem;">
      <div style="font-size: 2rem; margin-bottom: 1rem;">⏳</div>
      <p>Loading reviews...</p>
    </div>
  `;

  reviewPageState.set(getReviewStateKey(userId, role), {
    reviews: [],
    cursor: null,
    hasMore: true,
    loading: true,
    loaded: false
  });
  const page = await fetchUserReviews(userId, role, { limit: REVIEW_PAGE_FIRST, cursor: null });
  const reviews = Array.isArray(page.reviews) ? page.reviews : [];
  reviewPageState.set(getReviewStateKey(userId, role), {
    reviews: reviews,
    cursor: page.cursor || null,
    hasMore: page.hasMore === true,
    loading: false,
    loaded: true
  });

  if (!reviews.length) {
    renderReviewEmptyState(container, profileName, roleLabel);
  } else {
    renderReviewCards(container, reviews);
  }
  bindReviewListScroll(container, role);
  console.log(`✅ Displayed ${reviews.length} ${role} reviews`);
  await fillReviewListIfShort(userId, role, container);
}

async function fillReviewListIfShort(userId, role, container) {
  const scroller = container.closest('.tab-scroll-container');
  if (!scroller) return;
  let guard = 0;
  while (guard < 8) {
    const state = getReviewPageState(userId, role);
    if (!state || state.loading || !state.hasMore) return;
    if (scroller.scrollHeight > scroller.clientHeight + 40) return;
    guard += 1;
    await loadMoreProfileReviews(userId, role, container);
  }
}

async function populateCustomerReviews() {
  await populateReviewRole('customer', 'reviewsCustomerContainer', 'customer', sampleCustomerReviews);
}

async function populateWorkerReviews() {
  await populateReviewRole('worker', 'reviewsWorkerContainer', 'worker', sampleWorkerReviews);
}

// ═══════════════════════════════════════════════════════════════
// ACTIVITY STATISTICS DISPLAY
// ═══════════════════════════════════════════════════════════════

/**
 * Display user activity statistics (worker & customer)
 * @param {Object} userProfile - User profile data with statistics field
 */
function displayActivityStatistics(userProfile) {
  console.log('📊 Displaying activity statistics...', userProfile.statistics);
  
  // Get stats from profile (with fallback for users without stats field)
  const stats = userProfile.statistics || {
    worker: {
      totalGigsAccepted: 0,
      totalGigsCompleted: 0,
      totalGigsResigned: 0,
      totalGigsRemoved: 0,
      totalEarned: 0
    },
    customer: {
      totalGigsPosted: 0,
      totalGigsCompleted: 0,
      totalWorkersFired: 0,
      totalWorkersQuit: 0,
      totalSpent: 0
    }
  };

  const workerStats = stats.worker || {};
  const customerStats = stats.customer || {};
  window.__currentProfileActivityStats = {
    worker: workerStats,
    customer: customerStats
  };

  applyRoleYearView('worker', 'all', workerStats);
  applyRoleYearView('customer', 'all', customerStats);
  
  // Check if there's any activity
  const hasWorkerActivity =
    (workerStats.totalGigsAccepted || 0) > 0 ||
    (workerStats.totalGigsCompleted || 0) > 0 ||
    (workerStats.totalGigsResigned || 0) > 0 ||
    (workerStats.totalGigsRemoved || 0) > 0 ||
    (workerStats.totalEarned || 0) > 0;

  const hasCustomerActivity =
    (customerStats.totalGigsPosted || 0) > 0 ||
    (customerStats.totalGigsCompleted || 0) > 0 ||
    (customerStats.totalWorkersFired || 0) > 0 ||
    (customerStats.totalWorkersQuit || 0) > 0 ||
    (customerStats.totalSpent || 0) > 0;

  const hasAnyActivity = hasWorkerActivity || hasCustomerActivity;
  
  // Show/hide cards and no-activity message
  const workerCard = document.getElementById('workerStatsCard');
  const customerCard = document.getElementById('customerStatsCard');
  const noActivityMsg = document.getElementById('noActivityMessage');
  
  if (hasAnyActivity) {
    if (workerCard) workerCard.style.display = hasWorkerActivity ? 'block' : 'none';
    if (customerCard) customerCard.style.display = hasCustomerActivity ? 'block' : 'none';
    if (noActivityMsg) noActivityMsg.style.display = 'none';

    if (hasWorkerActivity) populateYearDropdown('worker', workerStats);
    if (hasCustomerActivity) populateYearDropdown('customer', customerStats);
  } else {
    if (workerCard) workerCard.style.display = 'none';
    if (customerCard) customerCard.style.display = 'none';
    if (noActivityMsg) noActivityMsg.style.display = 'block';
  }
  
  console.log('✅ Activity statistics displayed');
}

const METRIC_REASON_BREAKDOWN_CONFIG = {
  workerRemoved: {
    role: 'worker',
    mapKey: 'removedReasons',
    labels: [
      ['no_show', 'No-show / Unresponsive'],
      ['unqualified', 'Unqualified / Missing tools'],
      ['unable_to_complete', 'Unable to complete']
    ]
  },
  workerResigned: {
    role: 'worker',
    mapKey: 'resignedReasons',
    labels: [
      ['unable_to_complete', 'Unable to complete']
    ]
  },
  customerFired: {
    role: 'customer',
    mapKey: 'firedReasons',
    labels: [
      ['customer_cancelled', 'Plans changed / Cancelled']
    ]
  },
  customerQuit: {
    role: 'customer',
    mapKey: 'quitReasons',
    labels: [
      ['unsafe_environment', 'Unsafe environment'],
      ['inaccurate_description', 'Inaccurate gig description'],
      ['terms_changed', 'Schedule or pay issue']
    ]
  }
};

function renderMetricBreakdownInto(containerEl, metricKey) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  const cfg = metricKey ? METRIC_REASON_BREAKDOWN_CONFIG[metricKey] : null;
  const statsRoot = window.__currentProfileActivityStats || {};
  const reasonMap = cfg && statsRoot[cfg.role] && statsRoot[cfg.role][cfg.mapKey]
    ? statsRoot[cfg.role][cfg.mapKey]
    : null;

  if (!cfg || !reasonMap || typeof reasonMap !== 'object') {
    containerEl.style.display = 'none';
    return;
  }

  const rows = [];
  cfg.labels.forEach(([code, label]) => {
    const count = Number(reasonMap[code] || 0);
    if (count > 0) {
      rows.push({ label, count });
    }
  });

  if (rows.length === 0) {
    containerEl.style.display = 'none';
    return;
  }

  rows.forEach(({ label, count }) => {
    const row = document.createElement('div');
    row.className = 'metric-breakdown-row';
    const labelSpan = document.createElement('span');
    labelSpan.className = 'metric-breakdown-label';
    labelSpan.textContent = label;
    const countSpan = document.createElement('span');
    countSpan.className = 'metric-breakdown-count';
    countSpan.textContent = String(count);
    row.appendChild(labelSpan);
    row.appendChild(countSpan);
    containerEl.appendChild(row);
  });
  containerEl.style.display = 'block';
}

function openMetricInfoOverlay(title, description, emoji, metricKey) {
  const reopenBlockedUntil = window.__metricInfoReopenBlockedUntil || 0;
  if (Date.now() < reopenBlockedUntil) {
    return;
  }

  const overlay = document.getElementById('metricInfoOverlay');
  const titleEl = document.getElementById('metricInfoTitle');
  const descEl = document.getElementById('metricInfoDescription');
  const iconEl = document.getElementById('metricInfoIcon');
  const breakdownEl = document.getElementById('metricInfoBreakdown');

  if (!overlay || !titleEl || !descEl || !iconEl) return;

  titleEl.textContent = title || 'Metric Info';
  descEl.textContent = description || 'This metric shows related activity on your profile.';
  renderMetricBreakdownInto(breakdownEl, metricKey);
  if (emoji) {
    iconEl.textContent = emoji;
    iconEl.classList.remove('hidden');
  } else {
    iconEl.textContent = '';
    iconEl.classList.add('hidden');
  }

  overlay.hidden = false;
  overlay.style.display = 'flex';
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeMetricInfoOverlay(options = {}) {
  const blockOpenMs = typeof options.blockOpenMs === 'number' ? options.blockOpenMs : 260;
  window.__metricInfoReopenBlockedUntil = Date.now() + blockOpenMs;

  const overlay = document.getElementById('metricInfoOverlay');
  if (!overlay) return;

  overlay.classList.remove('active');
  overlay.hidden = true;
  overlay.style.display = 'none';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function initializeMetricInfoCards() {
  const overlay = document.getElementById('metricInfoOverlay');
  const closeFooterBtn = document.getElementById('metricInfoCloseFooterBtn');
  const modal = overlay ? overlay.querySelector('.metric-info-modal') : null;
  if (!overlay) return;

  if (!overlay.dataset.metricInfoBound) {
    const closeHandler = (event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      closeMetricInfoOverlay({ blockOpenMs: 320 });
    };

    const bindCloseControl = (button) => {
      if (!button) return;

      button.addEventListener('pointerdown', closeHandler);
      button.addEventListener('click', closeHandler);
      button.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          closeHandler(event);
        }
      });
    };

    bindCloseControl(closeFooterBtn);

    if (modal) {
      modal.addEventListener('click', (event) => {
        event.stopPropagation();
      });
      modal.addEventListener('pointerdown', (event) => {
        event.stopPropagation();
      });
    }

    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) {
        closeMetricInfoOverlay({ blockOpenMs: 220 });
      }
    });

    overlay.dataset.metricInfoBound = 'true';
  }

  const metricItems = document.querySelectorAll('.stat-item[data-metric-title][data-metric-description]');
  metricItems.forEach((item) => {
    if (item.dataset.metricCardBound === 'true') return;

    const title = item.getAttribute('data-metric-title') || 'Metric Info';
    const description = item.getAttribute('data-metric-description') || '';
    const emoji = item.getAttribute('data-metric-emoji') || '';
    const metricKey = item.getAttribute('data-metric-key') || '';
    const nestedYearDropdown = item.querySelector('.year-dropdown');

    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', `${title}. Tap for description.`);

    if (nestedYearDropdown) {
      nestedYearDropdown.addEventListener('pointerdown', (event) => event.stopPropagation());
      nestedYearDropdown.addEventListener('click', (event) => event.stopPropagation());
      nestedYearDropdown.addEventListener('keydown', (event) => event.stopPropagation());
    }

    item.addEventListener('click', (event) => {
      if (event.target && event.target.closest && event.target.closest('.stats-year-selector')) return;
      if (overlay.classList.contains('active')) return;
      openMetricInfoOverlay(title, description, emoji, metricKey);
    });

    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openMetricInfoOverlay(title, description, emoji, metricKey);
      }
    });

    item.dataset.metricCardBound = 'true';
  });
}

/**
 * Populate year dropdown for worker or customer
 * @param {string} role - 'worker' or 'customer'
 * @param {Object} roleStats - Role stats object
 */
function populateYearDropdown(role, roleStats) {
  const years = Object.keys(roleStats?.yearlyStats || {}).sort((a, b) => b - a);
  const dropdown = document.getElementById(`${role}YearDropdown`);
  const selector = document.getElementById(`${role}YearSelector`);
  
  if (!dropdown || !selector) return;
  
  selector.style.display = 'flex';
  
  dropdown.innerHTML = '<option value="all">All Time</option>';
  
  years.forEach(year => {
    const option = document.createElement('option');
    option.value = year;
    option.textContent = year;
    dropdown.appendChild(option);
  });
  
  dropdown.disabled = years.length === 0;
  dropdown.value = 'all';

  dropdown.onchange = function() {
    applyRoleYearView(role, this.value, roleStats);
  };
  
  console.log(`📅 Populated ${role} year dropdown with years:`, years);
}

function applyRoleYearView(role, year, roleStats) {
  const stats = roleStats || {};
  const yearlyData = stats.yearlyStats || {};
  const selectedYearData = year !== 'all' ? (yearlyData[year] || {}) : null;
  const scopeText = year === 'all' ? 'ALL-TIME' : `${year} ONLY`;

  if (role === 'worker') {
    const workerAcceptedEl = document.getElementById('workerGigsAccepted');
    const workerGigsEl = document.getElementById('workerGigsCompleted');
    const workerResignedEl = document.getElementById('workerGigsResigned');
    const workerRemovedEl = document.getElementById('workerGigsRemoved');
    const workerEarnedEl = document.getElementById('workerTotalEarned');
    const workerCompletedScopeEl = document.getElementById('workerGigsCompletedScope');
    const workerTotalScopeEl = document.getElementById('workerTotalScope');

    if (workerAcceptedEl) workerAcceptedEl.textContent = stats.totalGigsAccepted || 0;
    if (workerResignedEl) workerResignedEl.textContent = stats.totalGigsResigned || 0;
    if (workerRemovedEl) workerRemovedEl.textContent = stats.totalGigsRemoved || 0;

    const gigsCompletedValue = year === 'all'
      ? (stats.totalGigsCompleted || 0)
      : (selectedYearData.gigsCompleted || 0);
    const earnedValue = year === 'all'
      ? (stats.totalEarned || 0)
      : (selectedYearData.earned || 0);

    if (workerGigsEl) workerGigsEl.textContent = gigsCompletedValue;
    if (workerEarnedEl) workerEarnedEl.textContent = `₱${earnedValue.toLocaleString()}`;
    if (workerCompletedScopeEl) workerCompletedScopeEl.textContent = scopeText;
    if (workerTotalScopeEl) workerTotalScopeEl.textContent = scopeText;
    return;
  }

  const customerPostedEl = document.getElementById('customerGigsPosted');
  const customerGigsEl = document.getElementById('customerGigsCompleted');
  const customerFiredEl = document.getElementById('customerWorkersFired');
  const customerQuitEl = document.getElementById('customerWorkersQuit');
  const customerSpentEl = document.getElementById('customerTotalSpent');
  const customerCompletedScopeEl = document.getElementById('customerGigsCompletedScope');
  const customerTotalScopeEl = document.getElementById('customerTotalScope');

  if (customerPostedEl) customerPostedEl.textContent = stats.totalGigsPosted || 0;
  if (customerFiredEl) customerFiredEl.textContent = stats.totalWorkersFired || 0;
  if (customerQuitEl) customerQuitEl.textContent = stats.totalWorkersQuit || 0;

  const gigsCompletedValue = year === 'all'
    ? (stats.totalGigsCompleted || 0)
    : (selectedYearData.gigsCompleted || 0);
  const spentValue = year === 'all'
    ? (stats.totalSpent || 0)
    : (selectedYearData.spent || 0);

  if (customerGigsEl) customerGigsEl.textContent = gigsCompletedValue;
  if (customerSpentEl) customerSpentEl.textContent = `₱${spentValue.toLocaleString()}`;
  if (customerCompletedScopeEl) customerCompletedScopeEl.textContent = scopeText;
  if (customerTotalScopeEl) customerTotalScopeEl.textContent = scopeText;
}