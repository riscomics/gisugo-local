// GISUGO Sign-Up Form JavaScript
// 🔥 FIREBASE INTEGRATED

// Form elements
let form, submitBtn, loadingOverlay, successOverlay;

// Photo upload functionality
let photoPreview, photoInput, selectedPhoto = null;
let selectedPhotoDataUrl = null;

// Track authenticated user (from OAuth or login redirect)
let authenticatedUser = null;
// Signup method chosen by the user: 'oauth' (Facebook/Google) or 'phone_password'.
// Controls whether the password fields are shown/validated and which account-
// creation path the submit handler takes.
let signupMode = 'phone_password';
let isSigningUp = false; // Flag to prevent race conditions during signup
let currentSignupLang = 'english';
let signupSuccessMode = 'default';
const FULL_NAME_MAX_CHARS = 25;
const SUMMARY_MIN_CHARS = 2;
const SIGNUP_I18N = {
  english: {
    profilePhoto: 'Profile Photo',
    tapSelfie: 'Tap to Take a Clear Selfie',
    tapChange: 'Tap to Change Photo (Optional)',
    signupWith: 'Sign Up With',
    or: 'OR',
    signupPhone: 'Sign up with Phone Number',
    phoneVerification: '📱 Phone Verification',
    enterPhone: 'Enter Your Phone Number',
    sendCode: 'Send Verification Code',
    enterOtp: 'Enter 6-Digit Code',
    codeSentHint: 'Code sent to your phone',
    verifyContinue: 'Verify & Continue',
    resendCode: 'Resend Code',
    signupEmail: '📧 Sign up with Email',
    emailSignup: 'Email Sign Up',
    basicInfo: 'Basic Information',
    fullNameLabel: 'Full Name *',
    aboutMe: 'About Me',
    summaryLabel: 'Introduction & Summary *',
    aboutHint: 'Say a quick introduction about yourself to the Gisugo community. This is what other users will read on your profile.',
    backgroundOptional: 'User Background (Optional)',
    dobLabel: 'Date of Birth (Not shown on your public profile) *',
    educationLabel: 'Education Level (Not shown on your public profile)',
    socialOptional: 'Social Media (Optional)',
    socialHint: 'Link your social media to build trust with customers',
    agreePrefix: 'I agree to the',
    termsLink: 'Terms of Service',
    agreeAnd: 'and',
    privacyLink: 'Privacy Policy',
    createAccount: 'CREATE ACCOUNT',
    authSignedInWith: '✅ Signed in with {provider}',
    authCompleteProfile: 'Complete your profile below to continue',
    useDifferentAccount: 'Not you? Use a different account',
    fixHighlighted: 'Please complete the highlighted fields above',
    oauthHint: 'Skip making a password if you already use Facebook or Google.',
    or: 'OR',
    phonePasswordSignup: 'Sign Up with Phone & Password',
    phonePasswordHint: 'Use your phone number and a password. It works on every phone.',
    createPassword: 'Create a Password',
    createPasswordHint: "You'll sign in with your phone number and this password.",
    passwordLabel: 'Password *',
    confirmPasswordLabel: 'Confirm Password *',
    nameLockNote: "⚠️ Enter your real name correctly — it can't be changed later without admin approval.",
    phoneLabel: 'Phone Number *',
    phoneNote: '📞 Required. Gisugo customers can only contact workers with phone numbers.',
    phoneConsent: 'By continuing, you agree your phone number may be shared with a customer when you apply for or are hired for their gig.',
    intlPhoneWarnTitle: 'CHECK PHONE NUMBER CAREFULLY',
    intlPhoneWarn: 'A verification code will be sent by SMS.',
    intlPhoneOkay: 'OKAY',
    intlPhoneTitle: 'Verify your phone',
    intlPhoneBody: 'Enter the 6-digit code sent to your phone.',
    intlPhoneConfirm: 'Verify',
    intlPhoneResend: 'Resend code',
    intlPhoneCancel: 'Cancel',
    intlPhoneCancelled: 'Phone verification cancelled.',
    intlPhoneWait: 'Wait before requesting another code.',
    intlPhoneResent: 'A new code was sent.',
    emailOptionalLabel: 'Email Address (Optional)'
  },
  bisaya: {
    profilePhoto: 'Profile Photo',
    tapSelfie: 'Pislita para mokuha ug klaro nga selfie',
    tapChange: 'Pislita para usbon ang litrato (Opsyonal)',
    signupWith: 'PAAGI SA PAG-SIGN UP',
    or: 'O',
    signupPhone: 'Sign up gamit ang Phone Number',
    phoneVerification: '📱 Pag-verify sa Phone',
    enterPhone: 'Ibutang ang Imong Phone Number',
    sendCode: 'Ipadala ang Verification Code',
    enterOtp: 'Ibutang ang 6-Digit Code',
    codeSentHint: 'Na-send ang code sa imong phone',
    verifyContinue: 'Verify ug Padayon',
    resendCode: 'I-resend ang Code',
    signupEmail: '📧 Sign up gamit ang Email',
    emailSignup: 'Email Sign Up',
    basicInfo: 'Basic Information',
    fullNameLabel: 'Full Name *',
    aboutMe: 'About Me',
    summaryLabel: 'Introduction & Summary *',
    aboutHint: 'Magsulti og mubo nga introduction bahin nimo para sa Gisugo community. Mao ni ang basahon sa ubang users sa imong profile.',
    backgroundOptional: 'User Background (Optional)',
    dobLabel: 'Date of Birth (Not shown on your public profile) *',
    educationLabel: 'Education Level (Not shown on your public profile)',
    socialOptional: 'Social Media (Optional)',
    socialHint: 'I-link imong social media para mas mudako ang trust sa customers',
    agreePrefix: 'Mouyon ko sa',
    termsLink: 'Terms of Service',
    agreeAnd: 'ug',
    privacyLink: 'Privacy Policy',
    createAccount: 'CREATE ACCOUNT',
    authSignedInWith: '✅ Signed in with {provider}',
    authCompleteProfile: 'Kompletoha ang imong profile sa ubos aron makapadayon',
    useDifferentAccount: 'Dili ikaw? Gamita ang laing account',
    fixHighlighted: 'Palihug kompletoha ang mga gipasiugda nga field sa ibabaw',
    oauthHint: 'Laktawi ang paghimo og password kung naggamit ka na og Facebook o Google.',
    or: 'O',
    phonePasswordSignup: 'Mag-Sign Up gamit ang Phone & Password',
    phonePasswordHint: 'Gamita ang imong phone number ug usa ka password. Molihok ni sa tanang phone.',
    createPassword: 'Paghimo og Password',
    createPasswordHint: 'Mo-sign in ka gamit ang imong phone number ug kini nga password.',
    passwordLabel: 'Password *',
    confirmPasswordLabel: 'Kumpirmaha ang Password *',
    nameLockNote: '⚠️ Isulat ug tama ang tinuod nimong ngalan — dili na ni mausab human mag-sign up gawas kung aprobahan sa admin.',
    phoneLabel: 'Phone Number *',
    phoneNote: '📞 Kinahanglan. Ang mga customer sa Gisugo makakontak ra sa mga worker nga naay phone number.',
    phoneConsent: 'Sa pagpadayon, mouyon ka nga ang imong phone number mahimong i-share sa customer kung mo-apply ka o na-hire para sa ilang gig.',
    intlPhoneWarnTitle: 'SUSIHA UG TARONG ANG PHONE NUMBER',
    intlPhoneWarn: 'Padad-an kag verification code pinaagi sa SMS.',
    intlPhoneOkay: 'OKAY',
    intlPhoneTitle: 'I-verify ang imong phone',
    intlPhoneBody: 'Ibutang ang 6-digit code nga gipadala sa imong phone.',
    intlPhoneConfirm: 'I-verify',
    intlPhoneResend: 'I-resend ang code',
    intlPhoneCancel: 'Kanselahon',
    intlPhoneCancelled: 'Gikanselar ang phone verification.',
    intlPhoneWait: 'Hulat una mohangyo og lain nga code.',
    intlPhoneResent: 'Na-send ang bag-ong code.',
    emailOptionalLabel: 'Email Address (Opsyonal)'
  },
  tagalog: {
    profilePhoto: 'Profile Photo',
    tapSelfie: 'Pindutin para kumuha ng malinaw na selfie',
    tapChange: 'Pindutin para palitan ang litrato (Opsyonal)',
    signupWith: 'SIGN UP GAMIT',
    or: 'O',
    signupPhone: 'Mag-sign up gamit ang Phone Number',
    phoneVerification: '📱 Phone Verification',
    enterPhone: 'Ilagay ang Iyong Phone Number',
    sendCode: 'Ipadala ang Verification Code',
    enterOtp: 'Ilagay ang 6-Digit Code',
    codeSentHint: 'Naipadala na ang code sa phone mo',
    verifyContinue: 'I-verify at Magpatuloy',
    resendCode: 'Ipadala Muli ang Code',
    signupEmail: '📧 Mag-sign up gamit ang Email',
    emailSignup: 'Email Sign Up',
    basicInfo: 'Basic Information',
    fullNameLabel: 'Full Name *',
    aboutMe: 'About Me',
    summaryLabel: 'Introduction & Summary *',
    aboutHint: 'Maglagay ng maikling introduction tungkol sa iyo para sa Gisugo community. Ito ang babasahin ng ibang users sa profile mo.',
    backgroundOptional: 'User Background (Optional)',
    dobLabel: 'Date of Birth (Not shown on your public profile) *',
    educationLabel: 'Education Level (Not shown on your public profile)',
    socialOptional: 'Social Media (Optional)',
    socialHint: 'I-link ang social media mo para mas tumaas ang trust ng customers',
    agreePrefix: 'Sumasang-ayon ako sa',
    termsLink: 'Terms of Service',
    agreeAnd: 'at',
    privacyLink: 'Privacy Policy',
    createAccount: 'CREATE ACCOUNT',
    authSignedInWith: '✅ Signed in with {provider}',
    authCompleteProfile: 'Kumpletuhin ang profile mo sa ibaba para magpatuloy',
    useDifferentAccount: 'Hindi ikaw? Gumamit ng ibang account',
    fixHighlighted: 'Pakikumpleto ang mga naka-highlight na field sa itaas',
    oauthHint: 'Laktawan ang paggawa ng password kung gumagamit ka na ng Facebook o Google.',
    or: 'O',
    phonePasswordSignup: 'Mag-Sign Up gamit ang Phone & Password',
    phonePasswordHint: 'Gamitin ang iyong phone number at isang password. Gumagana sa bawat phone.',
    createPassword: 'Gumawa ng Password',
    createPasswordHint: 'Mag-si-sign in ka gamit ang iyong phone number at password na ito.',
    passwordLabel: 'Password *',
    confirmPasswordLabel: 'Kumpirmahin ang Password *',
    nameLockNote: '⚠️ Ilagay nang tama ang totoong pangalan mo — hindi na ito mababago pagkatapos mag-sign up maliban kung aprubahan ng admin.',
    phoneLabel: 'Phone Number *',
    phoneNote: '📞 Kailangan. Ang mga customer ng Gisugo ay makakakontak lang sa mga worker na may phone number.',
    phoneConsent: 'Sa pagpapatuloy, sumasang-ayon ka na maaaring ibahagi ang phone number mo sa isang customer kapag nag-apply ka o na-hire para sa kanilang gig.',
    intlPhoneWarnTitle: 'SURIING MABUTI ANG PHONE NUMBER',
    intlPhoneWarn: 'Magpapadala ng verification code sa SMS.',
    intlPhoneOkay: 'OKAY',
    intlPhoneTitle: 'I-verify ang phone mo',
    intlPhoneBody: 'Ilagay ang 6-digit code na ipinadala sa phone mo.',
    intlPhoneConfirm: 'I-verify',
    intlPhoneResend: 'Ipadala muli ang code',
    intlPhoneCancel: 'Kanselahin',
    intlPhoneCancelled: 'Kinansela ang phone verification.',
    intlPhoneWait: 'Maghintay bago humingi ng panibagong code.',
    intlPhoneResent: 'Naipadala ang bagong code.',
    emailOptionalLabel: 'Email Address (Opsyonal)'
  }
};

function buildSignupDeviceFingerprint() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const parts = [
    navigator.userAgent || '',
    navigator.platform || '',
    navigator.language || '',
    `${screen.width || 0}x${screen.height || 0}`,
    tz
  ];
  return btoa(unescape(encodeURIComponent(parts.join('|')))).slice(0, 160);
}

async function recordSignupSecuritySnapshot() {
  if (typeof firebase === 'undefined' || !firebase.functions) return;
  const payload = {
    timezone: (Intl.DateTimeFormat().resolvedOptions().timeZone || ''),
    screen: `${screen.width || 0}x${screen.height || 0}`,
    platform: navigator.platform || '',
    referrer: document.referrer || '',
    page: window.location.pathname || '',
    surface: 'web'
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const callable = firebase.app().functions('asia-southeast1').httpsCallable('recordSignupSecurity');
      await callable(payload);
      return;
    } catch (error) {
      console.warn('⚠️ Signup security record failed:', (error && error.message) || error);
    }
  }
}

async function checkSignupRateLimitGuard() {
  if (typeof firebase === 'undefined' || !firebase.functions) {
    return { allowed: true };
  }
  try {
    const callable = firebase.app().functions('asia-southeast1').httpsCallable('checkSignupRateLimit');
    const result = await callable({
      deviceFingerprint: buildSignupDeviceFingerprint(),
      action: 'create_account'
    });
    return result?.data || { allowed: true };
  } catch (error) {
    console.warn('⚠️ Signup rate check skipped:', error?.message || error);
    return { allowed: true };
  }
}

function tSignup(key) {
  return SIGNUP_I18N[currentSignupLang]?.[key] || SIGNUP_I18N.english[key] || key;
}

function updateAuthStatusCopy() {
  const status = document.getElementById('authStatusMessage');
  if (!status) return;
  const provider = status.dataset.providerLabel || 'phone';
  const signedInEl = status.querySelector('.auth-status-title');
  const subtitleEl = status.querySelector('.auth-status-subtitle');
  if (signedInEl) {
    signedInEl.textContent = tSignup('authSignedInWith').replace('{provider}', provider);
  }
  if (subtitleEl) {
    subtitleEl.textContent = tSignup('authCompleteProfile');
  }
  const switchEl = status.querySelector('#useDifferentAccountBtn');
  if (switchEl) {
    switchEl.textContent = tSignup('useDifferentAccount');
  }
}

function applySignupLanguage(lang) {
  if (!SIGNUP_I18N[lang]) return;
  currentSignupLang = lang;
  document.querySelectorAll('#signupLangTabs .face-lang-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.lang === lang);
  });
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const value = tSignup(key);
    el.textContent = value;
  });
  updateAuthStatusCopy();
}

function initializeSignupLanguageTabs() {
  const tabs = document.getElementById('signupLangTabs');
  if (!tabs) return;
  tabs.addEventListener('click', (event) => {
    const tab = event.target.closest('.face-lang-tab');
    if (!tab) return;
    applySignupLanguage(tab.dataset.lang || 'english');
  });
  applySignupLanguage('english');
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

function showInputGuideHint(message, title = 'SECURITY ALERT', emoji = '🚨') {
  let hint = document.getElementById('signup-input-guide');
  if (!hint) {
    hint = document.createElement('div');
    hint.id = 'signup-input-guide';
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
      <div style="font-size:30px; line-height:1; margin-bottom:6px;">${emoji}</div>
      <div style="font-size:12px; font-weight:800; letter-spacing:0.08em; margin-bottom:8px;">${title}</div>
      <div style="font-size:14px; font-weight:600; line-height:1.38;">
        ${message}
      </div>
    </div>
  `;
  hint.style.opacity = '1';
  hint.style.transform = 'translate(-50%, -50%) scale(1)';
  clearTimeout(window.__signupInputGuideTimer);
  window.__signupInputGuideTimer = setTimeout(() => {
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

// Initialize form when DOM loads
document.addEventListener('DOMContentLoaded', async function() {
  const hasFbFragment = (window.location.hash || '').indexOf('access_token=') !== -1;
  const oauthPending = sessionStorage.getItem('gisugo_oauth_pending') === '1' || hasFbFragment;
  if (oauthPending) showLoadingOverlay();

  // Wire the form + sign-in buttons FIRST — before any await — so they always
  // work even if completeRedirectSignIn() below is slow/hangs (old iOS Safari).
  initializeSignupLanguageTabs();
  initializeForm();
  initializePhotoUpload();
  initializeCharacterCounter();
  initializeTextInputProtection();
  initializeValidation();
  initializeCollapsibleSections();
  initializeGoogleSignIn();
  initializeFacebookSignIn();
  initializePhonePasswordSignup();
  initializeInternationalPhoneWarning();
  checkPendingAuth(); // Check if redirected from login with pending auth
  checkExistingAuthUser(); // Check if user is already authenticated
  if (typeof getPublicPlatformPolicy === 'function') {
    getPublicPlatformPolicy().then((policy) => {
      if (policy && policy.allowRegistration === false) {
        showRegistrationPausedOverlay();
        return;
      }
      hideRegistrationPausedOverlay();
      if (!oauthPending) maybeShowNativeAppSignupPrompt();
    }).catch(() => {
      if (!oauthPending) maybeShowNativeAppSignupPrompt();
    });
  } else if (!oauthPending) {
    maybeShowNativeAppSignupPrompt();
  }

  // If a Facebook-app device login was mid-flight when this page (re)loaded
  // (e.g. returned from the FB app into a fresh tab), resume it.
  if (typeof resumeFacebookDeviceLoginIfPending === 'function') {
    resumeFacebookDeviceLoginIfPending();
  }

  // Back-button fix: when the user backs out of Facebook/Google mid-flow, the
  // browser restores this page from the back/forward cache still showing the
  // loading overlay with stale timers. Clear it immediately; if the abandoned
  // attempt was Facebook on a mobile device, offer the FB-app rescue.
  window.addEventListener('pageshow', function(e) {
    if (!e.persisted) return;
    hideLoadingOverlay();
    let fbPending = false;
    try {
      fbPending = !!(localStorage.getItem('gisugo_fb_oauth_state') || sessionStorage.getItem('gisugo_fb_oauth_state'));
      sessionStorage.removeItem('gisugo_oauth_pending');
      localStorage.removeItem('gisugo_fb_oauth_state');
      sessionStorage.removeItem('gisugo_fb_oauth_state');
    } catch (err) {}
    if (fbPending && typeof isMobileOAuthEnvironment === 'function' && isMobileOAuthEnvironment()) {
      runFacebookDeviceSignIn();
    }
  });

  if (typeof completeRedirectSignIn === 'function') {
    try {
      const rr = await completeRedirectSignIn();
      if (rr && rr.success === false && rr.offerDeviceLogin) {
        // The Facebook redirect died mid-handshake on iOS (passkey wall).
        // Offer the FB-app device login right at the moment of failure.
        hideLoadingOverlay();
        runFacebookDeviceSignIn();
      } else if (rr && rr.success === false && rr.message) {
        hideLoadingOverlay();
        showInputGuideHint(rr.message, 'SIGN-IN', '⚠️');
      }
      // success: checkExistingAuthUser() routes via onAuthStateChanged
    } catch (error) {
      sessionStorage.removeItem('gisugo_oauth_pending');
      if (oauthPending) hideLoadingOverlay();
      console.error('Redirect completion error:', error);
    }
  }
  
  console.log('🔥 Sign-up form initialized with Firebase integration');
});

function initializeTextInputProtection() {
  blockUnsupportedCharsForInput(document.getElementById('fullName'));
  blockUnsupportedCharsForInput(document.getElementById('userSummary'));
}

/**
 * Check for pending auth data from login redirect
 * If user logged in via login.html but has no profile, they're redirected here
 */
function checkPendingAuth() {
  const pendingAuthData = sessionStorage.getItem('gisugo_pending_auth');
  
  if (pendingAuthData) {
    try {
      const authData = JSON.parse(pendingAuthData);
      console.log('📋 Found pending auth data:', authData.email);
      
      // Store the authenticated user info
      authenticatedUser = authData;
      
      // Pre-fill available fields
      prefillFromAuth(authData);
      
      // Update UI to show they're already authenticated
      showAuthenticatedState(authData.provider);
      
      // Clear the pending auth (one-time use)
      sessionStorage.removeItem('gisugo_pending_auth');
      
    } catch (error) {
      console.error('Error parsing pending auth data:', error);
      sessionStorage.removeItem('gisugo_pending_auth');
    }
  }
}

/**
 * Check if user is already authenticated in Firebase
 * This handles "zombie users" who authenticated but didn't complete profile
 */
async function checkExistingAuthUser() {
  // Only check if we don't already have an authenticated user from sessionStorage
  if (authenticatedUser) {
    console.log('✅ Already have authenticated user from sessionStorage');
    return;
  }
  
  // Check if Firebase is available
  if (typeof firebase === 'undefined' || !firebase.auth) {
    console.log('⚠️ Firebase not available, skipping auth check');
    return;
  }
  
  try {
    // Wait for Firebase auth to initialize
    firebase.auth().onAuthStateChanged(async (user) => {
      // Skip checks during active signup to prevent race conditions
      if (isSigningUp) {
        console.log('⏸️ Skipping auth check - signup in progress');
        return;
      }
      
      if (user && !authenticatedUser) {
        console.log('🔍 Found existing Firebase Auth user:', user.uid);

        // Trust the write-probe verdict from finalizeOAuthSignIn first (it's
        // server-acked, so it's immune to the flaky profile read that was
        // keeping existing users stuck on sign-up). '1' = profile exists.
        let knownExists = null;
        try {
          const v = sessionStorage.getItem('gisugo_profile_exists');
          if (v === '1') knownExists = true;
          else if (v === '0') knownExists = false;
        } catch (e) {}

        if (knownExists === true) {
          try { sessionStorage.removeItem('gisugo_profile_exists'); } catch (e) {}
          console.log('✅ Profile exists (write probe), redirecting to home');
          window.location.href = 'index.html';
          return;
        }

        // Only fall back to the read when the probe was inconclusive. If the
        // probe already said "new user" (0), skip the read and go to sign-up.
        if (knownExists === null && typeof checkUserHasProfile === 'function') {
          const { hasProfile } = await checkUserHasProfile(user.uid);
          
          if (hasProfile) {
            // They have a profile - redirect to home
            console.log('✅ User has profile, redirecting to home');
            window.location.href = 'index.html';
            return;
          }
        }
        try { sessionStorage.removeItem('gisugo_profile_exists'); } catch (e) {}
        
        // No profile yet - capture this user and pre-fill form
        console.log('📝 User authenticated but no profile - capturing for sign-up');
        authenticatedUser = {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || '',
          photoURL: user.photoURL || '',
          phoneNumber: user.phoneNumber || '',
          provider: user.providerData?.[0]?.providerId || 'unknown'
        };
        
        // Pre-fill form with available data
        prefillFromAuth(authenticatedUser);
        showAuthenticatedState(authenticatedUser.provider);
      }
    });
  } catch (error) {
    console.error('❌ Error checking Firebase auth state:', error);
  }
}

/**
 * Pre-fill form fields from auth data
 */
function prefillFromAuth(authData) {
    // Pre-fill name if available
    if (authData.displayName) {
      const fullNameInput = document.getElementById('fullName');
      if (fullNameInput && !fullNameInput.value) {
        // Truncate to configured max chars if needed
        fullNameInput.value = authData.displayName.substring(0, FULL_NAME_MAX_CHARS);
        // Update character counter
        const counter = document.getElementById('fullNameCounter');
        if (counter) counter.textContent = fullNameInput.value.length;
      }
    }
  
  // Pre-fill email if available (for display, may be read-only)
  if (authData.email) {
    const emailInput = document.getElementById('email');
    if (emailInput) {
      emailInput.value = authData.email;
      emailInput.readOnly = true;
      emailInput.style.opacity = '0.7';
    }
  }
  
  // Pre-fill profile photo if available
  if (authData.photoURL) {
    const previewImg = document.getElementById('photoPreviewImg');
    const photoEmoji = document.getElementById('photoEmoji');
    
    if (previewImg) {
      previewImg.src = authData.photoURL;
      previewImg.style.display = 'block'; // Show the image
    }
    
    // Hide the emoji when photo is loaded
    if (photoEmoji) {
      photoEmoji.style.display = 'none';
    }

    // The provider avatar already satisfies the photo requirement, so relabel
    // the caption from "take a selfie" to an optional "change photo" prompt.
    const photoCaption = document.querySelector('.photo-upload-caption');
    if (photoCaption) {
      photoCaption.setAttribute('data-i18n', 'tapChange');
      photoCaption.textContent = tSignup('tapChange');
    }
  }
  
  console.log('✅ Form pre-filled from auth data');
}

/**
 * Update UI to show user is already authenticated
 */
function showAuthenticatedState(provider) {
  // Hide the OAuth method selection area (buttons + hint) once authenticated.
  const signupMethodsSection = document.getElementById('signupMethodsSection');
  if (signupMethodsSection) signupMethodsSection.style.display = 'none';
  
  // Prefer the method actually used to sign in this session over the account's
  // first linked provider. A test account can have Google + email/password both
  // linked; providerData[0] would wrongly say "Google" after an email login.
  let sessionMethod = null;
  try { sessionMethod = sessionStorage.getItem('gisugo_last_signin_method'); } catch (e) {}
  const effectiveProvider = sessionMethod || provider;

  let providerLabel = effectiveProvider;
  if (effectiveProvider === 'google.com') providerLabel = 'Google';
  else if (effectiveProvider === 'facebook.com') providerLabel = 'Facebook';
  else if (effectiveProvider === 'password') providerLabel = 'Email';
  
  // Add/update message showing they're authenticated
  let authMessage = document.getElementById('authStatusMessage');
  if (!authMessage) {
    authMessage = document.createElement('div');
    authMessage.id = 'authStatusMessage';
    authMessage.className = 'auth-status-message';
    authMessage.innerHTML = `
      <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; text-align: center;">
        <span class="auth-status-title" style="color: #10b981; font-weight: 600;"></span>
        <br>
        <span class="auth-status-subtitle" style="color: #9ca3af; font-size: 0.85rem;"></span>
        <br>
        <button type="button" id="useDifferentAccountBtn" style="margin-top: 10px; background: transparent; border: 1px solid rgba(252, 129, 129, 0.5); color: #fc8181; border-radius: 6px; padding: 6px 14px; font-size: 0.8rem; cursor: pointer;"></button>
      </div>
    `;
  }
  authMessage.dataset.providerLabel = providerLabel;
  
  // Insert after photo section
  const photoSection = document.querySelector('.form-section:has(#photoPreview)');
  if (photoSection && photoSection.nextSibling) {
    photoSection.parentNode.insertBefore(authMessage, photoSection.nextSibling);
  }

  // Escape hatch: let the user drop this OAuth session and pick another method.
  const switchBtn = document.getElementById('useDifferentAccountBtn');
  if (switchBtn && !switchBtn.dataset.bound) {
    switchBtn.dataset.bound = '1';
    switchBtn.addEventListener('click', handleUseDifferentAccount);
  }

  updateAuthStatusCopy();
}

/**
 * Bail out of a profile-incomplete OAuth session so the user can sign up with a
 * different account/method.
 *
 * An OAuth authorization (Google/Facebook) creates the Firebase Auth account the
 * moment the user authorizes — before they finish the GISUGO profile. If they
 * back out here, we DELETE that half-created account instead of only signing out,
 * so it doesn't linger as an orphaned auth record holding the email/credential
 * (which would later block linking that provider to another account).
 *
 * Safety: we re-check Firestore for a profile first and only delete when there is
 * none. If the delete can't proceed (e.g. stale session), we fall back to sign-out.
 */
async function handleUseDifferentAccount() {
  const auth = (typeof firebase !== 'undefined' && firebase.auth) ? firebase.auth() : null;
  const user = auth ? auth.currentUser : null;
  try {
    sessionStorage.removeItem('gisugo_pending_auth');
    sessionStorage.removeItem('gisugo_last_signin_method');
    authenticatedUser = null;

    if (user) {
      // Defensive: never delete an account that actually has a completed profile.
      let hasProfile = false;
      try {
        const snap = await firebase.firestore().collection('users').doc(user.uid).get();
        hasProfile = snap.exists;
      } catch (readErr) {
        hasProfile = true; // On uncertainty, don't risk deletion — just sign out.
      }

      if (!hasProfile) {
        try {
          await user.delete();
          console.log('🗑️ Removed incomplete OAuth account:', user.uid);
        } catch (delErr) {
          console.warn('⚠️ Could not delete incomplete account, signing out instead:', (delErr && delErr.code) || delErr);
          await auth.signOut();
        }
      } else {
        await auth.signOut();
      }
    }
  } catch (error) {
    console.warn('⚠️ Switch-account cleanup failed:', error);
  } finally {
    window.location.reload();
  }
}

// Initialize form elements and event listeners
function initializeForm() {
  form = document.getElementById('signupForm');
  submitBtn = document.getElementById('submitBtn');
  loadingOverlay = document.getElementById('loadingOverlay');
  successOverlay = document.getElementById('successOverlay');
  
  if (form) {
    form.addEventListener('submit', handleFormSubmission);
  }

  if (successOverlay) {
    successOverlay.addEventListener('click', (event) => {
      if (event.target === successOverlay) {
        // Backdrop-dismiss is a real, useful shortcut elsewhere in the app,
        // but this particular overlay must not be skippable straight past
        // the location explainer -- route it through the same choice
        // handler as the two real buttons instead of navigating directly.
        handleFaceVerificationChoice('index.html');
      }
    });
  }
  
  // Set maximum date for date of birth (18 years ago)
  const dateInput = document.getElementById('dateOfBirth');
  if (dateInput) {
    const today = new Date();
    const eighteenYearsAgo = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    dateInput.max = eighteenYearsAgo.toISOString().split('T')[0];
  }

  initializeLocationExplainer();
}

// Initialize photo upload functionality
function initializePhotoUpload() {
  photoPreview = document.getElementById('photoPreview');
  photoInput = document.getElementById('profilePhoto');
  
  if (photoPreview && photoInput) {
    photoPreview.addEventListener('click', function() {
      photoInput.click();
    });
    
    photoInput.addEventListener('change', handlePhotoUpload);
  }
}

// Smart profile photo processing - similar to gig creation system
// Creates optimized versions based on image size and quality needs
function processImageTo500Width(file, callback) {
  const img = new Image();
  const reader = new FileReader();
  
  img.onload = function() {
    const originalSize = file.size;
    const dimensions = `${img.width}×${img.height}`;
    
    console.log(`📸 Profile photo analysis:`, {
      dimensions: dimensions,
      originalSize: `${(originalSize / 1024).toFixed(1)}KB`,
      aspectRatio: (img.width / img.height).toFixed(2)
    });
    
    // Determine optimal processing strategy
    const needsHighQuality = img.width > 800 || img.height > 800;
    const targetWidth = 500;
    const scale = targetWidth / img.width;
    const targetHeight = Math.round(img.height * scale);
    
    // Create canvas for resizing
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    
    // Draw the resized image with high-quality smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    
    // Use adaptive quality based on original size
    const quality = needsHighQuality ? 0.88 : 0.92;
    
    canvas.toBlob(function(blob) {
      const dataURL = canvas.toDataURL('image/jpeg', quality);
      const finalSize = blob.size;
      
      console.log(`✅ Profile photo processed:`, {
        newDimensions: `${targetWidth}×${targetHeight}`,
        finalSize: `${(finalSize / 1024).toFixed(1)}KB`,
        reduction: `${((1 - finalSize / originalSize) * 100).toFixed(1)}%`,
        quality: `${(quality * 100)}%`
      });
      
      callback(blob, dataURL);
      
      // ===== MEMORY CLEANUP =====
      // Clear image source (releases the data URL from memory)
      img.src = '';
      img.onload = null;
      img.onerror = null;
      
      // Clear canvas (releases pixel data from memory)
      canvas.width = 0;
      canvas.height = 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Clear FileReader result
      reader.abort();
      reader.onload = null;
      reader.onerror = null;
      
      console.log('🧹 Memory cleaned up');
    }, 'image/jpeg', quality);
  };
  
  img.onerror = function() {
    console.error('Failed to load image for processing');
    callback(null, null);
    
    // Cleanup on error
    img.src = '';
    img.onload = null;
    img.onerror = null;
    reader.abort();
    reader.onload = null;
    reader.onerror = null;
  };
  
  reader.onload = function(e) {
    img.src = e.target.result;
  };
  
  reader.onerror = function() {
    console.error('Failed to read image file');
    callback(null, null);
    
    // Cleanup on error
    img.src = '';
    img.onload = null;
    img.onerror = null;
    reader.abort();
    reader.onload = null;
    reader.onerror = null;
  };
  
  reader.readAsDataURL(file);
}

function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (file) {
    // Sanity ceiling only. processImageTo500Width already resizes; a 5MB
    // pick-time gate blocked camera JPEGs before that compressor ran.
    const maxOriginalBytes = (typeof getProfilePhotoOriginalMaxBytes === 'function')
      ? getProfilePhotoOriginalMaxBytes()
      : 25 * 1024 * 1024;
    if (file.size > maxOriginalBytes) {
      showError('profilePhoto', 'Photo is too large. Please pick a photo under 25MB.');
      return;
    }
    // Validate file type
    if (!file.type.startsWith('image/')) {
      showError('profilePhoto', 'Please select a valid image file');
      return;
    }
    
    // Clear any previous errors
    clearError('profilePhoto');
    
    console.log(`📤 Processing profile photo: ${file.name} (${(file.size / 1024).toFixed(1)}KB)`);
    
    // Process and compress image with smart sizing
    processImageTo500Width(file, function(blob, dataURL) {
      if (!blob || !dataURL) {
        showError('profilePhoto', 'Failed to process image. Please try another photo.');
        return;
      }
      
      const previewImg = document.getElementById('photoPreviewImg');
      const photoEmoji = document.getElementById('photoEmoji');
      
      if (previewImg) {
        previewImg.src = dataURL;
        previewImg.style.display = 'block'; // Show the image
      }
      
      // Hide the emoji once photo is uploaded
      if (photoEmoji) {
        photoEmoji.style.display = 'none';
      }
      
      // Store the processed blob and data URL for backend upload
      selectedPhoto = blob;
      selectedPhotoDataUrl = dataURL;
      
      console.log('✅ Photo uploaded and preview shown');
    });
  }
}

// Initialize character counter for summary and full name
function initializeCharacterCounter() {
  // Summary character counter
  const summaryTextarea = document.getElementById('userSummary');
  const summaryCounter = document.getElementById('summaryCounter');
  
  if (summaryTextarea && summaryCounter) {
    summaryTextarea.addEventListener('input', function() {
      const currentLength = this.value.length;
      summaryCounter.textContent = currentLength;
      
      // Color coding for character count
      if (currentLength > 500) {
        summaryCounter.style.color = '#fc8181';
        this.value = this.value.substring(0, 500);
        summaryCounter.textContent = '500';
      } else if (currentLength < SUMMARY_MIN_CHARS) {
        summaryCounter.style.color = '#fc8181';
      } else {
        summaryCounter.style.color = '#a0aec0';
      }
    });
  }
  
  // Full Name character counter
  const fullNameInput = document.getElementById('fullName');
  const fullNameCounter = document.getElementById('fullNameCounter');
  
  if (fullNameInput && fullNameCounter) {
    const maxChars = Number(fullNameInput.maxLength) > 0 ? Number(fullNameInput.maxLength) : FULL_NAME_MAX_CHARS;
    const warningChars = Math.max(1, maxChars - 5);
    fullNameInput.addEventListener('input', function() {
      const currentLength = this.value.length;
      fullNameCounter.textContent = currentLength;
      
      // Color coding for character count
      if (currentLength >= maxChars) {
        fullNameCounter.style.color = '#fc8181'; // Error color (red)
      } else if (currentLength >= warningChars) {
        fullNameCounter.style.color = '#fbbf24'; // Warning color (yellow/orange)
      } else {
        fullNameCounter.style.color = '#a0aec0'; // Default color (gray)
      }
    });
  }
}

// Initialize real-time validation
function initializeValidation() {
  const inputs = form.querySelectorAll('input, select, textarea');
  
  inputs.forEach(input => {
    input.addEventListener('blur', function() {
      validateField(this);
    });
    
    input.addEventListener('input', function() {
      clearError(this.id);
    });
  });
}

const SIGNUP_COLLAPSIBLE_FLOW = [
  'signupSectionBasic',
  'signupSectionAbout',
  'signupSectionBackground',
  'signupSectionSocial',
  'signupSectionTerms'
];

function setSectionCollapsed(sectionId, collapsed) {
  const section = document.getElementById(sectionId);
  if (!section) return;
  section.classList.toggle('is-collapsed', !!collapsed);
}

function isSectionComplete(sectionId) {
  const section = document.getElementById(sectionId);
  if (!section) return true;
  const requiredInputs = section.querySelectorAll('input[required], select[required], textarea[required]');
  if (!requiredInputs.length) return true;
  for (const input of requiredInputs) {
    if (!validateField(input)) {
      return false;
    }
  }
  return true;
}

function autoAdvanceSignupSections() {
  // Basic complete -> reveal About.
  if (isSectionComplete('signupSectionBasic')) {
    setSectionCollapsed('signupSectionAbout', false);
  }
  // About complete -> jump straight to Terms. The optional Background & Social
  // sections intentionally stay collapsed so they don't interrupt the flow;
  // users can open them here or add later in Edit Profile.
  if (isSectionComplete('signupSectionBasic') && isSectionComplete('signupSectionAbout')) {
    setSectionCollapsed('signupSectionTerms', false);
  }
}

function initializeCollapsibleSections() {
  SIGNUP_COLLAPSIBLE_FLOW.forEach((sectionId, index) => {
    setSectionCollapsed(sectionId, index !== 0);
    const section = document.getElementById(sectionId);
    if (!section) return;
    const header = section.querySelector('.collapsible-header');
    if (!header) return;
    header.addEventListener('click', () => {
      section.classList.toggle('is-collapsed');
    });
  });
  form.addEventListener('input', autoAdvanceSignupSections);
  form.addEventListener('change', autoAdvanceSignupSections);
}

// Validate individual field
function validateField(field) {
  const fieldId = field.id;
  const value = field.value.trim();
  
  // Clear previous error
  clearError(fieldId);
  
  switch (fieldId) {
    case 'email':
      // Email is now OPTIONAL (stored on the profile, not a login method).
      if (!value) break;
      if (!isValidEmail(value)) {
        showError(fieldId, 'Please enter a valid email address');
        return false;
      }
      if (isDisposableEmail(value)) {
        showError(fieldId, 'Disposable email addresses are not allowed. Please use your real email.');
        return false;
      }
      break;

    case 'phone': {
      if (!value) {
        showError(fieldId, 'Phone number is required');
        return false;
      }
      const countryCode = document.getElementById('phone-country')?.value || '+63';
      if (!isValidPhone(value, countryCode)) {
        showError(fieldId, countryCode === '+63'
          ? 'Enter a valid PH mobile number (e.g. 9123456789)'
          : countryCode === '+1'
            ? 'Enter a 10-digit US or Canada number'
            : 'That number does not match the selected country code');
        return false;
      }
      break;
    }
      
    case 'password':
      if (!value) {
        showError(fieldId, 'Password is required');
        return false;
      }
      if (value.length < 6) {
        showError(fieldId, 'Password must be at least 6 characters');
        return false;
      }
      break;
      
    case 'confirmPassword':
      if (!value) {
        showError(fieldId, 'Please confirm your password');
        return false;
      }
      const password = document.getElementById('password')?.value;
      if (value !== password) {
        showError(fieldId, 'Passwords do not match');
        return false;
      }
      break;
      
    case 'fullName':
      if (!value) {
        showError(fieldId, 'Full name is required');
        return false;
      }
      if (hasUnsupportedTextChars(value)) {
        showError(fieldId, 'Use letters, numbers, emojis, spaces, and basic punctuation only');
        return false;
      }
      if (value.length < 2) {
        showError(fieldId, 'Full name must be at least 2 characters');
        return false;
      }
      if (value.length > FULL_NAME_MAX_CHARS) {
        showError(fieldId, `Full name must be ${FULL_NAME_MAX_CHARS} characters or less`);
        return false;
      }
      break;
      
    case 'dateOfBirth':
      // Required on About Me (not in User Background Optional). Gates 18+.
      if (!value) {
        showError(fieldId, 'Date of birth is required');
        return false;
      }

      const birthDate = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();

      if (age < 18) {
        showError(fieldId, 'You must be at least 18 years old');
        return false;
      }
      if (age > 100) {
        showError(fieldId, 'Please enter a valid date of birth');
        return false;
      }
      break;
      
    case 'educationLevel':
      if (!value) break;
      break;
      
    case 'userSummary':
      if (!value) {
        showError(fieldId, 'Introduction summary is required');
        return false;
      }
      if (hasUnsupportedTextChars(value)) {
        showError(fieldId, 'Use letters, numbers, emojis, spaces, and basic punctuation only');
        return false;
      }
      if (value.length < SUMMARY_MIN_CHARS) {
        showError(fieldId, `Summary must be at least ${SUMMARY_MIN_CHARS} characters`);
        return false;
      }
      if (value.length > 500) {
        showError(fieldId, 'Summary must be less than 500 characters');
        return false;
      }
      break;
      
    case 'facebook':
    case 'instagram':
    case 'linkedin':
      if (value && !isValidUrl(value)) {
        showError(fieldId, 'Please enter a valid URL');
        return false;
      }
      break;
      
    case 'termsAccepted':
      if (!field.checked) {
        showError(fieldId, 'You must agree to the terms and conditions');
        return false;
      }
      break;
  }
  
  return true;
}

// Validate URL format
function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

// Validate email format
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Strip a phone number down to digits (drops spaces, dashes, parentheses).
function getPhoneDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

// Basic phone validation. Same length rules as normalizePhoneNumber.
// Philippines: 10-digit mobile starting with 9. Other listed countries use
// that country's length. This is a format check only — no SMS is sent.
function isValidPhone(value, countryCode = '+63') {
  if (typeof normalizePhoneNumber !== 'function') return false;
  return !!normalizePhoneNumber(value, countryCode);
}

// Build the stored E.164-ish phone string from the country code + entered digits.
function buildFullPhoneNumber() {
  const countryCode = document.getElementById('phone-country')?.value || '+63';
  let digits = getPhoneDigits(document.getElementById('phone')?.value);
  if (countryCode === '+63' && digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits ? `${countryCode}${digits}` : '';
}

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  '10minutemail.com',
  'guerrillamail.com',
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  'yopmail.com',
  'sharklasers.com',
  'getnada.com',
  'dispostable.com',
  'maildrop.cc',
  'throwawaymail.com',
  'mailnesia.com',
  'trashmail.com',
  'tempmailo.com',
  'emailondeck.com',
  'moakt.com',
  'mintemail.com',
  'mytemp.email',
  'fakemail.net',
  '33mail.com'
]);

function getEmailDomain(email) {
  const value = String(email || '').trim().toLowerCase();
  const atIndex = value.lastIndexOf('@');
  if (atIndex < 0) return '';
  return value.slice(atIndex + 1);
}

function isDisposableEmail(email) {
  const domain = getEmailDomain(email);
  return domain ? DISPOSABLE_EMAIL_DOMAINS.has(domain) : false;
}

function resolveErrorElementId(fieldId) {
  if (fieldId === 'termsAccepted') return 'termsError';
  return `${fieldId}Error`;
}

function setSubmitError() {
  // The above-button summary was removed: per-field messages + the pulsing glow
  // already convey what's wrong, so this box stays hidden to avoid redundancy.
  const submitError = document.getElementById('signupSubmitError');
  if (!submitError) return;
  submitError.textContent = '';
  submitError.classList.remove('show');
}

function refreshSubmitErrorFromVisibleErrors() {
  const formEl = document.getElementById('signupForm');
  if (!formEl) return;
  const messages = Array.from(formEl.querySelectorAll('.form-error.show'))
    .filter((el) => el.id !== 'signupSubmitError')
    .map((el) => (el.textContent || '').trim())
    .filter(Boolean);
  const uniqueMessages = Array.from(new Set(messages));
  setSubmitError(uniqueMessages);
}

// Restart a CSS animation so it replays even if the element already has the
// error class (e.g. the user presses Create Account again while still invalid).
function retriggerPulse(el) {
  if (!el) return;
  el.style.animation = 'none';
  // Force reflow so the browser registers the removal before re-applying.
  void el.offsetWidth;
  el.style.animation = '';
}

// Show error message
function showError(fieldId, message) {
  const errorElement = document.getElementById(resolveErrorElementId(fieldId));
  const inputElement = document.getElementById(fieldId);
  
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.classList.add('show');
    retriggerPulse(errorElement);
  }
  setSubmitError(message);
  
  if (inputElement) {
    inputElement.classList.add('error');
    retriggerPulse(inputElement);
  }
  
  // Special handling for photo preview error styling
  if (fieldId === 'profilePhoto') {
    const photoPreview = document.getElementById('photoPreview');
    if (photoPreview) {
      photoPreview.classList.add('error');
      retriggerPulse(photoPreview);
    }
  }
  refreshSubmitErrorFromVisibleErrors();
}

// Clear error message
function clearError(fieldId) {
  const errorElement = document.getElementById(resolveErrorElementId(fieldId));
  const inputElement = document.getElementById(fieldId);
  
  if (errorElement) {
    errorElement.classList.remove('show');
  }
  
  if (inputElement) {
    inputElement.classList.remove('error');
  }
  
  // Special handling for photo preview error styling
  if (fieldId === 'profilePhoto') {
    const photoPreview = document.getElementById('photoPreview');
    if (photoPreview) {
      photoPreview.classList.remove('error');
    }
  }
  refreshSubmitErrorFromVisibleErrors();
}

// Handle form submission
async function handleFormSubmission(event) {
  event.preventDefault();
  setSubmitError('');
  
  // Validate all fields
  if (!validateForm()) {
    // Scroll to first error
    const firstError = form.querySelector('.form-error.show');
    if (firstError) {
      firstError.parentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }
  
  // Set signup flag to prevent race conditions
  isSigningUp = true;
  
  // Show loading overlay
  showLoadingOverlay();

  if (typeof getPublicPlatformPolicy === 'function') {
    try {
      const policy = await getPublicPlatformPolicy();
      if (policy && policy.allowRegistration === false) {
        hideLoadingOverlay();
        isSigningUp = false;
        showRegistrationPausedOverlay();
        return;
      }
    } catch (_) {}
  }

  const rateLimit = await checkSignupRateLimitGuard();
  if (!rateLimit.allowed) {
    hideLoadingOverlay();
    isSigningUp = false;
    const retryMessage = rateLimit.retryAfterSec
      ? `${rateLimit.message || 'Too many attempts.'} Try again in about ${Math.ceil(rateLimit.retryAfterSec / 60)} minute(s).`
      : (rateLimit.message || 'Too many attempts. Please try again later.');
    showInputGuideHint(retryMessage, 'PLEASE WAIT', '⏳');
    return;
  }
  
  try {
    // Collect profile data
    const profileData = collectFormData();
    const requiresEmailVerification = false;
    const emailVerificationMessage = '';
    
    let userId;
    
    if (authenticatedUser && authenticatedUser.uid) {
      // OAuth (Facebook/Google): already authenticated before completing profile.
      userId = authenticatedUser.uid;
      console.log('📝 Creating profile for authenticated user:', userId);
      
      // Prefer the optional email the user typed; fall back to the provider email.
      profileData.email = profileData.email || authenticatedUser.email || '';
      profileData.authProvider = authenticatedUser.provider || 'oauth';
    } else if (signupMode === 'phone_password') {
      // Phone + Password: create the Firebase account NOW from the phone +
      // password on this form (OAuth-independent). Uniqueness (1 phone : 1
      // account) is enforced by signUpWithPhonePassword via the synthetic email.
      const countryCode = document.getElementById('phone-country')?.value || '+63';
      const rawPhone = document.getElementById('phone')?.value || '';
      const password = document.getElementById('password')?.value || '';

      if (typeof signUpWithPhonePassword !== 'function') {
        hideLoadingOverlay();
        isSigningUp = false;
        showInputGuideHint('Account creation is unavailable. Please refresh and try again.', 'SIGN UP FAILED', '⚠️');
        return;
      }

      if (typeof needsInternationalPhoneSms === 'function' && needsInternationalPhoneSms(countryCode)) {
        const normalizedIntl = typeof normalizePhoneNumber === 'function'
          ? normalizePhoneNumber(rawPhone, countryCode)
          : '';
        if (!normalizedIntl) {
          hideLoadingOverlay();
          isSigningUp = false;
          showError('phone', 'Please enter a valid phone number.');
          return;
        }
        hideLoadingOverlay();
        const verified = await promptInternationalPhoneSms(normalizedIntl, {
          title: tSignup('intlPhoneTitle'),
          body: tSignup('intlPhoneBody'),
          confirm: tSignup('intlPhoneConfirm'),
          resend: tSignup('intlPhoneResend'),
          cancel: tSignup('intlPhoneCancel'),
          cancelled: tSignup('intlPhoneCancelled'),
          wait: tSignup('intlPhoneWait'),
          resent: tSignup('intlPhoneResent')
        });
        if (!verified || !verified.success) {
          isSigningUp = false;
          if (!verified || !verified.cancelled) {
            showInputGuideHint((verified && verified.message) || 'Phone verification failed.', 'PHONE CHECK', '📱');
          }
          return;
        }
        showLoadingOverlay();
      }

      const created = await signUpWithPhonePassword(rawPhone, password, countryCode);
      if (!created || !created.success) {
        hideLoadingOverlay();
        isSigningUp = false;
        if (created && created.code === 'auth/email-already-in-use') {
          showError('phone', 'This phone number is already registered.');
          const phoneEl = document.getElementById('phone');
          if (phoneEl) phoneEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          showSignupStayHint('SIGN UP ERROR!', 'This phone number is already registered.\nTry a different number or try logging in instead.', 'ℹ️');
          return;
        }
        showInputGuideHint((created && created.message) || 'Could not create your account. Please try again.', 'SIGN UP', 'ℹ️');
        return;
      }

      authenticatedUser = {
        uid: created.user.uid,
        email: '',
        provider: 'password',
        photoURL: null
      };
      userId = created.user.uid;
      profileData.email = profileData.email || '';
      profileData.authProvider = 'password';
      console.log('📝 Phone+password account created, saving profile:', userId);
    } else {
      // No auth method chosen — point the user at the sign-up options.
      hideLoadingOverlay();
      isSigningUp = false;
      showInputGuideHint('Choose Facebook, Google, or Phone & Password to create your account.', 'SIGN UP FIRST', 'ℹ️');
      const methods = document.getElementById('signupMethodsSection');
      if (methods) methods.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Phone banlist + uniqueness before the public profile write.
    // Phone+password Auth already exists here; if the number is banned or
    // taken, delete that leftover Auth user so the mailbox is not stranded.
    if (typeof savePrivatePhone !== 'function') {
      hideLoadingOverlay();
      isSigningUp = false;
      showInputGuideHint('Could not save your phone number. Please try again.', 'SIGN UP FAILED', '⚠️');
      return;
    }
    const phoneResult = await savePrivatePhone(userId, buildFullPhoneNumber());
    if (!phoneResult || phoneResult.success === false) {
      if (profileData.authProvider === 'password' &&
          typeof firebase !== 'undefined' && firebase.auth && firebase.auth().currentUser) {
        try { await firebase.auth().currentUser.delete(); } catch (authDeleteError) {
          console.error('⚠️ Failed to roll back Auth after phone reject:', authDeleteError);
        }
      }
      hideLoadingOverlay();
      isSigningUp = false;
      const phoneMsg = (phoneResult && phoneResult.message) || 'This phone number cannot be used.';
      showError('phone', phoneMsg);
      const phoneEl = document.getElementById('phone');
      if (phoneEl) phoneEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (/already registered/i.test(phoneMsg)) {
        showSignupStayHint('SIGN UP ERROR!', 'This phone number is already registered.\nTry a different number or try logging in instead.', 'ℹ️');
      } else {
        showInputGuideHint(phoneMsg, 'SIGN UP', 'ℹ️');
      }
      return;
    }
    
    // ═══════════════════════════════════════════════════════════════
    // UPLOAD PHOTO TO STORAGE (if selected)
    // ═══════════════════════════════════════════════════════════════
    if (selectedPhoto && userId) {
      console.log('📤 Uploading profile photo to Firebase Storage...');
      
      if (typeof uploadProfilePhoto === 'function') {
        try {
          // Convert blob to File if needed
          const photoFile = selectedPhoto instanceof File ? selectedPhoto : 
                           new File([selectedPhoto], `profile_${userId}.jpg`, { type: 'image/jpeg' });
          
          const uploadResult = await uploadProfilePhoto(userId, photoFile);
          
          if (uploadResult.success) {
            profileData.profilePhoto = uploadResult.url;
            console.log('✅ Photo uploaded to Storage:', uploadResult.url.substring(0, 60) + '...');
          } else {
            // Photo upload failed - LOG IT but don't abort signup
            console.error('⚠️ Photo upload failed, continuing without photo:', uploadResult.error);
            profileData.profilePhoto = null; // No photo for now, user can update later
          }
        } catch (uploadError) {
          // Photo upload error - LOG IT but don't abort signup  
          console.error('⚠️ Photo upload error, continuing without photo:', uploadError);
          profileData.profilePhoto = null; // No photo for now, user can update later
        }
      } else {
        // Fallback to base64 ONLY if Storage is not available (offline mode)
        console.warn('⚠️ uploadProfilePhoto not available, using base64 (offline mode)');
        profileData.profilePhoto = selectedPhotoDataUrl;
      }
    } else if (authenticatedUser?.photoURL) {
      // OAuth user already has a photo URL
      profileData.profilePhoto = authenticatedUser.photoURL;
    }
    
    // Update Firebase Auth profile (displayName and photoURL) for ALL auth methods
    if (typeof firebase !== 'undefined' && firebase.auth) {
      const currentUser = firebase.auth().currentUser;
      if (currentUser && profileData.fullName) {
        try {
          await currentUser.updateProfile({
            displayName: profileData.fullName,
            photoURL: profileData.profilePhoto || null
          });
          console.log('✅ Firebase Auth profile updated:', profileData.fullName);
        } catch (error) {
          console.error('⚠️ Failed to update Auth profile:', error);
          // Continue anyway - not critical
        }
      }
    }
    
    // ═══════════════════════════════════════════════════════════════
    // SAVE COMPLETE PROFILE TO FIRESTORE - THIS IS CRITICAL!
    // ═══════════════════════════════════════════════════════════════
    if (!userId) {
      throw new Error('No userId - cannot save profile');
    }
    
    console.log('💾 Saving complete profile to Firestore for user:', userId);
    console.log('📋 Profile data keys:', Object.keys(profileData));
    
    if (typeof createUserProfile === 'function') {
      try {
        console.log('📞 Calling createUserProfile...');
        await createUserProfile(userId, profileData);
        console.log('✅ Profile saved to Firestore successfully');
      } catch (profileError) {
        // This is CRITICAL - profile save failed
        console.error('❌ CRITICAL: Failed to save profile to Firestore:', profileError);
        console.error('Error details:', profileError.message, profileError.stack);
        
        // ═══════════════════════════════════════════════════════════════
        // ROLLBACK: Clean up orphaned photo and Auth user (email/password only)
        // ═══════════════════════════════════════════════════════════════
        
        // Delete orphaned photo if it was uploaded
        if (profileData.profilePhoto && typeof deletePhotoFromStorage === 'function') {
          try {
            await deletePhotoFromStorage(profileData.profilePhoto);
            console.log('✅ Orphaned photo cleaned up');
          } catch (photoDeleteError) {
            console.error('⚠️ Failed to delete orphaned photo:', photoDeleteError);
          }
        }
        
        // Delete Auth user ONLY if we just created it here (phone/email password).
        // Leaving it would strand the phone number as "already registered" with no
        // profile. OAuth users are logged in elsewhere, so we never delete those.
        if ((profileData.authProvider === 'email' || profileData.authProvider === 'password') &&
            typeof firebase !== 'undefined' && firebase.auth) {
          try {
            const currentUser = firebase.auth().currentUser;
            if (currentUser) {
              await currentUser.delete();
              console.log('✅ Auth user rolled back');
            }
          } catch (authDeleteError) {
            console.error('⚠️ Failed to delete Auth user during rollback:', authDeleteError);
          }
        }

        hideLoadingOverlay();
        isSigningUp = false;
        const paused = /registration is paused/i.test((profileError && profileError.message) || '');
        showInputGuideHint(
          paused
            ? 'New registration is paused right now. Existing accounts can still log in.'
            : 'Failed to save your profile. Please try again.',
          paused ? 'REGISTRATION PAUSED' : 'SIGN UP FAILED',
          paused ? '⏸️' : '⚠️'
        );
        return;
      }
    } else {
      console.error('❌ createUserProfile function not available!');
      hideLoadingOverlay();
      isSigningUp = false;
      showInputGuideHint('Profile save is unavailable. Please refresh and try again.', 'SIGN UP FAILED', '⚠️');
      return;
    }

    // Investigation snapshot. A failed write must not undo a saved profile.
    await recordSignupSecuritySnapshot();
    
    // Show success overlay
    hideLoadingOverlay();
    clearError('email');
    setSubmitError('');
    if (requiresEmailVerification) {
      showEmailVerificationSuccessOverlay(emailVerificationMessage);
    } else {
      showSuccessOverlay();
    }
    
  } catch (error) {
    hideLoadingOverlay();
    isSigningUp = false;
    console.error('❌ Account creation failed:', error);
    showInputGuideHint('Failed to create account. Please try again.', 'SIGN UP FAILED', '⚠️');
  }
}

// Validate entire form
function validateForm() {
  setSubmitError('');
  const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
  let isValid = true;
  
  inputs.forEach(input => {
    if (!validateField(input)) {
      isValid = false;
    }
  });

  // Password fields aren't `required` in the markup (they're hidden for OAuth
  // signups), so validate them explicitly when the user chose phone + password.
  if (signupMode === 'phone_password') {
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirmPassword');
    if (passwordInput && !validateField(passwordInput)) isValid = false;
    if (confirmInput && !validateField(confirmInput)) isValid = false;
  }
  
  // Validate a profile photo exists: either taken/uploaded in this flow, OR
  // already provided by the OAuth provider (Google/Facebook avatar), which the
  // submit step uses directly (see authenticatedUser.photoURL handling below).
  const hasOAuthPhoto = !!(authenticatedUser && authenticatedUser.photoURL);
  if (!selectedPhoto && !selectedPhotoDataUrl && !hasOAuthPhoto) {
    showError('profilePhoto', 'Please upload a profile photo');
    isValid = false;
    
    // Scroll to photo section
    const photoPreview = document.getElementById('photo-preview');
    if (photoPreview) {
      photoPreview.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  if (!isValid) {
    // Reveal any collapsed section that contains an invalid field, otherwise the
    // glowing error border is hidden under a compact (collapsed) section.
    SIGNUP_COLLAPSIBLE_FLOW.forEach((sectionId) => {
      const section = document.getElementById(sectionId);
      if (section && section.querySelector('.error, .form-error.show')) {
        section.classList.remove('is-collapsed');
      }
    });

    const messages = Array.from(form.querySelectorAll('.form-error.show'))
      .map(el => (el.textContent || '').trim())
      .filter(Boolean);
    const termsInput = document.getElementById('termsAccepted');
    if (termsInput && !termsInput.checked) {
      messages.push('You must agree to the terms and conditions');
    }
    const uniqueMessages = Array.from(new Set(messages));
    setSubmitError(uniqueMessages);

    // Re-fire the pulse on every submit attempt. This must run AFTER the sections
    // above are expanded — a field hidden inside a collapsed (display:none) section
    // can't animate, which is why the pulse previously failed to replay there.
    form.querySelectorAll('.form-input.error, .form-textarea.error, .form-select.error, .form-error.show')
      .forEach(retriggerPulse);
    const photoPreviewEl = document.getElementById('photoPreview');
    if (photoPreviewEl && photoPreviewEl.classList.contains('error')) {
      retriggerPulse(photoPreviewEl);
    }
  }
  
  return isValid;
}

// Collect form data in Firebase-ready format
function collectFormData() {
  const formData = {
    // Basic Profile Information (matches profile.js structure)
    // NOTE: phoneNumber is intentionally NOT stored here. The public users doc is
    // world-readable; the phone goes to the owner-only user_private collection
    // (see savePrivatePhone) so it can't be scraped.
    fullName: document.getElementById('fullName').value.trim(),
    email: document.getElementById('email')?.value.trim() || '',
    dateOfBirth: document.getElementById('dateOfBirth').value,
    educationLevel: document.getElementById('educationLevel').value,
    userSummary: document.getElementById('userSummary').value.trim(),
    
    // Social Media (optional)
    socialMedia: {
      facebook: document.getElementById('facebook')?.value.trim() || null,
      instagram: document.getElementById('instagram')?.value.trim() || null,
      linkedin: document.getElementById('linkedin')?.value.trim() || null
    },
    
    // Profile photo placeholder (will be updated if photo uploaded)
    profilePhoto: null,
    
    // Account metadata
    accountCreated: new Date().toISOString(),
    termsAccepted: document.getElementById('termsAccepted')?.checked || false,
    termsAcceptedDate: new Date().toISOString(),
    
    // Default values for new users
    rating: 0,
    reviewCount: 0,
    verification: {
      status: 'none',
      businessVerified: false,
      proVerified: false
    }
  };
  
  // Remove empty social media entries
  Object.keys(formData.socialMedia).forEach(key => {
    if (!formData.socialMedia[key]) {
      delete formData.socialMedia[key];
    }
  });
  
  return formData;
}

// Initialize Google Sign-In button
function initializeGoogleSignIn() {
  const googleBtn = document.getElementById('googleSignInBtn');
  
  if (googleBtn) {
    googleBtn.addEventListener('click', handleGoogleSignIn);
  }
}

// Handle Google Sign-In (popup). On success, checkExistingAuthUser()'s
// onAuthStateChanged listener routes: redirect home if a profile exists,
// otherwise prefill this form for a new user.
async function handleGoogleSignIn() {
  showLoadingOverlay();
  
  try {
    const result = await loginWithGoogle();
    if (result && result.redirecting) return; // same-tab redirect in progress

    hideLoadingOverlay();
    
    if (result && result.success) return; // onAuthStateChanged handles routing
    if (result && result.cancelled) return; // user closed the popup — stay quiet
    
    if (result && result.message && result.message.includes('configure Firebase')) {
      console.log('⚠️ Firebase not configured - OAuth unavailable in dev mode');
      alert('Google Sign-In will be available once Firebase is configured for production.');
    } else {
      showInputGuideHint((result && result.message) || 'Google sign-in failed. Please try again.', 'GOOGLE SIGN-IN', 'ℹ️');
      console.error('Google sign-in failed:', result && result.message);
    }
  } catch (error) {
    hideLoadingOverlay();
    console.error('Google sign-in error:', error);
    showInputGuideHint('Google sign-in failed. Please try again.', 'GOOGLE SIGN-IN', '⚠️');
  }
}

// Handle Facebook Sign-In (full-page redirect). On return, completeRedirectSignIn()
// exchanges the token and checkExistingAuthUser()'s onAuthStateChanged listener
// routes: redirect home if a profile exists, otherwise prefill this form.
async function handleFacebookSignIn() {
  // On iOS, Facebook login frequently dead-ends (passkey sandbox). Warn first:
  // the user can pick Google / Phone + Password, the FB-app device login
  // (works even on cold-session iOS), or the normal redirect.
  if (typeof confirmFacebookOnIOS === 'function') {
    const choice = await confirmFacebookOnIOS('signup');
    if (!choice) return;
    if (choice === 'device') { runFacebookDeviceSignIn(); return; }
  }

  showLoadingOverlay();
  
  try {
    const result = await startFacebookRedirect();
    if (result && result.redirecting) return; // navigating away to Facebook

    hideLoadingOverlay();
    
    if (result && result.success) return; // onAuthStateChanged handles routing
    if (result && result.cancelled) return; // user closed the popup — stay quiet
    
    if (result && result.message && result.message.includes('configure Firebase')) {
      console.log('⚠️ Firebase not configured - OAuth unavailable in dev mode');
      alert('Facebook Sign-In will be available once Firebase is configured for production.');
    } else {
      showInputGuideHint((result && result.message) || 'Facebook sign-in failed. Please try again.', 'FACEBOOK SIGN-IN', 'ℹ️');
      console.error('Facebook sign-in failed:', result && result.message);
    }
  } catch (error) {
    hideLoadingOverlay();
    console.error('Facebook sign-in error:', error);
    showInputGuideHint('Facebook sign-in failed. Please try again.', 'FACEBOOK SIGN-IN', '⚠️');
  }
}

// Facebook device login (iOS escape hatch): confirm in the FB app, we poll for
// the token. Has its own overlay. On success, checkExistingAuthUser()'s
// onAuthStateChanged listener routes (home if profile exists, else prefill).
async function runFacebookDeviceSignIn() {
  try {
    const result = await loginWithFacebookDevice();
    if (result && result.success) return; // onAuthStateChanged handles routing
    if (result && result.cancelled) return;
    showInputGuideHint((result && result.message) || 'Facebook app login failed. Please try again.', 'FACEBOOK SIGN-IN', '⚠️');
  } catch (error) {
    console.error('Facebook device login error:', error);
    showInputGuideHint('Facebook app login failed. Please try again.', 'FACEBOOK SIGN-IN', '⚠️');
  }
}

// Initialize Facebook Sign-In button
function initializeFacebookSignIn() {
  const facebookBtn = document.getElementById('facebookSignInBtn');
  
  if (facebookBtn) {
    facebookBtn.addEventListener('click', handleFacebookSignIn);
  }
}

// Initialize the "Sign Up with Phone & Password" toggle. Reveals the password
// fields and switches the signup into phone_password mode. The account itself is
// created at submit time (see handleFormSubmission) from the phone + password.
function showRegistrationPausedOverlay() {
  const overlay = document.getElementById('registrationPausedOverlay');
  const form = document.getElementById('signupForm');
  const nativePrompt = document.getElementById('nativeAppSignupPrompt');
  if (nativePrompt) {
    nativePrompt.classList.remove('show');
    nativePrompt.setAttribute('aria-hidden', 'true');
  }
  if (form) {
    form.classList.add('registration-paused');
    form.querySelectorAll('input, select, textarea, button').forEach((el) => {
      el.disabled = true;
    });
  }
  if (!overlay) return;
  overlay.classList.add('show');
  overlay.setAttribute('aria-hidden', 'false');
  try { localStorage.setItem('gisugo_registration_paused', '1'); } catch (e) {}
}

function hideRegistrationPausedOverlay() {
  const overlay = document.getElementById('registrationPausedOverlay');
  const form = document.getElementById('signupForm');
  if (form) {
    form.classList.remove('registration-paused');
    form.querySelectorAll('input, select, textarea, button').forEach((el) => {
      el.disabled = false;
    });
  }
  if (overlay) {
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden', 'true');
  }
  try { localStorage.setItem('gisugo_registration_paused', '0'); } catch (e) {}
}

function maybeShowNativeAppSignupPrompt() {
  const overlay = document.getElementById('nativeAppSignupPrompt');
  const detectedEl = document.getElementById('nativeAppPromptDetected');
  const bodyEl = document.getElementById('nativeAppPromptBody');
  const continueBtn = document.getElementById('nativeAppPromptContinue');
  if (!overlay || !detectedEl || !bodyEl || !continueBtn) return;

  const isMobile = typeof isMobileOAuthEnvironment === 'function' && isMobileOAuthEnvironment();
  if (!isMobile) return;

  try {
    if (sessionStorage.getItem('gisugo_signup_app_prompt') === '1') return;
  } catch (e) {}

  const isIOS = typeof isLikelyIOS === 'function' && isLikelyIOS();
  detectedEl.textContent = isIOS ? 'Detected: iPhone / iPad' : 'Detected: Android';
  bodyEl.textContent = isIOS
    ? 'The GISUGO app is not in the App Store yet. When it is, look for GISUGO on this device. You can create your account here now.'
    : 'The GISUGO app is not on Google Play yet. When it is, look for GISUGO on this device. You can create your account here now.';

  function dismiss() {
    overlay.classList.remove('show');
    overlay.setAttribute('aria-hidden', 'true');
    try { sessionStorage.setItem('gisugo_signup_app_prompt', '1'); } catch (e) {}
  }

  continueBtn.addEventListener('click', dismiss);
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) dismiss();
  });
  overlay.classList.add('show');
  overlay.setAttribute('aria-hidden', 'false');
}

function showSignupStayHint(title, message, emoji) {
  let overlay = document.getElementById('signupStayHintOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'signupStayHintOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:11000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(2,6,23,0.45);';
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = `
    <div style="width:min(88vw,360px);padding:8px;border-radius:16px;background:repeating-linear-gradient(135deg,#facc15 0 10px,#111827 10px 20px);color:#fee2e2;text-align:center;box-shadow:0 0 0 2px rgba(250,204,21,0.55),0 20px 40px rgba(0,0,0,0.45);">
      <div style="background:linear-gradient(180deg, rgba(127, 29, 29, 0.98), rgba(69, 10, 10, 0.98)); border:1px solid rgba(248,113,113,0.7); border-radius:12px; padding:12px 14px 14px;">
        <div style="font-size:30px; line-height:1; margin-bottom:6px;">${emoji || 'ℹ️'}</div>
        <div style="font-size:12px; font-weight:800; letter-spacing:0.08em; margin-bottom:8px;">${title}</div>
        <div style="font-size:14px; font-weight:600; line-height:1.38; margin-bottom:12px; white-space:pre-line;">${message}</div>
        <button type="button" id="signupStayHintOkay" style="min-width:120px;padding:10px 18px;border:none;border-radius:8px;background:#facc15;color:#111827;font-weight:800;cursor:pointer;">OKAY</button>
      </div>
    </div>
  `;
  overlay.style.display = 'flex';
  const okayBtn = document.getElementById('signupStayHintOkay');
  if (okayBtn) {
    okayBtn.addEventListener('click', () => {
      overlay.style.display = 'none';
    });
  }
}

function showInternationalPhoneWarning() {
  let overlay = document.getElementById('intlPhoneWarnOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'intlPhoneWarnOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:11000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(2,6,23,0.55);';
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = `
    <div style="width:min(88vw,360px);box-sizing:border-box;background:#0f172a;border:1px solid rgba(148,163,184,0.45);border-radius:16px;padding:20px 18px 16px;color:#e2e8f0;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,0.35);font-family:Arial,Helvetica,sans-serif;">
      <div style="width:42px;height:42px;margin:0 auto 12px;border-radius:50%;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);display:flex;align-items:center;justify-content:center;font-size:20px;">📱</div>
      <div style="font-size:13px;font-weight:800;letter-spacing:0.06em;color:#f8fafc;margin-bottom:8px;">${tSignup('intlPhoneWarnTitle')}</div>
      <div style="font-size:14px;font-weight:500;line-height:1.45;color:#cbd5e1;margin-bottom:16px;">${tSignup('intlPhoneWarn')}</div>
      <button type="button" id="intlPhoneWarnOkay" style="min-width:120px;padding:10px 18px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">${tSignup('intlPhoneOkay')}</button>
    </div>
  `;
  overlay.style.display = 'flex';
  const okayBtn = document.getElementById('intlPhoneWarnOkay');
  if (okayBtn) {
    okayBtn.addEventListener('click', () => {
      overlay.style.display = 'none';
    });
  }
}

function initializeInternationalPhoneWarning() {
  const phoneInput = document.getElementById('phone');
  const countrySelect = document.getElementById('phone-country');
  if (!phoneInput) return;
  let warnedPhoneKey = '';
  const maybeWarn = () => {
    if (signupMode !== 'phone_password') return;
    const countryCode = (countrySelect && countrySelect.value) || '+63';
    if (typeof needsInternationalPhoneSms !== 'function' || !needsInternationalPhoneSms(countryCode)) return;
    const raw = String(phoneInput.value || '').trim();
    if (!raw) return;
    const phoneKey = countryCode + '|' + raw;
    if (phoneKey === warnedPhoneKey) return;
    warnedPhoneKey = phoneKey;
    showInternationalPhoneWarning();
  };
  phoneInput.addEventListener('blur', maybeWarn);
}

function initializePhonePasswordSignup() {
  const toggleBtn = document.getElementById('phoneSignupToggleBtn');
  const passwordGroup = document.getElementById('passwordSignupGroup');
  if (!toggleBtn || !passwordGroup) return;

  function showPasswordFields() {
    passwordGroup.style.display = 'block';
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.classList.add('is-active');
    signupMode = 'phone_password';
    const basic = document.getElementById('signupSectionBasic');
    if (basic) basic.classList.remove('is-collapsed');
    const nameField = document.getElementById('fullName');
    if (nameField) {
      nameField.scrollIntoView({ behavior: 'smooth', block: 'center' });
      try { nameField.focus({ preventScroll: true }); } catch (e) { nameField.focus(); }
    } else {
      passwordGroup.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  toggleBtn.addEventListener('click', function() {
    showPasswordFields();
  });
}

// Utility functions for overlays
function showLoadingOverlay() {
  if (loadingOverlay) {
    loadingOverlay.classList.add('show');
    submitBtn.disabled = true;
  }
}

function hideLoadingOverlay() {
  if (loadingOverlay) {
    loadingOverlay.classList.remove('show');
    submitBtn.disabled = false;
  }
}

function showSuccessOverlay() {
  if (successOverlay) {
    signupSuccessMode = 'default';
    applySuccessOverlayMode();
    successOverlay.classList.add('show');
    const providerId = String(authenticatedUser?.provider || '').toLowerCase();
    const successSource = providerId === 'google.com'
      ? 'social_google'
      : providerId === 'facebook.com'
        ? 'social_facebook'
        : providerId === 'phone'
          ? 'phone'
          : providerId === 'password' || providerId === 'email'
            ? 'email'
            : 'default';
    console.log(`✅ Signup success modal opened (mode: ${successSource})`);
    // Launch confetti animation
    launchConfetti();
  }
}

function showEmailVerificationSuccessOverlay(message) {
  if (!successOverlay) return;
  signupSuccessMode = 'email_verification';
  applySuccessOverlayMode(message);
  successOverlay.classList.add('show');
  console.log('✅ Signup success modal opened (mode: email_verification)');
  launchConfetti();
}

function applySuccessOverlayMode(verificationMessage = '') {
  const root = successOverlay || document.getElementById('successOverlay');
  if (!root) return;
  const titleEl = root.querySelector('.success-title');
  const emailNoteEl = document.getElementById('successEmailVerifyNote');
  const primaryBtn = root.querySelector('.success-btn.secondary.shiny-metal');
  const secondaryBtn = root.querySelector('.success-actions .success-btn:not(.secondary)');

  if (!titleEl || !primaryBtn || !secondaryBtn) return;

  titleEl.textContent = 'Account Created!';
  if (signupSuccessMode === 'email_verification') {
    if (emailNoteEl) {
      emailNoteEl.textContent = verificationMessage;
      emailNoteEl.style.display = 'block';
    }
    primaryBtn.textContent = 'GET FACE VERIFIED NOW';
    primaryBtn.onclick = () => { handleFaceVerificationChoice('profile.html?startFaceVerify=1'); };
    secondaryBtn.textContent = 'GO TO HOME';
    secondaryBtn.onclick = () => { handleFaceVerificationChoice('index.html'); };
    return;
  }

  if (emailNoteEl) {
    emailNoteEl.textContent = '';
    emailNoteEl.style.display = 'none';
  }
  primaryBtn.textContent = 'GET FACE VERIFIED NOW';
  primaryBtn.onclick = () => { handleFaceVerificationChoice('profile.html?startFaceVerify=1'); };
  secondaryBtn.textContent = 'MAYBE LATER';
  secondaryBtn.onclick = () => { handleFaceVerificationChoice('index.html'); };
}

// ============================================================================
// LOCATION EXPLAINER (fires once, right after the Face Verification choice
// above -- either button -- is confirmed/skipped). Never triggered anywhere
// else in the app; see docs/ADMIN_DASHBOARD_ARCHITECTURE_STUDY.md (resolved
// 2026-07-27) and functions/index.js submitSignupLocation.
// ============================================================================
let pendingPostLocationDestination = 'index.html';

function handleFaceVerificationChoice(destinationUrl) {
  pendingPostLocationDestination = destinationUrl || 'index.html';
  hideSuccessOverlay();
  const overlay = document.getElementById('locationExplainerOverlay');
  if (!overlay) {
    // Explainer markup missing for some reason -- don't strand the user on a
    // blank screen, just continue to their chosen destination.
    window.location.href = pendingPostLocationDestination;
    return;
  }
  overlay.classList.add('show');
}

function proceedToPostLocationDestination() {
  window.location.href = pendingPostLocationDestination;
}

function initializeLocationExplainer() {
  const allowBtn = document.getElementById('locationAllowBtn');
  const skipBtn = document.getElementById('locationSkipBtn');
  if (!allowBtn || !skipBtn) return;

  skipBtn.addEventListener('click', () => {
    proceedToPostLocationDestination();
  });

  allowBtn.addEventListener('click', async () => {
    if (typeof requestAndSubmitDeviceLocation !== 'function') {
      proceedToPostLocationDestination();
      return;
    }
    allowBtn.disabled = true;
    allowBtn.textContent = 'GETTING LOCATION...';
    // Errors/denials are non-fatal by design -- the account simply stays in
    // the "unknown" region bucket (see functions/index.js
    // syncUserAnalyticsCountersOnWrite), no error shown to the user.
    await requestAndSubmitDeviceLocation();
    proceedToPostLocationDestination();
  });
}

function hideSuccessOverlay() {
  if (successOverlay) {
    successOverlay.classList.remove('show');
  }
}

// Confetti animation for success modal
function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  const confettiPieces = [];
  const confettiCount = 150;
  const colors = ['#FFD700', '#4CAF50', '#2196F3', '#FF5722', '#9C27B0', '#FF4081'];
  
  // Create confetti pieces
  for (let i = 0; i < confettiCount; i++) {
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 10 - 5,
      size: Math.random() * 8 + 4,
      speedX: Math.random() * 3 - 1.5,
      speedY: Math.random() * 3 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: Math.random() > 0.5 ? 'circle' : 'square'
    });
  }
  
  let animationFrame;
  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    confettiPieces.forEach((piece, index) => {
      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate((piece.rotation * Math.PI) / 180);
      ctx.fillStyle = piece.color;
      
      if (piece.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size);
      }
      
      ctx.restore();
      
      // Update position
      piece.y += piece.speedY;
      piece.x += piece.speedX;
      piece.rotation += piece.rotationSpeed;
      
      // Remove pieces that fall off screen
      if (piece.y > canvas.height + 20) {
        confettiPieces.splice(index, 1);
      }
    });
    
    // Continue animation if there are still confetti pieces
    if (confettiPieces.length > 0) {
      animationFrame = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(animationFrame);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
  
  animate();
}

// Helper function to calculate age (matches profile.js)
function calculateAge(dateOfBirth) {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
} 