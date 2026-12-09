// ========================== NEW POST 2 - EXPERIMENTAL REDESIGN ==========================
// Modern, step-by-step job posting flow with admin dashboard-inspired UI

// ========================== MOBILE KEYBOARD HANDLING ==========================

function initializeMobileKeyboardHandling() {
  let initialViewportHeight = window.innerHeight;
  let keyboardVisible = false;
  let focusedElement = null;
  
  // Detect keyboard visibility by monitoring viewport height changes
  function detectKeyboardVisibility() {
    const currentViewportHeight = window.innerHeight;
    const heightDifference = initialViewportHeight - currentViewportHeight;
    
    // Keyboard is considered visible if viewport height decreased by more than 150px
    const newKeyboardVisible = heightDifference > 150;
    
    if (newKeyboardVisible !== keyboardVisible) {
      keyboardVisible = newKeyboardVisible;
      
      if (keyboardVisible && focusedElement) {
        // Keyboard appeared - scroll focused element into view
        setTimeout(() => {
          scrollElementIntoView(focusedElement);
        }, 100); // Small delay to ensure keyboard animation is complete
      }
    }
  }
  
  // Scroll element into view with proper positioning
  function scrollElementIntoView(element) {
    if (!element) return;
    
    const rect = element.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const keyboardHeight = initialViewportHeight - viewportHeight;
    
    // Calculate if element is covered by keyboard
    const elementBottom = rect.bottom;
    const availableHeight = viewportHeight - keyboardHeight;
    
    if (elementBottom > availableHeight) {
      // Element is covered by keyboard - scroll it into view
      const scrollAmount = elementBottom - availableHeight + 20; // 20px buffer
      window.scrollBy({
        top: scrollAmount,
        behavior: 'smooth'
      });
    }
  }
  
  // Track focused elements
  document.addEventListener('focusin', function(e) {
    focusedElement = e.target;
    
    // If keyboard is already visible, scroll immediately
    if (keyboardVisible) {
      setTimeout(() => {
        scrollElementIntoView(focusedElement);
      }, 50);
    }
  });
  
  // Handle input focus events specifically
  const inputElements = document.querySelectorAll('input, textarea');
  inputElements.forEach(input => {
    input.addEventListener('focus', function() {
      focusedElement = this;
      
      // For Chrome Android, also check if we need to scroll on focus
      setTimeout(() => {
        if (window.innerHeight < initialViewportHeight) {
          keyboardVisible = true;
          scrollElementIntoView(this);
        }
      }, 300); // Longer delay for Chrome Android
    });
  });
  
  // Monitor viewport height changes
  window.addEventListener('resize', function() {
    clearTimeout(window.resizeTimeout);
    window.resizeTimeout = setTimeout(detectKeyboardVisibility, 100);
  });
  
  // Update initial height on orientation change
  window.addEventListener('orientationchange', function() {
    setTimeout(() => {
      initialViewportHeight = window.innerHeight;
      keyboardVisible = false;
    }, 500);
  });
  
  // Handle virtual keyboard events (for better Chrome Android support)
  if ('virtualKeyboard' in navigator) {
    navigator.virtualKeyboard.addEventListener('geometrychange', function() {
      const keyboardHeight = navigator.virtualKeyboard.boundingRect.height;
      keyboardVisible = keyboardHeight > 0;
      
      if (keyboardVisible && focusedElement) {
        setTimeout(() => {
          scrollElementIntoView(focusedElement);
        }, 50);
      }
    });
  }
  
  console.log('⌨️ Mobile keyboard handling initialized');
}

// ========================== STATE MANAGEMENT ==========================

const np2State = {
  currentStep: 1,
  selectedCategory: null,
  selectedRegion: 'CEBU',
  selectedCity: 'CEBU CITY',  // Default city for default region
  extras1Value: null,
  extras2Value: null,
  jobTitle: '',
  jobDate: '',
  startHour: null,
  startPeriod: 'AM',
  endHour: null,
  endPeriod: 'PM',
  photoFile: null,
  photoDataUrl: null,
  originalThumbnail: null,
  originalPhotoFull: null,
  jobDescription: '',
  gigUseType: 'Personal',
  paymentAmount: '',
  // Edit/Relist mode tracking
  mode: 'new', // 'new', 'edit', or 'relist'
  selectedLang: 'english',
  editJobId: null,
  relistJobId: null,
  categoryLabel: '',
  categoryIcon: '',
  categoryColor: '',
  // Last posted job (for View Post button)
  lastPostedJobId: null,
  lastPostedJobNumber: null
};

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

// Edit and relist show "Pickup at: value" in one box. The colon belongs to the
// label. The same character block as a new gig applies to the value after it.
function sanitizeEditExtra(raw) {
  const text = String(raw || '');
  const idx = text.indexOf(': ');
  if (idx === -1) return sanitizeTextInput(text);
  const label = text.slice(0, idx + 2).replace(/[<>]/g, '');
  return label + sanitizeTextInput(text.slice(idx + 2));
}

function blockEditExtraChars(inputEl) {
  if (!inputEl || inputEl.dataset.editExtraCharsBlocked === 'true') return;
  inputEl.dataset.editExtraCharsBlocked = 'true';
  let lastShown = 0;
  const guide = () => {
    const now = Date.now();
    if (now - lastShown < 1500) return;
    lastShown = now;
    showInputGuideHint('Only letters, numbers, emojis, spaces, and basic punctuation are allowed.');
  };
  inputEl.addEventListener('keydown', function (e) {
    if (e.key.length !== 1) return;
    const idx = String(inputEl.value || '').indexOf(': ');
    const prefixEnd = idx === -1 ? 0 : idx + 2;
    const inValue = (inputEl.selectionStart ?? 0) >= prefixEnd && (inputEl.selectionEnd ?? 0) >= prefixEnd;
    if (inValue) {
      if (!isAllowedTextCharacter(e.key)) {
        e.preventDefault();
        guide();
      }
      return;
    }
    if (e.key === '<' || e.key === '>') {
      e.preventDefault();
      guide();
    }
  });
  inputEl.addEventListener('input', function () {
    const cleaned = sanitizeEditExtra(inputEl.value);
    if (cleaned !== inputEl.value) {
      const pos = inputEl.selectionStart;
      inputEl.value = cleaned;
      if (typeof pos === 'number') {
        const next = Math.min(pos, cleaned.length);
        inputEl.setSelectionRange(next, next);
      }
      guide();
    }
  });
}

function showInputGuideHint(message) {
  let hint = document.getElementById('np2-input-guide');
  if (!hint) {
    hint = document.createElement('div');
    hint.id = 'np2-input-guide';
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
  clearTimeout(window.__np2InputGuideTimer);
  window.__np2InputGuideTimer = setTimeout(() => {
    hint.style.opacity = '0';
    hint.style.transform = 'translate(-50%, -50%) scale(0.98)';
  }, 3200);
}

function blockUnsupportedCharsForInput(inputEl, onSanitizedValue) {
  if (!inputEl || inputEl.dataset.markupCharsBlocked === 'true') return;
  inputEl.dataset.markupCharsBlocked = 'true';

  const syncValue = () => {
    const sanitized = sanitizeTextInput(inputEl.value);
    if (sanitized !== inputEl.value) {
      inputEl.value = sanitized;
      if (typeof onSanitizedValue === 'function') onSanitizedValue(sanitized);
      showInputGuide();
    }
  };

  const showInputGuide = () => {
    const now = Date.now();
    const lastShownAt = Number(inputEl.dataset.inputGuideShownAt || 0);
    if (now - lastShownAt < 1500) return;
    inputEl.dataset.inputGuideShownAt = String(now);
    showInputGuideHint('Only letters, numbers, emojis, spaces, and basic punctuation are allowed.');
  };

  inputEl.addEventListener('keydown', function(e) {
    if (e.key.length === 1 && !isAllowedTextCharacter(e.key)) {
      e.preventDefault();
      showInputGuide();
    }
  });

  inputEl.addEventListener('paste', function(e) {
    const pastedText = e.clipboardData ? e.clipboardData.getData('text') : '';
    if (!hasUnsupportedTextChars(pastedText)) return;
    e.preventDefault();
    showInputGuide();
    const cleaned = sanitizeTextInput(pastedText);
    const start = inputEl.selectionStart ?? inputEl.value.length;
    const end = inputEl.selectionEnd ?? inputEl.value.length;
    inputEl.setRangeText(cleaned, start, end, 'end');
    if (typeof onSanitizedValue === 'function') onSanitizedValue(inputEl.value);
  });

  inputEl.addEventListener('input', syncValue);
}

// ========================== LOCATION DATA ==========================

// Sourced from the shared public/js/ph-locations.js (loaded before this script in
// new-post2.html) -- single source of truth also used by listing.js. Kept the same
// variable name (locationData) so nothing below this line had to change: this file
// previously had its own local 9-region copy of this exact data.
const locationData = PH_LOCATIONS;

// Structured barangay-level data was removed 2026-08-03 in favor of a free-text
// "location detail" input (see updateExtrasField below) -- keeping a hand-curated list
// for only a handful of major cities was inconsistent (most cities had none, silently
// falling back to free text already) and did not scale to the nationwide region/city
// expansion. See docs/V1_HARDENING_TASKLIST.md Track D for the full decision trail.

// ========================== EXTRAS CONFIGURATION ==========================

const menuTypes = {
  // "location" is NOT listed here -- it's special-cased directly in updateExtrasField()
  // as a free-text input, never a dropdown (see 2026-08-03 barangay-removal decision above).
  supplies: {
    options: ["PROVIDED", "REQUIRED"]
  },
  subject: {
    getOptions: function() {
      if (np2State.selectedCategory === 'trainer') {
        return ["Strength", "Cardio", "Sports", "Therapy", "Dancing", "Martial Arts", "Yoga", "Other"];
      }
      return ["Math", "Science", "Computer", "Language", "Other"];
    }
  },
  position: {
    options: ["In-Person", "Virtual"]
  },
  budget: {
    options: ["Cash-Advance", "Paid-After"]
  }
};

const extrasConfig = {
  hatod: { field1: { label: "Pickup at:", menuType: "location" }, field2: { label: "Deliver to:", menuType: "location" } },
  hakot: { field1: { label: "Load at:", menuType: "location" }, field2: { label: "Unload at:", menuType: "location" } },
  kompra: { field1: { label: "Shop at:", menuType: "location" }, field2: { label: "Deliver to:", menuType: "location" } },
  luto: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  hugas: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  laba: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  limpyo: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  tindera: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  bantay: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  painter: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  carpenter: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  plumber: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  security: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  driver: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Location:", menuType: "location" } },
  tutor: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Subject:", menuType: "subject" } },
  clerical: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  builder: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  reception: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  nurse: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  doctor: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  lawyer: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  mechanic: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  electrician: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  tailor: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  trainer: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Subject:", menuType: "subject" } },
  staff: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  petcare: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  photographer: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  videographer: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  musician: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  creative: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  editor: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  artist: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  researcher: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  social: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  secretary: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  consultant: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  engineer: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  programmer: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  therapist: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  marketer: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  gardner: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  performer: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  massage: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  handyman: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  barber: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  waiter: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  chef: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  ittech: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  realtor: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  solicitor: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  aircon: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } },
  tourguide: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  pila: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  accountant: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  architect: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Position:", menuType: "position" } },
  landscaper: { field1: { label: "Location:", menuType: "location" }, field2: { label: "Supplies:", menuType: "supplies" } }
};

// ========================== HELPER FUNCTIONS ==========================

// 57-category artwork fallback map (exact case-sensitive filenames in public/images/)
const NP2_CATEGORY_FALLBACK_IMAGES = {
  kompra: 'public/images/Kompra.png',
  solicitor: 'public/images/Solicitor.png',
  hatod: 'public/images/Hatod.png',
  limpyo: 'public/images/Limpyo.png',
  pila: 'public/images/pila.png',
  luto: 'public/images/Luto.png',
  hugas: 'public/images/Hugas.png',
  barber: 'public/images/Barber.png',
  driver: 'public/images/Driver.png',
  gardner: 'public/images/Gardner.png',
  petcare: 'public/images/Pet Care.png',
  massage: 'public/images/Massager.png',
  tutor: 'public/images/Tutor.png',
  trainer: 'public/images/Trainer.png',
  tourguide: 'public/images/tour guide.png',
  hakot: 'public/images/Hakot.png',
  plumber: 'public/images/Plumber.png',
  handyman: 'public/images/Handyman.png',
  electrician: 'public/images/Electrician.png',
  carpenter: 'public/images/Carpenter.png',
  painter: 'public/images/Painter.png',
  mechanic: 'public/images/Mechanic.png',
  aircon: 'public/images/AC-cleaning.png',
  ittech: 'public/images/IT.png',
  tailor: 'public/images/Tailor.png',
  videographer: 'public/images/Videographer.png',
  editor: 'public/images/Editor.png',
  social: 'public/images/Social.png',
  consultant: 'public/images/Consultant.png',
  laba: 'public/images/Laba.png',
  tindera: 'public/images/Tindera.png',
  bantay: 'public/images/Bantay.png',
  security: 'public/images/Security.png',
  clerical: 'public/images/clerical.png',
  builder: 'public/images/builder.png',
  reception: 'public/images/reception.png',
  nurse: 'public/images/Nurse.png',
  doctor: 'public/images/Doctor.png',
  lawyer: 'public/images/Lawyer.png',
  staff: 'public/images/Staff.png',
  photographer: 'public/images/Photographer.png',
  musician: 'public/images/Musician.png',
  creative: 'public/images/Creative.png',
  artist: 'public/images/Graphic-artist.png',
  researcher: 'public/images/Researcher.png',
  secretary: 'public/images/Secretary.png',
  engineer: 'public/images/Engineer.png',
  programmer: 'public/images/Programmer.png',
  therapist: 'public/images/Therapist.png',
  marketer: 'public/images/Marketer.png',
  performer: 'public/images/Performer.png',
  waiter: 'public/images/Waiter.png',
  chef: 'public/images/Chef.png',
  realtor: 'public/images/Consultant.png',
  accountant: 'public/images/Accountant.png',
  architect: 'public/images/Designer.png',
  landscaper: 'public/images/Gardner.png'
};

function getNp2CategoryFallbackImage(category) {
  const key = String(category || '').trim().toLowerCase();
  return NP2_CATEGORY_FALLBACK_IMAGES[key] || 'public/images/Gisugo-icon.png';
}

function convertTo24Hour(hour, period) {
  // Convert 12-hour format to 24-hour format (start of day: 12 AM -> 0)
  let hour24 = parseInt(hour);
  if (period === 'PM' && hour24 !== 12) {
    hour24 += 12;
  } else if (period === 'AM' && hour24 === 12) {
    hour24 = 0;
  }
  return hour24;
}

function convertEndTo24Hour(hour, period) {
  // Convert 12-hour end time to 24-hour format (end of night: 12 AM -> 24)
  let hour24 = parseInt(hour);
  if (period === 'PM' && hour24 !== 12) {
    hour24 += 12;
  } else if (period === 'AM' && hour24 === 12) {
    hour24 = 24;
  }
  return hour24;
}

// ========================== IMAGE PROCESSING ==========================

// Global variable to store processed image data
let processedJobPhoto = null;

function processImageWithSmartStorage(file, callback) {
  const img = new Image();
  const reader = new FileReader();
  
  img.onload = function() {
    // Calculate aspect ratios
    const originalRatio = img.width / img.height;
    const targetRatio = 16/9;
    const aspectDifference = Math.abs(originalRatio - targetRatio);
    const needsOriginal = aspectDifference > 0.3;
    
    console.log(`📐 Photo analysis:`, {
      dimensions: `${img.width}×${img.height}`,
      aspectRatio: originalRatio.toFixed(2),
      difference: aspectDifference.toFixed(2),
      needsOriginal: needsOriginal
    });
    
    // Always create cropped version (500×281 for page display)
    createCroppedVersion(img, function(croppedDataURL) {
      if (needsOriginal) {
        // Create compressed original (720px max width, maintain aspect ratio)
        createCompressedOriginal(img, function(originalDataURL) {
          // Store both versions
          processedJobPhoto = {
            cropped: croppedDataURL,
            original: originalDataURL,
            hasOriginal: true,
            originalFile: file,
            aspectRatio: originalRatio,
            dimensions: `${img.width}×${img.height}`
          };
          
          console.log('📸 Smart storage: DUAL versions created');
          callback(croppedDataURL);
          
          // ===== MEMORY CLEANUP =====
          cleanupImageProcessing(img, reader);
        });
      } else {
        // Store only cropped version
        processedJobPhoto = {
          cropped: croppedDataURL,
          hasOriginal: false,
          originalFile: file,
          aspectRatio: originalRatio,
          dimensions: `${img.width}×${img.height}`
        };
        
        console.log('📸 Smart storage: CROP only (close to 16:9)');
        callback(croppedDataURL);
        
        // ===== MEMORY CLEANUP =====
        cleanupImageProcessing(img, reader);
      }
    });
  };
  
  img.onerror = function() {
    console.error('Failed to load image for processing');
    callback(null);
    cleanupImageProcessing(img, reader);
  };
  
  // Load the image
  reader.onload = function(e) {
    img.src = e.target.result;
  };
  
  reader.onerror = function() {
    console.error('Failed to read image file');
    callback(null);
    cleanupImageProcessing(img, reader);
  };
  
  reader.readAsDataURL(file);
}

// Helper function to clean up memory after image processing
function cleanupImageProcessing(img, reader) {
  // Clear image source and handlers
  if (img) {
    img.src = '';
    img.onload = null;
    img.onerror = null;
  }
  
  // Clear FileReader
  if (reader) {
    try {
      reader.abort();
    } catch (e) {
      // Already completed, ignore
    }
    reader.onload = null;
    reader.onerror = null;
  }
  
  console.log('🧹 Memory cleaned up');
}

// Helper function to create cropped 16:9 version (500×281)
function createCroppedVersion(img, callback) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // Target dimensions: 500px width, 16:9 ratio (281px height)
  const targetWidth = 500;
  const targetHeight = 281;
  
  // Calculate scaling to maintain aspect ratio while fitting in target dimensions
  const scale = Math.max(targetWidth / img.width, targetHeight / img.height);
  const scaledWidth = img.width * scale;
  const scaledHeight = img.height * scale;
  
  // Calculate crop offsets to center the image
  const offsetX = (scaledWidth - targetWidth) / 2;
  const offsetY = (scaledHeight - targetHeight) / 2;
  
  // Set canvas dimensions
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  
  // Draw the scaled and cropped image
  ctx.drawImage(
    img, 
    -offsetX, -offsetY, 
    scaledWidth, scaledHeight
  );
  
  // Convert to data URL with 75% quality
  const croppedDataURL = canvas.toDataURL('image/jpeg', 0.75);
  
  // Clean up canvas
  canvas.width = 0;
  canvas.height = 0;
  
  callback(croppedDataURL);
}

// Helper function to create compressed original (max 720px width, maintain ratio)
function createCompressedOriginal(img, callback) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // Calculate dimensions (max 720px width, maintain aspect ratio)
  const maxWidth = 720;
  let newWidth = img.width;
  let newHeight = img.height;
  
  if (img.width > maxWidth) {
    const scale = maxWidth / img.width;
    newWidth = maxWidth;
    newHeight = Math.round(img.height * scale);
  }
  
  // Set canvas dimensions
  canvas.width = newWidth;
  canvas.height = newHeight;
  
  // Draw the resized image (no cropping, maintain original aspect ratio)
  ctx.drawImage(img, 0, 0, newWidth, newHeight);
  
  // Convert to data URL with 75% quality
  const originalDataURL = canvas.toDataURL('image/jpeg', 0.75);
  
  // Clean up canvas
  canvas.width = 0;
  canvas.height = 0;
  
  callback(originalDataURL);
}

function getCategoryDisplayName(category) {
  const categoryMap = {
    hatod: 'Transporter Jobs',
    hakot: 'Movers Jobs',
    kompra: 'Shopper Jobs',
    luto: 'Cook Jobs',
    hugas: 'Washer Jobs',
    laba: 'Laba Jobs',
    limpyo: 'Basic Cleaner Jobs',
    tindera: 'Tindera Jobs',
    bantay: 'Bantay Jobs',
    trainer: 'Trainer Jobs',
    staff: 'Assistant Jobs',
    reception: 'Reception Jobs',
    driver: 'Driver Jobs',
    security: 'Security Jobs',
    plumber: 'Plumber Jobs',
    builder: 'Builder Jobs',
    painter: 'Painter Jobs',
    carpenter: 'Carpenter Jobs',
    creative: 'Creative Jobs',
    editor: 'Editor Jobs',
    artist: 'Artist Jobs',
    petcare: 'Pet Care Jobs',
    researcher: 'Researcher Jobs',
    social: 'Social Jobs',
    photographer: 'Photographer Jobs',
    videographer: 'Videographer Jobs',
    musician: 'Musician Jobs',
    secretary: 'Secretary Jobs',
    tutor: 'Tutor Jobs',
    clerical: 'Clerical Jobs',
    nurse: 'Nurse Jobs',
    doctor: 'Doctor Jobs',
    lawyer: 'Lawyer Jobs',
    mechanic: 'Mechanic Jobs',
    electrician: 'Electrician Jobs',
    tailor: 'Tailor Jobs',
    consultant: 'Consultant Jobs',
    engineer: 'Engineer Jobs',
    architect: 'Architect Jobs',
    landscaper: 'Landscaper Jobs',
    programmer: 'Programmer Jobs',
    therapist: 'Therapist Jobs',
    marketer: 'Marketer Jobs',
    solicitor: 'Solicitor Jobs',
    aircon: 'AC Cleaner Jobs',
    tourguide: 'Tour Guide Jobs',
    pila: 'Line-Up Jobs'
  };
  return categoryMap[category] || category;
}

// ========================== UI HELPER FUNCTIONS ==========================

function showToast(message, type = 'info') {
  // Create toast element if it doesn't exist
  let toast = document.getElementById('np2-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'np2-toast';
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 16px 24px;
      background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6'};
      color: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      z-index: 10000;
      font-size: 15px;
      font-weight: 500;
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.3s ease;
      pointer-events: none;
    `;
    document.body.appendChild(toast);
  }
  
  toast.textContent = message;
  toast.style.background = type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6';
  toast.style.pointerEvents = 'auto';
  
  // Show toast
  setTimeout(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  }, 10);
  
  // Hide toast after 3 seconds
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.pointerEvents = 'none';
  }, 3000);
}

function updateProgressIndicator() {
  const steps = [1, 2, 3, 4];
  steps.forEach(step => {
    const circle = document.getElementById(`progressStep${step}`);
    const line = document.getElementById(`progressLine${step}`);
    
    if (step < np2State.currentStep) {
      circle.classList.add('completed');
      circle.classList.remove('active');
      if (line) line.classList.add('completed');
    } else if (step === np2State.currentStep) {
      circle.classList.add('active');
      circle.classList.remove('completed');
    } else {
      circle.classList.remove('active', 'completed');
      if (line) line.classList.remove('completed');
    }
  });
}

function escapeNp2Html(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isNp2VirtualPositionSelected(extras2Text) {
  return /\bvirtual\b/i.test(String(extras2Text || ''));
}

function renderNp2PriceGuide(targetId, categoryId, lang, isVirtual) {
  const box = document.getElementById(targetId);
  if (!box) return;
  if (!window.GisugoCategoryGuides || typeof window.GisugoCategoryGuides.getCategoryGuide !== 'function' || !categoryId) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  const guide = window.GisugoCategoryGuides.getCategoryGuide(categoryId, lang || np2State.selectedLang || 'english');
  const pg = guide && guide.priceGuide ? guide.priceGuide : null;
  if (!pg) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  const headlineHtml = String(pg.headline || '')
    .split('\n')
    .map((line) => escapeNp2Html(line.trim()))
    .filter(Boolean)
    .join('<br>');
  const bodyHtml = escapeNp2Html(pg.body || '');
  const showTravel = Boolean(pg.travelTip) && !isVirtual;
  const travelHtml = showTravel
    ? `<div class="np2-price-guide-travel">${escapeNp2Html(pg.travelTip)}</div>`
    : '';
  const calloutHtml = pg.callout
    ? `<div class="np2-price-guide-callout">${escapeNp2Html(pg.callout)}</div>`
    : '';
  box.innerHTML = `
    <div class="np2-price-guide-headline">${headlineHtml}</div>
    <div class="np2-price-guide-body">${bodyHtml}</div>
    ${travelHtml}
    ${calloutHtml}
  `;
  box.style.display = 'block';
}

function setLabelWithRequired(labelEl, text) {
  if (!labelEl) return;
  labelEl.textContent = text || '';
  const requiredMark = document.createElement('span');
  requiredMark.className = 'np2-required';
  requiredMark.textContent = '*';
  labelEl.appendChild(requiredMark);
}

function applyPostWizardLanguage(lang) {
  const guidesApi = window.GisugoCategoryGuides;
  if (!guidesApi || !guidesApi.POST_UI_COPY) return;
  const safeLang = (lang === 'bisaya' || lang === 'tagalog') ? lang : 'english';
  np2State.selectedLang = safeLang;
  const ui = guidesApi.POST_UI_COPY[safeLang] || guidesApi.POST_UI_COPY.english;
  const catGuide = typeof guidesApi.getCategoryGuide === 'function'
    ? guidesApi.getCategoryGuide(np2State.selectedCategory, safeLang)
    : null;

  // Progress bar labels
  if (Array.isArray(ui.stepLabels)) {
    [1, 2, 3, 4].forEach((n, idx) => {
      const lbl = document.getElementById(`progressLabel${n}`);
      if (lbl && ui.stepLabels[idx]) lbl.textContent = ui.stepLabels[idx];
    });
  }

  // Step 1
  const beforeTitleEl = document.getElementById('beforeContinueTitle');
  if (beforeTitleEl) beforeTitleEl.textContent = ui.beforeContinueTitle;
  const selCatTitleEl = document.getElementById('selectCategoryTitle');
  if (selCatTitleEl) selCatTitleEl.textContent = ui.selectCategoryTitle;
  const selCatSubEl = document.getElementById('selectCategorySub');
  if (selCatSubEl) selCatSubEl.textContent = ui.selectCategorySub;
  const jobCategoryValueEl = document.getElementById('jobCategoryValue');
  if (jobCategoryValueEl && !np2State.selectedCategory && jobCategoryValueEl.classList.contains('placeholder')) {
    jobCategoryValueEl.textContent = ui.selectCategoryPlaceholder;
  }

  // Step 2
  const locTitleEl = document.getElementById('locationDetailsTitle');
  if (locTitleEl) locTitleEl.textContent = ui.locationDetailsTitle;
  const locSubEl = document.getElementById('locationDetailsSub');
  if (locSubEl) locSubEl.textContent = ui.locationDetailsSub;
  setLabelWithRequired(document.getElementById('np2RegionLabel'), ui.regionLabel);
  setLabelWithRequired(document.getElementById('np2CityLabel'), ui.cityLabel);
  const regionValEl = document.getElementById('regionValue');
  if (regionValEl && !np2State.selectedRegion && regionValEl.classList.contains('placeholder')) {
    regionValEl.textContent = ui.regionPlaceholder;
  }
  const cityValEl = document.getElementById('cityValue');
  if (cityValEl && !np2State.selectedCity && cityValEl.classList.contains('placeholder')) {
    cityValEl.textContent = ui.cityPlaceholder;
  }

  const step2Cfg = np2State.selectedCategory ? extrasConfig[np2State.selectedCategory] : null;
  [1, 2].forEach((fieldNumber) => {
    const fieldCfg = step2Cfg && step2Cfg[`field${fieldNumber}`];
    if (fieldCfg) {
      const labelEl = document.getElementById(`extrasField${fieldNumber}Label`);
      const translatedLabel = typeof guidesApi.translateExtraLabel === 'function'
        ? guidesApi.translateExtraLabel(fieldCfg.label, safeLang)
        : fieldCfg.label;
      setLabelWithRequired(labelEl, translatedLabel);
    }
    const inputEl = document.getElementById(`extrasField${fieldNumber}Input`);
    if (inputEl) inputEl.placeholder = ui.barangayPlaceholder;
    const valEl = document.getElementById(`extrasField${fieldNumber}Value`);
    if (valEl && valEl.classList.contains('placeholder')) {
      valEl.textContent = ui.selectOptionPlaceholder;
    }
  });

  // Step 3
  const detailsTitleEl = document.getElementById('gigDetailsTitle');
  if (detailsTitleEl) detailsTitleEl.textContent = ui.gigDetailsTitle;
  const detailsSubEl = document.getElementById('gigDetailsSub');
  if (detailsSubEl) detailsSubEl.textContent = ui.gigDetailsSub;
  setLabelWithRequired(document.getElementById('np2GigTitleLabel'), ui.gigTitleLabel);
  setLabelWithRequired(document.getElementById('np2GigDateLabel'), ui.gigDateLabel);
  setLabelWithRequired(document.getElementById('np2StartTimeLabel'), ui.startTimeLabel);
  setLabelWithRequired(document.getElementById('np2EndTimeLabel'), ui.endTimeLabel);

  const startHourValEl = document.getElementById('startHourValue');
  if (startHourValEl && !np2State.startHour) startHourValEl.textContent = ui.hourPlaceholder;
  const endHourValEl = document.getElementById('endHourValue');
  if (endHourValEl && !np2State.endHour) endHourValEl.textContent = ui.hourPlaceholder;

  const photoLabelEl = document.getElementById('np2GigPhotoLabel');
  if (photoLabelEl) photoLabelEl.textContent = ui.gigPhotoLabel;
  const clickPhotoTextEl = document.getElementById('np2ClickPhotoText');
  if (clickPhotoTextEl) clickPhotoTextEl.textContent = ui.clickPhotoText;
  setLabelWithRequired(document.getElementById('np2DetailedDescriptionLabel'), ui.detailedDescriptionLabel);

  const titleInputEl = document.getElementById('jobTitleInput');
  if (titleInputEl && catGuide && catGuide.titlePlaceholder) {
    titleInputEl.placeholder = catGuide.titlePlaceholder;
  }
  const titleTipStripEl = document.getElementById('np2TitleTipStrip');
  if (titleTipStripEl && catGuide && catGuide.titleTip) {
    titleTipStripEl.textContent = catGuide.titleTip;
  }
  const descTextareaEl = document.getElementById('jobDescriptionTextarea');
  if (descTextareaEl && catGuide && catGuide.descriptionPlaceholder) {
    descTextareaEl.placeholder = catGuide.descriptionPlaceholder;
  }
  const doneBtnEl = document.getElementById('np2DescriptionDoneBtn');
  if (doneBtnEl && ui.doneTypingText) {
    doneBtnEl.textContent = ui.doneTypingText;
  }
  const editDoneBtnEl = document.getElementById('editDescriptionDoneBtn');
  if (editDoneBtnEl && ui.doneTypingText) {
    editDoneBtnEl.textContent = ui.doneTypingText;
  }

  // Step 4
  const payTitleEl = document.getElementById('paymentOfferTitle');
  if (payTitleEl) payTitleEl.textContent = ui.paymentOfferTitle;
  const paySubEl = document.getElementById('paymentOfferSub');
  if (paySubEl) paySubEl.textContent = ui.paymentOfferSub;
  setLabelWithRequired(document.getElementById('np2GigUseTypeLabel'), ui.gigUseTypeLabel);
  const personalLblEl = document.getElementById('np2PersonalLabel');
  if (personalLblEl) personalLblEl.textContent = ui.personalLabel;
  const businessLblEl = document.getElementById('np2BusinessLabel');
  if (businessLblEl) businessLblEl.textContent = ui.businessLabel;
  setLabelWithRequired(document.getElementById('np2AmountLabel'), ui.amountLabel);

  // Nav & Modals
  const backBtnSpan = document.querySelector('#backBtn span');
  if (backBtnSpan) backBtnSpan.textContent = ui.backBtn;
  const nextBtnSpan = document.querySelector('#nextBtn span');
  if (nextBtnSpan) nextBtnSpan.textContent = ui.continueBtn;
  const previewBtnSpan = document.querySelector('#previewBtn span');
  if (previewBtnSpan) previewBtnSpan.textContent = ui.previewBtn;
  const searchInputEl = document.getElementById('categorySearchInput');
  if (searchInputEl) searchInputEl.placeholder = ui.searchCategoriesPlaceholder;

  const modalTitleMap = {
    jobCategoryModalTitle: ui.selectCategoryTitle,
    regionModalTitle: ui.selectRegionModalTitle,
    cityModalTitle: ui.selectCityModalTitle,
    extrasField1OverlayTitle: ui.selectOptionModalTitle,
    extrasField2OverlayTitle: ui.selectOptionModalTitle,
    startHourModalTitle: ui.selectHourModalTitle,
    startPeriodModalTitle: ui.selectPeriodModalTitle,
    endHourModalTitle: ui.selectHourModalTitle,
    endPeriodModalTitle: ui.selectPeriodModalTitle,
    previewModalTitle: ui.previewModalTitle
  };
  Object.keys(modalTitleMap).forEach((id) => {
    const el = document.getElementById(id);
    if (el && modalTitleMap[id]) el.textContent = modalTitleMap[id];
  });
  const previewEditEl = document.getElementById('previewEditBtn');
  if (previewEditEl) previewEditEl.textContent = ui.previewEditBtn;
  const previewPostEl = document.getElementById('previewPostBtn');
  if (previewPostEl && np2State.mode === 'new') previewPostEl.textContent = ui.previewPostBtn;

  // Edit / Relist placeholders & Title tip
  const editTitleEl = document.getElementById('editTitleInput');
  if (editTitleEl && catGuide && catGuide.titlePlaceholder) {
    editTitleEl.placeholder = catGuide.titlePlaceholder;
  }
  const editTipStripEl = document.getElementById('editTitleTipStrip');
  if (editTipStripEl && catGuide && catGuide.titleTip) {
    editTipStripEl.textContent = catGuide.titleTip;
  }
  const editDescEl = document.getElementById('editDescriptionInput');
  if (editDescEl && catGuide && catGuide.descriptionPlaceholder) {
    editDescEl.placeholder = catGuide.descriptionPlaceholder;
  }

  if (np2State.selectedCategory) {
    renderNp2PriceGuide(
      'np2Step4PriceGuide',
      np2State.selectedCategory,
      safeLang,
      isNp2VirtualPositionSelected(np2State.extras2Value)
    );
  }
}

function showSection(step) {
  // Use requestAnimationFrame to batch DOM updates and prevent flickering
  requestAnimationFrame(() => {
    // Hide all sections
    const allSections = document.querySelectorAll('.np2-section');
    allSections.forEach(section => {
      section.style.display = 'none';
    });
    
    // Show current section
    const sections = {
      1: 'section-category',
      2: 'section-location',
      3: 'section-details',
      4: 'section-payment'
    };
    
    const sectionId = sections[step];
    const section = document.getElementById(sectionId);
    if (section) {
      section.style.display = 'block';
    }
    
    // Update buttons
    const backBtn = document.getElementById('backBtn');
    const nextBtn = document.getElementById('nextBtn');
    const previewBtn = document.getElementById('previewBtn');
    
    if (step === 1) {
      backBtn.style.display = 'none';
      nextBtn.style.display = 'inline-flex';
      previewBtn.style.display = 'none';
    } else if (step === 4) {
      backBtn.style.display = 'inline-flex';
      nextBtn.style.display = 'none';
      previewBtn.style.display = 'inline-flex';
      renderNp2PriceGuide(
        'np2Step4PriceGuide',
        np2State.selectedCategory,
        np2State.selectedLang,
        isNp2VirtualPositionSelected(np2State.extras2Value)
      );
    } else {
      backBtn.style.display = 'inline-flex';
      nextBtn.style.display = 'inline-flex';
      previewBtn.style.display = 'none';
    }
    
    // Update progress indicators
    updateProgressIndicator();
    
    // Scroll to top of page smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function validateCurrentStep() {
  switch (np2State.currentStep) {
    case 1:
      if (!np2State.selectedCategory) {
        showToast('Please select a job category', 'error');
        shakeAndScrollToCategoryCard();
        return false;
      }
      return true;
      
    case 2:
      if (!np2State.selectedRegion) {
        showToast('Please select a region', 'error');
        return false;
      }
      if (!np2State.selectedCity) {
        showToast('Please select a city', 'error');
        return false;
      }
      const stepTwoConfig = extrasConfig[np2State.selectedCategory];
      if (!np2State.extras1Value || !String(np2State.extras1Value).trim()) {
        const isLocation1 = stepTwoConfig && stepTwoConfig.field1 && stepTwoConfig.field1.menuType === 'location';
        showToast(isLocation1 ? 'Please enter a location detail' : 'Please select the first option', 'error');
        return false;
      }
      if (!np2State.extras2Value || !String(np2State.extras2Value).trim()) {
        const isLocation2 = stepTwoConfig && stepTwoConfig.field2 && stepTwoConfig.field2.menuType === 'location';
        showToast(isLocation2 ? 'Please enter a location detail' : 'Please select the second option', 'error');
        return false;
      }
      return true;
      
    case 3:
      if (!np2State.jobTitle.trim()) {
        showToast('Please enter a job title', 'error');
        return false;
      }
      if (hasUnsupportedTextChars(np2State.jobTitle)) {
        showToast('Title has unsupported symbols', 'error');
        return false;
      }
      // Validate title length (max 55 characters)
      if (np2State.jobTitle.length > 55) {
        showToast('Job title must be 55 characters or less', 'error');
        return false;
      }
      if (!np2State.jobDate) {
        showToast('Please select a job date', 'error');
        return false;
      }
      if (!np2State.startHour) {
        showToast('Please select start time', 'error');
        return false;
      }
      if (!np2State.endHour) {
        showToast('Please select end time', 'error');
        return false;
      }
      
      // Validate time range (end time must be after start time; 12 AM end = 24:00, block 12 AM to 12 AM)
      const isBothMidnight = String(np2State.startHour) === '12' && np2State.startPeriod === 'AM'
        && String(np2State.endHour) === '12' && np2State.endPeriod === 'AM';
      const startHour24 = convertTo24Hour(parseInt(np2State.startHour), np2State.startPeriod);
      const endHour24 = convertEndTo24Hour(parseInt(np2State.endHour), np2State.endPeriod);
      if (isBothMidnight || endHour24 <= startHour24) {
        showToast('End time must be after start time', 'error');
        return false;
      }
      
      // Validate date+time is not in the past (using user's local timezone)
      const selectedDateParts = np2State.jobDate.split('-'); // "2025-11-21" -> ["2025", "11", "21"]
      const selectedDateTime = new Date(
        parseInt(selectedDateParts[0]), // year
        parseInt(selectedDateParts[1]) - 1, // month (0-indexed)
        parseInt(selectedDateParts[2]), // day
        startHour24, // hour
        0, // minutes
        0 // seconds
      );
      const now = new Date();
      if (selectedDateTime < now) {
        showToast('Job date and time cannot be in the past', 'error');
        return false;
      }
      // Gig photo is optional (when skipped, category artwork fallback is used on cards & gig page)
      if (!np2State.jobDescription.trim()) {
        showToast('Please enter a job description', 'error');
        return false;
      }
      if (hasUnsupportedTextChars(np2State.jobDescription)) {
        showToast('Description has unsupported symbols', 'error');
        return false;
      }
      // Validate description length
      if (np2State.jobDescription.length > 500) {
        showToast('Description must be 500 characters or less', 'error');
        return false;
      }
      return true;
      
    case 4:
      if (!np2State.paymentAmount || np2State.paymentAmount <= 0) {
        showToast('Please enter a payment amount', 'error');
        return false;
      }
      // Validate payment amount range
      const amount = parseFloat(np2State.paymentAmount);
      if (isNaN(amount)) {
        showToast('Please enter a valid payment amount', 'error');
        return false;
      }
      const minPrice = window._gisugoPostPolicy && Number.isFinite(window._gisugoPostPolicy.minGigPrice)
        ? window._gisugoPostPolicy.minGigPrice
        : 50;
      const maxPrice = window._gisugoPostPolicy && Number.isFinite(window._gisugoPostPolicy.maxGigPrice)
        ? window._gisugoPostPolicy.maxGigPrice
        : 100000;
      if (amount < minPrice) {
        showToast(`Payment amount must be at least ₱${minPrice}`, 'error');
        return false;
      }
      if (amount > maxPrice) {
        showToast(`Payment amount cannot exceed ₱${maxPrice}`, 'error');
        return false;
      }
      return true;
      
    default:
      return true;
  }
}

// ========================== DROPDOWN SYSTEM ==========================

function initializeDropdowns() {
  // Map select elements to their overlay IDs
  const dropdownMappings = {
    'jobCategorySelect': 'jobCategoryOverlay',
    'regionSelect': 'regionOverlay',
    'citySelect': 'cityOverlay',
    'extrasField1Select': 'extrasField1Overlay',
    'extrasField2Select': 'extrasField2Overlay',
    'startHourSelect': 'startHourOverlay',
    'startPeriodSelect': 'startPeriodOverlay',
    'endHourSelect': 'endHourOverlay',
    'endPeriodSelect': 'endPeriodOverlay',
    'paymentTypeSelect': 'paymentTypeOverlay'
  };
  
  // Handle select clicks to open overlays
  document.querySelectorAll('.np2-select').forEach(select => {
    select.addEventListener('click', function(e) {
      e.stopPropagation();
      
      const overlayId = dropdownMappings[this.id];
      if (!overlayId) return;
      
      const overlay = document.getElementById(overlayId);
      if (overlay) {
        // Use requestAnimationFrame to prevent flickering
        requestAnimationFrame(() => {
          overlay.classList.add('show');
          this.classList.add('active');
        });
      }
    });
  });
  
  // Handle close button clicks
  document.querySelectorAll('.np2-dropdown-close').forEach(closeBtn => {
    closeBtn.addEventListener('click', function() {
      const overlay = this.closest('.np2-dropdown-overlay');
      if (overlay) {
        overlay.classList.remove('show');
        // Remove active class from all selects
        document.querySelectorAll('.np2-select.active').forEach(s => s.classList.remove('active'));
      }
    });
  });
  
  // Handle clicking on overlay backdrop to close
  document.querySelectorAll('.np2-dropdown-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
      if (e.target === this) {
        this.classList.remove('show');
        document.querySelectorAll('.np2-select.active').forEach(s => s.classList.remove('active'));
      }
    });
  });
}

function populateDropdown(dropdownId, options, selectedValue = null) {
  const dropdown = document.getElementById(dropdownId);
  if (!dropdown) return;
  
  dropdown.innerHTML = '';
  
  if (Array.isArray(options)) {
    options.forEach(option => {
      const div = document.createElement('div');
      div.className = 'np2-dropdown-option';
      div.dataset.value = option;
      div.textContent = option;
      if (option === selectedValue) {
        div.classList.add('selected');
      }
      dropdown.appendChild(div);
    });
  }
}

// ========================== JOB CATEGORY ==========================

function buildJobCategoryGrid(categoryDropdown) {
  const categoryGrid = categoryDropdown ? categoryDropdown.querySelector('.np2-category-grid') : null;
  if (!categoryGrid) return;

  const sections = [
    {
      title: '🏢 POPULAR FOR BUSINESS',
      items: [
        { value: 'solicitor', icon: '📣', color: '#eab308', label: 'Solicitor' },
        { value: 'hatod', icon: '📦', color: '#6366f1', label: 'Transporter' },
        { value: 'kompra', icon: '🛒', color: '#22c55e', label: 'Shopper' },
        { value: 'limpyo', icon: '🧹', color: '#06b6d4', label: 'Basic Cleaner' }
      ]
    },
    {
      title: '🛠️ Maintenance & Trades',
      items: [
        { value: 'plumber', icon: '🚰', color: '#0ea5e9', label: 'Plumber' },
        { value: 'handyman', icon: '🛠️', color: '#f59e0b', label: 'Handyman' },
        { value: 'gardner', icon: '👩🏻‍🌾', color: '#10b981', label: 'Gardner' },
        { value: 'electrician', icon: '⚡', color: '#fbbf24', label: 'Electrician' },
        { value: 'mechanic', icon: '👨🏻‍🔧', color: '#ef4444', label: 'Mechanic' },
        { value: 'aircon', icon: '❄️', color: '#38bdf8', label: 'AC Cleaner' }
      ]
    },
    {
      title: '🏢 Office Support',
      items: [
        { value: 'clerical', icon: '🗂️', color: '#a855f7', label: 'Clerical' },
        { value: 'staff', icon: '🙋🏻', color: '#a855f7', label: 'Assistant' },
        { value: 'ittech', icon: '🛜', color: '#06b6d4', label: 'IT Tech' },
        { value: 'researcher', icon: '🔍', color: '#0ea5e9', label: 'Researcher' },
        { value: 'accountant', icon: '💰', color: '#f59e0b', label: 'Accountant' },
        { value: 'marketer', icon: '📊', color: '#22c55e', label: 'Marketer' }
      ]
    },
    {
      title: '🛍️ Retail Services',
      items: [
        { value: 'tindera', icon: '🏪', color: '#ec4899', label: 'Tindera' },
        { value: 'reception', icon: '👩🏻‍💼', color: '#14b8a6', label: 'Reception' },
        { value: 'waiter', icon: '💁🏻‍♂️', color: '#14b8a6', label: 'Waiter' },
        { value: 'security', icon: '👮🏻', color: '#ef4444', label: 'Security' },
        { value: 'driver', icon: '🚗', color: '#3b82f6', label: 'Driver' },
        { value: 'tourguide', icon: '🧭', color: '#22c55e', label: 'Tour Guide' },
        { value: 'trainer', icon: '🏃', color: '#f59e0b', label: 'Trainer' },
        { value: 'chef', icon: '👩🏻‍🍳', color: '#f97316', label: 'Chef' },
        { value: 'realtor', icon: '🏡', color: '#ec4899', label: 'Realtor' }
      ]
    },
    {
      title: '🏠 Home Services',
      items: [
        { value: 'hugas', icon: '🍽️', color: '#06b6d4', label: 'Washer' },
        { value: 'laba', icon: '👕', color: '#8b5cf6', label: 'Laba' },
        { value: 'luto', icon: '🍳', color: '#f97316', label: 'Cook' },
        { value: 'barber', icon: '💇🏻', color: '#3b82f6', label: 'Barber' },
        { value: 'pila', icon: '🧍🏻', color: '#0ea5e9', label: 'Line-Up' },
        { value: 'tutor', icon: '📚', color: '#14b8a6', label: 'Tutor' },
        { value: 'massage', icon: '💆🏻‍♀️', color: '#a855f7', label: 'Massager' },
        { value: 'petcare', icon: '🐾', color: '#fb923c', label: 'Pet Care' },
        { value: 'hakot', icon: '🚚', color: '#84cc16', label: 'Movers' }
      ]
    },
    {
      title: '🏗️ Construction',
      items: [
        { value: 'builder', icon: '👷🏻', color: '#22c55e', label: 'Builder' },
        { value: 'carpenter', icon: '🔨', color: '#8b5cf6', label: 'Carpenter' },
        { value: 'painter', icon: '🖌️', color: '#f59e0b', label: 'Painter' },
        { value: 'engineer', icon: '⚙️', color: '#0ea5e9', label: 'Engineer' },
        { value: 'architect', icon: '🏛️', color: '#facc15', label: 'Architect' },
        { value: 'landscaper', icon: '🌿', color: '#65a30d', label: 'Landscaper' }
      ]
    },
    {
      title: '🎨 Creative & Media',
      items: [
        { value: 'photographer', icon: '📷', color: '#8b5cf6', label: 'Photographer' },
        { value: 'videographer', icon: '🎥', color: '#06b6d4', label: 'Videographer' },
        { value: 'editor', icon: '🎬', color: '#a855f7', label: 'Editor' },
        { value: 'artist', icon: '🖼️', color: '#f472b6', label: 'Artist' },
        { value: 'musician', icon: '🎵', color: '#a855f7', label: 'Musician' },
        { value: 'performer', icon: '💃🏻', color: '#ec4899', label: 'Performer' },
        { value: 'creative', icon: '✨', color: '#ec4899', label: 'Creative' },
        { value: 'tailor', icon: '✂️', color: '#8b5cf6', label: 'Tailor' },
        { value: 'social', icon: '📱', color: '#ec4899', label: 'Social' }
      ]
    },
    {
      title: '🎓 Professional Services',
      items: [
        { value: 'doctor', icon: '🧑🏻‍⚕️', color: '#3b82f6', label: 'Doctor' },
        { value: 'nurse', icon: '❤️‍🩹', color: '#ec4899', label: 'Nurse' },
        { value: 'lawyer', icon: '⚖️', color: '#6366f1', label: 'Lawyer' },
        { value: 'consultant', icon: '💼', color: '#10b981', label: 'Consultant' },
        { value: 'therapist', icon: '🧘🏻', color: '#ec4899', label: 'Therapist' },
        { value: 'programmer', icon: '💻', color: '#6366f1', label: 'Programmer' }
      ]
    }
  ];

  let html = '';
  sections.forEach((section, sectionIndex) => {
    html += `
      <div class="np2-category-section-divider">
        <div class="np2-category-section-title">${section.title}</div>
      </div>
    `;
    html += `<div class="np2-category-group${sectionIndex === 0 ? ' np2-category-group--hero' : ''}">`;
    section.items.forEach((item) => {
      html += `
        <div class="np2-category-card" data-value="${item.value}" data-icon="${item.icon}" data-color="${item.color}">
          <div class="np2-category-icon" style="filter: drop-shadow(0 0 12px ${item.color});">${item.icon}</div>
          <div class="np2-category-label">${item.label}</div>
        </div>
      `;
    });
    html += '</div>';
  });

  categoryGrid.innerHTML = html;
}

function initializeJobCategory() {
  const categorySelect = document.getElementById('jobCategorySelect');
  const categoryDropdown = document.getElementById('jobCategoryDropdown');
  const categoryValue = document.getElementById('jobCategoryValue');
  const searchInput = document.getElementById('categorySearchInput');

  // Keep modal arrangement synced with homepage/listing sections
  buildJobCategoryGrid(categoryDropdown);
  
  // Handle category card clicks
  categoryDropdown.addEventListener('click', function(e) {
    const card = e.target.closest('.np2-category-card');
    if (card) {
      const value = card.dataset.value;
      const label = card.querySelector('.np2-category-label').textContent;
      const icon = card.dataset.icon;
      const color = card.dataset.color;
      
      console.log('📦 Category selected:', value, '(' + label + ')');
      
      np2State.selectedCategory = value;
      np2State.categoryLabel = label;
      np2State.categoryIcon = icon;
      np2State.categoryColor = color;
      
      categoryValue.textContent = label;
      categoryValue.classList.remove('placeholder');
      
      // Update headers for all steps
      updateCategoryHeaders(label);
      
      // Update icon display for step 2
      updateCategoryIconDisplay(icon, color);
      
      // Close overlay instead of dropdown
      const overlay = document.getElementById('jobCategoryOverlay');
      if (overlay) overlay.classList.remove('show');
      categorySelect.classList.remove('active');
      
      console.log('✅ State updated. Current category:', np2State.selectedCategory);
      
      // Update extras for this category
      updateExtrasForCategory(value);
      // Sync category-specific placeholders, title tip, privacy reminder & price guide
      applyPostWizardLanguage(np2State.selectedLang);
    }
  });
  
  // Search functionality
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      const searchTerm = this.value.toLowerCase();
      const cards = categoryDropdown.querySelectorAll('.np2-category-card');
      
      cards.forEach(card => {
        const label = card.querySelector('.np2-category-label').textContent.toLowerCase();
        const value = card.dataset.value.toLowerCase();
        if (label.includes(searchTerm) || value.includes(searchTerm)) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
    searchInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.keyCode === 13) {
        e.preventDefault();
        this.blur();
      }
    });
  }
}

// Helper function to update category headers
function updateCategoryHeaders(label) {
  const header2 = document.getElementById('headerCategory2');
  const header3 = document.getElementById('headerCategory3');
  const header4 = document.getElementById('headerCategory4');
  
  const displayText = `(${label})`;
  
  if (header2) header2.textContent = displayText;
  if (header3) header3.textContent = displayText;
  if (header4) header4.textContent = displayText;
  
  console.log('📋 Updated category headers:', displayText);
}

// Helper function to update category icon display
function updateCategoryIconDisplay(icon, color) {
  const iconDisplay = document.getElementById('categoryIconDisplay');
  const iconLarge = document.getElementById('categoryIconLarge');
  
  if (iconDisplay && iconLarge) {
    iconLarge.textContent = icon;
    iconLarge.style.filter = `drop-shadow(0 0 20px ${color})`;
    iconDisplay.style.display = 'flex';
    console.log('✨ Updated category icon:', icon);
  }
}

// ========================== LOCATION (REGION & CITY) ==========================

function initializeRegion() {
  const regionSelect = document.getElementById('regionSelect');
  const regionDropdown = document.getElementById('regionDropdown');
  const regionValue = document.getElementById('regionValue');
  
  // Populate regions (same order as listing.js: original 9 first, then the
  // nationwide-expansion additions sorted alphabetically -- see ph-locations.js)
  const regions = PH_LOCATIONS_REGION_ORDER;
  populateDropdown('regionDropdown', regions, np2State.selectedRegion);
  
  // Handle region selection
  regionDropdown.addEventListener('click', function(e) {
    const option = e.target.closest('.np2-dropdown-option');
    if (option) {
      const value = option.dataset.value;
      np2State.selectedRegion = value;
      regionValue.textContent = value;
      regionValue.classList.remove('placeholder');
      
      // Close overlay
      const overlay = document.getElementById('regionOverlay');
      if (overlay) overlay.classList.remove('show');
      regionSelect.classList.remove('active');
      
      // Update cities
      updateCityOptions();
      
      // Set default city based on region
      const defaultCities = {
        'CEBU': 'CEBU CITY',
        'BOHOL': 'Tagbilaran City',
        'LEYTE': 'Tacloban City',
        'MASBATE': 'Masbate City',
        'NEGROS': 'Bacolod City',
        'PANAY': 'Iloilo City',
        'SAMAR': 'Catbalogan City',
        'SIQUIJOR': 'Siquijor',
        'BILIRAN': 'Naval',
        'CAMIGUIN': 'Mambajao',
        'DINAGAT ISLANDS': 'San Jose', // key was "DINAGAT" before the 2026-08-03 nationwide
        // expansion -- fixed to match the actual PH_LOCATIONS key (this entry was previously
        // unreachable dead code since "DINAGAT" never matched any real region in the dropdown).
        // "SOUTHERN LEYTE" (below) is intentionally left as an unreachable leftover -- Southern
        // Leyte is merged into the single "LEYTE" key (same as the pre-existing app convention),
        // not its own separate region.
        'SOUTHERN LEYTE': 'Maasin City',
        'DAVAO': 'Davao City',
        'MANILA': 'Manila'
      };
      
      const defaultCity = defaultCities[value];
      
      if (defaultCity) {
        // Use generic handler to update city AND extras
        handleCityChange(defaultCity);
      } else {
        // No default city - reset
        np2State.selectedCity = null;
        np2State.extras1Value = null;
        np2State.extras2Value = null;
        const cityValueElement = document.getElementById('cityValue');
        if (cityValueElement) {
          cityValueElement.textContent = 'Select city...';
          cityValueElement.classList.add('placeholder');
        }
      }
    }
  });
}

function initializeCity() {
  const citySelect = document.getElementById('citySelect');
  const cityDropdown = document.getElementById('cityDropdown');
  const cityValue = document.getElementById('cityValue');
  
  // Handle city selection
  cityDropdown.addEventListener('click', function(e) {
    const option = e.target.closest('.np2-dropdown-option');
    if (option) {
      const value = option.dataset.value;
      
      // Close overlay
      const overlay = document.getElementById('cityOverlay');
      if (overlay) overlay.classList.remove('show');
      citySelect.classList.remove('active');
      
      // Use generic handler to update city AND extras
      handleCityChange(value);
    }
  });
}

function updateCityOptions() {
  const cities = locationData[np2State.selectedRegion] || [];
  populateDropdown('cityDropdown', cities);
}

// Generic function to handle city changes (manual or automatic)
function handleCityChange(city) {
  if (!city) return;
  
  console.log('🏙️ City changed to:', city);
  
  // Update state
  np2State.selectedCity = city;
  
  // Update UI
  const cityValueElement = document.getElementById('cityValue');
  if (cityValueElement) {
    cityValueElement.textContent = city;
    cityValueElement.classList.remove('placeholder');
  }
  
  // Clear extras state
  np2State.extras1Value = null;
  np2State.extras2Value = null;
  
  // Update extras for current category (resets the location detail input for the new city)
  if (np2State.selectedCategory) {
    updateExtrasForCategory(np2State.selectedCategory);
    console.log('✅ Updated extras for city:', city);
  }
}

// ========================== EXTRAS SYSTEM ==========================

function updateExtrasForCategory(category) {
  const config = extrasConfig[category];
  if (!config) {
    document.getElementById('extrasContainer').style.display = 'none';
    return;
  }
  
  document.getElementById('extrasContainer').style.display = 'block';
  
  // Update Field 1
  updateExtrasField(1, config.field1);
  
  // Update Field 2
  updateExtrasField(2, config.field2);

  const extInput1 = document.getElementById('extrasField1Input');
  if (extInput1) {
    extInput1.enterKeyHint = (config.field2 && config.field2.menuType === 'location') ? 'next' : 'done';
  }
}

function updateExtrasField(fieldNumber, fieldConfig) {
  const container = document.getElementById(`extrasField${fieldNumber}Container`);
  const label = document.getElementById(`extrasField${fieldNumber}Label`);
  const select = document.getElementById(`extrasField${fieldNumber}Select`);
  const value = document.getElementById(`extrasField${fieldNumber}Value`);
  const dropdown = document.getElementById(`extrasField${fieldNumber}Dropdown`);
  const input = document.getElementById(`extrasField${fieldNumber}Input`);
  const charCounter = document.getElementById(`extrasField${fieldNumber}CharCount`);
  
  if (!container || !label || !select || !value || !dropdown) return;
  
  // Update label (translated to current wizard language when available)
  const translatedExtraLabel = (window.GisugoCategoryGuides && typeof window.GisugoCategoryGuides.translateExtraLabel === 'function')
    ? window.GisugoCategoryGuides.translateExtraLabel(fieldConfig.label || '', np2State.selectedLang)
    : (fieldConfig.label || '');
  label.textContent = translatedExtraLabel;
  const requiredMark = document.createElement('span');
  requiredMark.className = 'np2-required';
  requiredMark.textContent = '*';
  label.appendChild(requiredMark);
  
  // Location fields are always a free-text "location detail" input, never a dropdown --
  // structured barangay data was removed 2026-08-03 (see decision trail near locationData
  // above). Every category using menuType "location" hits this branch.
  if (fieldConfig.menuType === 'location') {
    select.style.display = 'none';
    const counterEl = document.getElementById(`extrasField${fieldNumber}Counter`);
    const uiLang = (window.GisugoCategoryGuides && window.GisugoCategoryGuides.POST_UI_COPY)
      ? (window.GisugoCategoryGuides.POST_UI_COPY[np2State.selectedLang] || window.GisugoCategoryGuides.POST_UI_COPY.english)
      : null;
    if (input) {
      input.style.display = 'block';
      input.placeholder = fieldConfig.placeholder || (uiLang && uiLang.barangayPlaceholder) || 'Barangay name or general area';
      input.value = '';
      if (charCounter) charCounter.textContent = '0';
      if (counterEl) counterEl.style.display = 'block';
      // Sanitization only (strips disallowed characters); the always-fires counter/state
      // update lives in initializeExtras() below, since this callback only runs when
      // characters actually get stripped, not on every normal keystroke.
      blockUnsupportedCharsForInput(input, function(sanitizedValue) {
        if (fieldNumber === 1) np2State.extras1Value = sanitizedValue;
        if (fieldNumber === 2) np2State.extras2Value = sanitizedValue;
        if (charCounter) charCounter.textContent = sanitizedValue.length;
      });
    }
    if (fieldNumber === 1) np2State.extras1Value = null;
    if (fieldNumber === 2) np2State.extras2Value = null;
    return;
  }
  
  // Get menu type config
  const menuTypeConfig = menuTypes[fieldConfig.menuType];
  if (!menuTypeConfig) return;
  
  // Get options
  let options = null;
  if (menuTypeConfig.getOptions) {
    options = menuTypeConfig.getOptions();
  } else if (menuTypeConfig.options) {
    options = menuTypeConfig.options;
  }
  
  // Show dropdown, hide input
  select.style.display = 'flex';
  if (input) {
    input.style.display = 'none';
  }
  const nonLocationCounterEl = document.getElementById(`extrasField${fieldNumber}Counter`);
  if (nonLocationCounterEl) nonLocationCounterEl.style.display = 'none';
  
  // Populate dropdown
  if (options) {
    dropdown.innerHTML = '';
    options.forEach(option => {
      const div = document.createElement('div');
      div.className = 'np2-dropdown-option';
      div.dataset.value = option;
      div.textContent = option;
      dropdown.appendChild(div);
    });
    
    // Reset value
    const uiLangOpt = (window.GisugoCategoryGuides && window.GisugoCategoryGuides.POST_UI_COPY)
      ? (window.GisugoCategoryGuides.POST_UI_COPY[np2State.selectedLang] || window.GisugoCategoryGuides.POST_UI_COPY.english)
      : null;
    value.textContent = (uiLangOpt && uiLangOpt.selectOptionPlaceholder) || 'Select option...';
    value.classList.add('placeholder');
    
    // Clear state
    if (fieldNumber === 1) np2State.extras1Value = null;
    if (fieldNumber === 2) np2State.extras2Value = null;
  }
}

function initializeExtras() {
  // Handle extras dropdown clicks
  [1, 2].forEach(fieldNumber => {
    const dropdown = document.getElementById(`extrasField${fieldNumber}Dropdown`);
    const value = document.getElementById(`extrasField${fieldNumber}Value`);
    const select = document.getElementById(`extrasField${fieldNumber}Select`);
    const input = document.getElementById(`extrasField${fieldNumber}Input`);
    
    if (dropdown) {
      dropdown.addEventListener('click', function(e) {
        const option = e.target.closest('.np2-dropdown-option');
        if (option) {
          const optionValue = option.dataset.value;
          value.textContent = optionValue;
          value.classList.remove('placeholder');
          
          // Close overlay
          const overlayId = `extrasField${fieldNumber}Overlay`;
          const overlay = document.getElementById(overlayId);
          if (overlay) overlay.classList.remove('show');
          select.classList.remove('active');
          
          // Update state
          if (fieldNumber === 1) np2State.extras1Value = optionValue;
          if (fieldNumber === 2) np2State.extras2Value = optionValue;
        }
      });
    }
    
    // Handle input field changes (location detail free-text fields)
    const charCounter = document.getElementById(`extrasField${fieldNumber}CharCount`);
    if (input) {
      input.addEventListener('input', function() {
        if (fieldNumber === 1) np2State.extras1Value = this.value;
        if (fieldNumber === 2) np2State.extras2Value = this.value;
        if (charCounter) charCounter.textContent = this.value.length;
      });
      input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.keyCode === 13) {
          e.preventDefault();
          if (fieldNumber === 1) {
            const field2Input = document.getElementById('extrasField2Input');
            if (field2Input && field2Input.style.display !== 'none') {
              field2Input.focus();
              return;
            }
          }
          this.blur();
        }
      });
    }
  });
}

// ========================== JOB DETAILS ==========================

function initializeJobDetails() {
  const titleInput = document.getElementById('jobTitleInput');
  const titleCharCount = document.getElementById('titleCharCount');
  const dateInput = document.getElementById('jobDateInput');
  const descriptionTextarea = document.getElementById('jobDescriptionTextarea');
  
  // Title input with character counter + focus inline Title Tip
  const titleTipStrip = document.getElementById('np2TitleTipStrip');
  if (titleInput && titleCharCount) {
    blockUnsupportedCharsForInput(titleInput, function(sanitizedValue) {
      np2State.jobTitle = sanitizedValue;
      titleCharCount.textContent = sanitizedValue.length;
    });
    titleInput.addEventListener('input', function() {
      np2State.jobTitle = this.value;
      titleCharCount.textContent = this.value.length;
    });
    titleInput.addEventListener('focus', function() {
      if (titleTipStrip && titleTipStrip.textContent.trim()) {
        titleTipStrip.style.display = 'block';
      }
    });
    titleInput.addEventListener('blur', function() {
      if (titleTipStrip) titleTipStrip.style.display = 'none';
    });
    titleInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.keyCode === 13) {
        e.preventDefault();
        this.blur();
      }
    });
  }
  
  // Date input
  if (dateInput) {
    dateInput.addEventListener('change', function() {
      np2State.jobDate = this.value;
    });
  }
  
  // Description textarea + mobile Done ✓ pill
  const descriptionDoneBtn = document.getElementById('np2DescriptionDoneBtn');
  if (descriptionTextarea) {
    blockUnsupportedCharsForInput(descriptionTextarea, function(sanitizedValue) {
      np2State.jobDescription = sanitizedValue;
    });
    descriptionTextarea.addEventListener('input', function() {
      np2State.jobDescription = this.value;
    });
    descriptionTextarea.addEventListener('focus', function() {
      if (descriptionDoneBtn) descriptionDoneBtn.style.display = 'inline-flex';
    });
    descriptionTextarea.addEventListener('blur', function() {
      if (descriptionDoneBtn) descriptionDoneBtn.style.display = 'none';
    });
    if (descriptionDoneBtn) {
      descriptionDoneBtn.addEventListener('mousedown', function(e) {
        e.preventDefault();
      });
      descriptionDoneBtn.addEventListener('click', function() {
        descriptionTextarea.blur();
      });
    }
  }
  
  // Initialize time selectors
  initializeTimeSelectors();
  
  // Initialize photo upload
  initializePhotoUpload();
  
  // Initialize textarea auto-scroll for mobile
  initializeTextareaAutoScroll();
}

function initializeTimeSelectors() {
  // Start Hour
  const startHourDropdown = document.getElementById('startHourDropdown');
  const startHourValue = document.getElementById('startHourValue');
  const startHourSelect = document.getElementById('startHourSelect');
  
  if (startHourDropdown) {
    startHourDropdown.addEventListener('click', function(e) {
      const option = e.target.closest('.np2-dropdown-option');
      if (option) {
        const value = option.dataset.value;
        np2State.startHour = value;
        startHourValue.textContent = value;
        startHourValue.classList.remove('placeholder');
        
        // Close overlay
        const overlay = document.getElementById('startHourOverlay');
        if (overlay) overlay.classList.remove('show');
        startHourSelect.classList.remove('active');
      }
    });
  }
  
  // Start Period
  const startPeriodDropdown = document.getElementById('startPeriodDropdown');
  const startPeriodValue = document.getElementById('startPeriodValue');
  const startPeriodSelect = document.getElementById('startPeriodSelect');
  
  if (startPeriodDropdown) {
    startPeriodDropdown.addEventListener('click', function(e) {
      const option = e.target.closest('.np2-dropdown-option');
      if (option) {
        const value = option.dataset.value;
        np2State.startPeriod = value;
        startPeriodValue.textContent = value;
        
        // Close overlay
        const overlay = document.getElementById('startPeriodOverlay');
        if (overlay) overlay.classList.remove('show');
        startPeriodSelect.classList.remove('active');
      }
    });
  }
  
  // End Hour
  const endHourDropdown = document.getElementById('endHourDropdown');
  const endHourValue = document.getElementById('endHourValue');
  const endHourSelect = document.getElementById('endHourSelect');
  
  if (endHourDropdown) {
    endHourDropdown.addEventListener('click', function(e) {
      const option = e.target.closest('.np2-dropdown-option');
      if (option) {
        const value = option.dataset.value;
        np2State.endHour = value;
        endHourValue.textContent = value;
        endHourValue.classList.remove('placeholder');
        
        // Close overlay
        const overlay = document.getElementById('endHourOverlay');
        if (overlay) overlay.classList.remove('show');
        endHourSelect.classList.remove('active');
      }
    });
  }
  
  // End Period
  const endPeriodDropdown = document.getElementById('endPeriodDropdown');
  const endPeriodValue = document.getElementById('endPeriodValue');
  const endPeriodSelect = document.getElementById('endPeriodSelect');
  
  if (endPeriodDropdown) {
    endPeriodDropdown.addEventListener('click', function(e) {
      const option = e.target.closest('.np2-dropdown-option');
      if (option) {
        const value = option.dataset.value;
        np2State.endPeriod = value;
        endPeriodValue.textContent = value;
        
        // Close overlay
        const overlay = document.getElementById('endPeriodOverlay');
        if (overlay) overlay.classList.remove('show');
        endPeriodSelect.classList.remove('active');
      }
    });
  }
}

function initializePhotoUpload() {
  const photoInput = document.getElementById('jobPhotoInput');
  const uploadArea = document.getElementById('photoUploadArea');
  const preview = document.getElementById('photoPreview');
  const previewImage = document.getElementById('photoPreviewImage');
  const removeBtn = document.getElementById('photoRemoveBtn');
  
  if (uploadArea) {
    uploadArea.addEventListener('click', function() {
      photoInput.click();
    });
  }
  
  if (photoInput) {
    photoInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      if (file) {
        if (file.size > 5 * 1024 * 1024) {
          showToast('Image size must be less than 5MB', 'error');
          return;
        }
        
        // Process image with compression and 16:9 cropping
        processImageWithSmartStorage(file, function(processedDataURL) {
          np2State.photoFile = file;
          np2State.photoDataUrl = processedDataURL; // Store cropped version for preview
          
          // CSS-only flicker fix: prep image first, then swap display
          previewImage.onload = function() {
            uploadArea.style.display = 'none';
            preview.style.display = 'block';
          };
          previewImage.src = processedDataURL;
          
          console.log('📸 Photo uploaded and processed successfully');
        });
      }
    });
  }
  
  if (removeBtn) {
    removeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      np2State.photoFile = null;
      np2State.photoDataUrl = null;
      processedJobPhoto = null; // Clear processed photo data
      previewImage.src = '';
      photoInput.value = '';
      preview.style.display = 'none';
      uploadArea.style.display = 'block';
    });
  }
}

// Initialize textarea auto-scroll on mobile
function initializeTextareaAutoScroll() {
  const textarea = document.getElementById('jobDescriptionTextarea');
  if (textarea) {
    textarea.addEventListener('focus', function() {
      // Only on mobile devices (viewport width <= 600px)
      if (window.innerWidth <= 600) {
        setTimeout(() => {
          this.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300); // Delay to allow keyboard to appear
      }
    });
  }
}

// ========================== PAYMENT ==========================

function initializePayment() {
  const perJobOption = document.getElementById('paymentPerJob');
  const perHourOption = document.getElementById('paymentPerHour');
  const amountInput = document.getElementById('paymentAmountInput');
  
  // Gig use type graphic selector
  if (perJobOption) {
    perJobOption.addEventListener('click', function() {
      np2State.gigUseType = 'Personal';
      perJobOption.classList.add('active');
      if (perHourOption) perHourOption.classList.remove('active');
      console.log('🙋 Gig use type: Personal');
    });
  }
  
  if (perHourOption) {
    perHourOption.addEventListener('click', function() {
      np2State.gigUseType = 'Business';
      perHourOption.classList.add('active');
      if (perJobOption) perJobOption.classList.remove('active');
      console.log('🏢 Gig use type: Business');
    });
  }
  
  // Payment amount input
  if (amountInput) {
    amountInput.addEventListener('input', function() {
      np2State.paymentAmount = this.value;
    });
    
    // Close mobile keyboard on Enter key
    amountInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.keyCode === 13) {
        e.preventDefault();
        this.blur(); // Close mobile keyboard
      }
    });
  }
}

// ========================== NAVIGATION ==========================

function initializeNavigation() {
  const backBtn = document.getElementById('backBtn');
  const nextBtn = document.getElementById('nextBtn');
  const previewBtn = document.getElementById('previewBtn');
  
  console.log('🔧 Initializing navigation...');
  console.log('Back button:', backBtn);
  console.log('Next button:', nextBtn);
  console.log('Preview button:', previewBtn);
  
  if (backBtn) {
    backBtn.addEventListener('click', function() {
      console.log('⬅️ Back button clicked');
      if (np2State.currentStep > 1) {
        np2State.currentStep--;
        showSection(np2State.currentStep);
        window.scrollTo(0, 0);
      }
    });
  } else {
    console.warn('⚠️ Back button not found!');
  }
  
  if (nextBtn) {
    console.log('✅ Continue button found, adding click listener...');
    nextBtn.addEventListener('click', function(e) {
      console.log('🔵 ========== CONTINUE BUTTON CLICKED ==========');
      console.log('Event:', e);
      console.log('Current step:', np2State.currentStep);
      console.log('Selected category:', np2State.selectedCategory);
      console.log('Full state:', JSON.stringify(np2State, null, 2));
      
      // Continue is "locked" (grayed out) on step 1 until a disclaimer language
      // tab has been read. It's a real clickable button (not the native `disabled`
      // attribute) specifically so this click can still be caught here and used to
      // draw attention to the disclaimer instead of doing nothing.
      if (nextBtn.classList.contains('np2-btn-locked')) {
        console.log('🔒 Continue is locked — disclaimer not read yet, shaking for attention');
        shakeBeforeContinueDisclaimer();
        return;
      }

      if (np2State.listingCapBlocked) {
        showGigCapOverlay(np2State.listingCapMessage, { leaveOnClose: true });
        return;
      }
      
      const validationResult = validateCurrentStep();
      console.log('Validation result:', validationResult);
      
      if (validationResult) {
        console.log('✅ Validation passed! Moving to next step...');
        if (np2State.currentStep < 4) {
          np2State.currentStep++;
          console.log('New step:', np2State.currentStep);
          showSection(np2State.currentStep);
          window.scrollTo(0, 0);
        }
      } else {
        console.log('❌ Validation failed');
      }
    });
    console.log('✅ Click listener attached to Continue button');
  } else {
    console.error('❌ Continue button NOT FOUND! ID: nextBtn');
  }
  
  if (previewBtn) {
    previewBtn.addEventListener('click', function() {
      if (validateCurrentStep()) {
        showPreview();
      }
    });
  }
}

// Nudges an element with a brief shake animation to draw attention to it (e.g. a
// locked/blocked action was attempted). Re-triggers cleanly even on repeated clicks by
// removing the animation class first and re-adding it on the next frame. Tracks the
// pending animationend listener per-element (WeakMap) so rapid repeated triggers on the
// same element can't stack listeners, while still allowing two different elements
// (disclaimer box, category card) to shake independently without interfering.
const _np2ShakeEndHandlers = new WeakMap();

function triggerAttentionShake(element) {
  if (!element) return;

  const existingHandler = _np2ShakeEndHandlers.get(element);
  if (existingHandler) {
    element.removeEventListener('animationend', existingHandler);
    _np2ShakeEndHandlers.delete(element);
  }

  element.classList.remove('np2-attention-shake');
  // Force a reflow so the class removal actually takes effect before we re-add it,
  // otherwise the browser may not replay the animation on rapid repeat triggers.
  void element.offsetWidth;
  element.classList.add('np2-attention-shake');

  const handleShakeEnd = function() {
    element.classList.remove('np2-attention-shake');
    _np2ShakeEndHandlers.delete(element);
  };
  _np2ShakeEndHandlers.set(element, handleShakeEnd);
  element.addEventListener('animationend', handleShakeEnd, { once: true });
}

// Nudges the "Before You Continue" disclaimer box so a click on the (visually locked)
// Continue button has a visible response instead of doing nothing.
function shakeBeforeContinueDisclaimer() {
  triggerAttentionShake(document.querySelector('.np2-disclaimer-section'));
}

// Scrolls the "Select Gig Category" card into view and shakes it. Needed because once a
// disclaimer language tab is read, the disclaimer box expands with the full trilingual
// text, pushing this card further down the page -- it can end up sitting right behind
// the fixed bottom nav-buttons bar, so a plain toast alone is easy to miss/not connect
// to this card. Waits for the smooth scroll to roughly finish before shaking so the
// animation is visible once the card is actually in view, not off-screen mid-scroll.
function shakeAndScrollToCategoryCard() {
  const categoryCard = document.getElementById('categoryCardSection');
  if (!categoryCard) return;
  categoryCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(function() {
    triggerAttentionShake(categoryCard);
  }, 400);
}

// ========================== PREVIEW OVERLAY ==========================

function showPreview() {
  const overlay = document.getElementById('previewOverlay');
  
  // Update preview content
  document.getElementById('previewCategory').textContent = getCategoryDisplayName(np2State.selectedCategory);
  document.getElementById('previewLocation').textContent = `${np2State.selectedCity}, ${np2State.selectedRegion}`;
  document.getElementById('previewTitle').textContent = np2State.jobTitle;
  
  // Photo (use uploaded photo or category artwork fallback)
  const photoContainer = document.getElementById('previewPhotoContainer');
  const photo = document.getElementById('previewPhoto');
  if (np2State.photoDataUrl) {
    photo.src = np2State.photoDataUrl;
    photo.style.objectFit = 'cover';
    photo.style.background = '';
    photoContainer.style.display = 'block';
  } else {
    photo.src = getNp2CategoryFallbackImage(np2State.selectedCategory);
    photo.style.objectFit = 'contain';
    photo.style.background = 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)';
    photoContainer.style.display = 'block';
  }
  
  // Date
  // Parse date in local timezone (avoid UTC conversion)
  const [year, month, day] = np2State.jobDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  document.getElementById('previewDate').textContent = dateStr;
  
  // Time
  document.getElementById('previewTime').textContent = `${np2State.startHour}${np2State.startPeriod} - ${np2State.endHour}${np2State.endPeriod}`;
  
  // Extras
  const config = extrasConfig[np2State.selectedCategory];
  if (config) {
    const extras1Container = document.getElementById('previewExtras1Container');
    const extras2Container = document.getElementById('previewExtras2Container');
    
    if (np2State.extras1Value) {
      document.getElementById('previewExtras1Label').textContent = config.field1.label.toUpperCase();
      document.getElementById('previewExtras1Value').textContent = np2State.extras1Value;
      extras1Container.style.display = 'block';
    }
    
    if (np2State.extras2Value) {
      document.getElementById('previewExtras2Label').textContent = config.field2.label.toUpperCase();
      document.getElementById('previewExtras2Value').textContent = np2State.extras2Value;
      extras2Container.style.display = 'block';
    }
  }
  
  // Description
  document.getElementById('previewDescription').textContent = np2State.jobDescription;
  
  // Payment
  document.getElementById('previewPaymentAmount').textContent = `₱${np2State.paymentAmount}`;
  document.getElementById('previewPaymentType').textContent = formatPaymentTypeDisplay(np2State.gigUseType);
  
  // Show overlay
  overlay.classList.add('show');
}

function formatPaymentTypeDisplay(gigUseType) {
  return gigUseType || 'Personal';
}

// Single owner for #previewPostBtn — edit mode must NOT also fire postJob()
// (that race wiped gigs with empty np2State defaults after the phone-gate await).
let previewPostClickHandler = null;
let postJobInFlight = false;

function setPreviewPostBusy(isBusy) {
  const postBtn = document.getElementById('previewPostBtn');
  if (!postBtn) return;
  postBtn.disabled = !!isBusy;
  postBtn.style.opacity = isBusy ? '0.5' : '';
  postBtn.style.cursor = isBusy ? 'not-allowed' : '';
}

function setPreviewPostClickHandler(handler) {
  const postBtn = document.getElementById('previewPostBtn');
  if (!postBtn) return;
  if (previewPostClickHandler) {
    postBtn.removeEventListener('click', previewPostClickHandler);
    previewPostClickHandler = null;
  }
  // Clear legacy .onclick bindings from older edit-preview wiring
  postBtn.onclick = null;
  if (typeof handler === 'function') {
    previewPostClickHandler = handler;
    postBtn.addEventListener('click', previewPostClickHandler);
  }
}

function initializePreviewOverlay() {
  const overlay = document.getElementById('previewOverlay');
  const closeBtn = document.getElementById('previewCloseBtn');
  const editBtn = document.getElementById('previewEditBtn');
  
  if (closeBtn) {
    closeBtn.addEventListener('click', function() {
      overlay.classList.remove('show');
      overlay.classList.remove('active'); // Support both classes
    });
  }
  
  if (editBtn) {
    editBtn.addEventListener('click', function() {
      overlay.classList.remove('show');
      overlay.classList.remove('active'); // Support both classes
    });
  }
  
  // New / relist confirm — edit mode replaces this via showEditPreview
  setPreviewPostClickHandler(function() {
    postJob();
  });
  
  // Close on overlay click
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) {
      overlay.classList.remove('show');
      overlay.classList.remove('active'); // Support both classes
    }
  });
}

// ========================== POST JOB ==========================

async function postJob() {
  if (np2State.listingCapBlocked) {
    showGigCapOverlay(np2State.listingCapMessage, { leaveOnClose: true });
    return;
  }
  // Edit confirm uses showEditPreview → updateJob with form-collected data.
  // Never update from np2State here — edit form fields are NOT synced into np2State
  // (defaults are '', null AM/PM), which previously wiped live gigs.
  if (np2State.mode === 'edit') {
    console.warn('⚠️ postJob() ignored in edit mode — use edit preview confirm only');
    return;
  }

  if (postJobInFlight) return;
  postJobInFlight = true;
  setPreviewPostBusy(true);

  try {
  await postJobBody();
  } finally {
    postJobInFlight = false;
    setPreviewPostBusy(false);
  }
}

async function postJobBody() {
  // Require a phone number on file before posting (backfill for older accounts).
  if (typeof window.ensurePhoneOnFile === 'function') {
    const hasPhone = await window.ensurePhoneOnFile();
    if (!hasPhone) return;
  }

  // Show loading modal
  const loadingOverlay = document.getElementById('loadingOverlay');
  const loadingText = document.getElementById('loadingText');
  if (loadingText) loadingText.textContent = 'POSTING GIG...';
  if (loadingOverlay) {
    loadingOverlay.classList.add('show');
  }
  
  // Generate job number from timestamp
  const jobNumber = Date.now();
  
  // Create job object matching new-post.js format EXACTLY
  // Get extras config to build "Label: Value" format
  const config = extrasConfig[np2State.selectedCategory];
  const extras = [];
  if (config && np2State.extras1Value) {
    extras.push(`${config.field1.label} ${np2State.extras1Value}`);
  }
  if (config && np2State.extras2Value) {
    extras.push(`${config.field2.label} ${np2State.extras2Value}`);
  }
  
  // Get current user
  const currentUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  if (!currentUser) {
    alert('Please log in to post a gig.');
    return;
  }
  
  // Prepare poster info
  const posterName = currentUser.displayName || 'Anonymous';
  const posterThumbnail = currentUser.photoURL || null;
  
  // Create initial job object WITHOUT photo (to get Firestore jobId first)
  const jobData = {
    posterId: currentUser.uid,
    posterName: posterName,
    posterThumbnail: posterThumbnail,
    title: np2State.jobTitle,
    description: np2State.jobDescription,
    category: np2State.selectedCategory,
    thumbnail: null, // Will be updated after photo upload
    jobDate: np2State.jobDate,
    dateNeeded: np2State.jobDate,
    startTime: `${np2State.startHour} ${np2State.startPeriod}`,
    endTime: `${np2State.endHour} ${np2State.endPeriod}`,
    priceOffer: np2State.paymentAmount,
    paymentAmount: np2State.paymentAmount,
    gigUseType: np2State.gigUseType, // "Personal" or "Business"
    region: np2State.selectedRegion,
    city: np2State.selectedCity,
    extras: extras, // Now with labels: "Location: Marigondon"
    status: 'active',
    applicationCount: 0,
    applicationIds: [],
    datePosted: new Date().toISOString(),
    jobPageUrl: `${np2State.selectedCategory}.html`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  // Add relist metadata if in relist mode
  if (np2State.mode === 'relist' && np2State.relistJobId) {
    jobData.originalJobId = np2State.relistJobId;
    jobData.relistedFrom = np2State.relistJobId;
    jobData.relistedAt = new Date().toISOString();
    console.log('📋 RELIST MODE: Adding metadata for original job:', np2State.relistJobId);
  }
  
  // Save job using DataService pattern - CLEAN SEPARATION
  const useFirebase = typeof DataService !== 'undefined' && DataService.useFirebase();
  console.log(`📊 Saving job (backend ${useFirebase ? 'enabled' : 'unavailable'})`);
  console.log('📝 Job category:', np2State.selectedCategory);
  
  try {
    // ══════════════════════════════════════════════════════════════
    // FIREBASE MODE - Save ONLY to Firestore
    // ══════════════════════════════════════════════════════════════
    if (useFirebase) {
      console.log('🔥 FIREBASE MODE: Saving job to Firestore...');
      
      // Check if user is authenticated
      const user = await DataService.waitForAuth();
      if (!user) {
        alert('Please log in to post a job');
        window.location.href = 'login.html?redirect=new-post2.html';
        return;
      }
      
      let result;
      
      // NEW or RELIST MODE: Create new job (edit updates go through showEditPreview only)
      if (typeof createJob !== 'function') {
        throw new Error('createJob function not available');
      }
      console.log('📝 NEW/RELIST MODE: Creating new job (without photo)');
      result = await createJob(jobData);
      
      // New gig always gets job_photos/{uid}/{newJobId}.jpg — never the old
      // gig's filename. Photo is optional: if none was picked, 0 bytes are uploaded
      // and cards/gig page render the category artwork fallback.
      if (result.success && result.jobId && np2State.photoFile) {
        const useFirebaseStorage = typeof getFirebaseStorage === 'function' && getFirebaseStorage();
        let photoResult = null;
        try {
          if (typeof uploadJobPhoto === 'function' && useFirebaseStorage) {
            photoResult = await uploadJobPhoto(result.jobId, np2State.photoFile, currentUser.uid);
          }
          if (photoResult && photoResult.success && photoResult.url && typeof getFirestore === 'function') {
            const db = getFirestore();
            const photoFields = typeof jobPhotoWriteFields === 'function'
              ? jobPhotoWriteFields(photoResult)
              : {
                  thumbnail: photoResult.url,
                  photoFull: photoResult.photoFullUrl || photoResult.url
                };
            await db.collection('jobs').doc(result.jobId).update({
              ...photoFields,
              lastModified: firebase.firestore.FieldValue.serverTimestamp()
            });
          } else {
            alert('Gig created, but photo upload failed. You can edit the gig to add a photo.');
          }
        } catch (photoError) {
          console.error('❌ Photo attach error:', photoError);
          alert('Gig created, but photo upload failed. You can edit the gig to add a photo.');
        }
      }
      
      if (result.success) {
        console.log('✅ Job saved to Firebase with ID:', result.jobId);
        
        // Store the posted job ID for View Post button
        np2State.lastPostedJobId = result.jobId;
        np2State.lastPostedJobNumber = jobNumber;
        
        // Hide loading modal
        if (loadingOverlay) {
          loadingOverlay.classList.remove('show');
        }
        
        // Close preview overlay and show success
        document.getElementById('previewOverlay').classList.remove('show');
        showSuccessOverlay();
        return;
      } else if (result && result.code === 'gig_cap') {
        if (loadingOverlay) loadingOverlay.classList.remove('show');
        const preview = document.getElementById('previewOverlay');
        if (preview) preview.classList.remove('show');
        showGigCapOverlay(result.message);
        return;
      } else {
        throw new Error(result.message || 'Failed to save job to Firebase');
      }
    }
    
    throw new Error('Job posting backend unavailable');
  } catch (error) {
    console.error('❌ Error saving job:', error);
    console.error('❌ Error details:', error.message);
    console.error('❌ Stack trace:', error.stack);
    
    // Hide loading modal on error
    if (loadingOverlay) {
      loadingOverlay.classList.remove('show');
    }
    
    alert(`Failed to post job: ${error.message}`);
    showToast('Failed to post job. Please try again.', 'error');
  }
}

function showSuccessOverlay() {
  const overlay = document.getElementById('successOverlay');
  const locationText = document.getElementById('successLocation');
  
  locationText.textContent = `Your job is now live and visible to workers in ${np2State.selectedCity}, ${np2State.selectedRegion}.`;
  
  overlay.classList.add('show');
  
  // Trigger confetti animation
  triggerConfetti();
}

function closeGigCapOverlay() {
  const overlay = document.getElementById('gigCapOverlay');
  if (!overlay) return;
  overlay.classList.remove('show');
  if (overlay.dataset.leaveOnClose === '1') {
    if (window.history.length > 1) window.history.back();
    else window.location.href = 'index.html';
  }
}

function showGigCapOverlay(detail, options) {
  const overlay = document.getElementById('gigCapOverlay');
  if (!overlay) {
    alert(detail || 'You have reached the listing limit.');
    return;
  }
  const countMatch = String(detail || '').match(/\d+/);
  if (countMatch) {
    overlay.querySelectorAll('[data-gig-cap-count]').forEach(function(node) {
      node.textContent = countMatch[0];
    });
  } else {
    const detailEl = document.getElementById('gigCapDetail');
    if (detailEl) detailEl.textContent = detail || '';
  }
  overlay.dataset.leaveOnClose = options && options.leaveOnClose ? '1' : '';
  const tabs = overlay.querySelectorAll('.np2-lang-tab');
  const panels = {
    english: document.getElementById('gigCapEnglish'),
    bisaya: document.getElementById('gigCapBisaya'),
    tagalog: document.getElementById('gigCapTagalog')
  };
  function showLang(lang) {
    tabs.forEach((tab) => tab.classList.toggle('active', tab.getAttribute('data-lang') === lang));
    Object.keys(panels).forEach((key) => {
      if (panels[key]) panels[key].style.display = key === lang ? '' : 'none';
    });
  }
  if (!overlay.dataset.bound) {
    overlay.dataset.bound = '1';
    tabs.forEach((tab) => {
      tab.addEventListener('click', function() {
        showLang(tab.getAttribute('data-lang') || 'english');
      });
    });
    const closeBtn = document.getElementById('gigCapCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeGigCapOverlay);
    overlay.addEventListener('click', function(event) {
      if (event.target === overlay) closeGigCapOverlay();
    });
  }
  showLang('english');
  overlay.classList.add('show');
}

// Confetti Animation
function triggerConfetti() {
  const duration = 2000;
  const particleCount = 80;
  const colors = ['#10b981', '#4CAF50', '#2ecc71', '#27ae60', '#3d8b40', '#fbbf24', '#f59e0b'];
  
  // Center point (middle of screen)
  const originX = window.innerWidth / 2;
  const originY = window.innerHeight / 2;

  // Create burst of confetti from center point
  for (let i = 0; i < particleCount; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti-particle';
    
    // Random angle and velocity for explosion effect
    const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5;
    const velocity = Math.random() * 300 + 200;
    const size = Math.random() * 10 + 5;
    
    // Calculate final position
    const deltaX = Math.cos(angle) * velocity;
    const deltaY = Math.sin(angle) * velocity - 100; // Bias upward
    
    confetti.style.cssText = `
      position: fixed;
      width: ${size}px;
      height: ${size}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      left: ${originX}px;
      top: ${originY}px;
      opacity: 1;
      border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
      transform: translate(-50%, -50%) rotate(${Math.random() * 360}deg);
      z-index: 10001;
      pointer-events: none;
      transition: all ${duration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
    `;
    
    document.body.appendChild(confetti);
    
    // Trigger explosion animation
    setTimeout(() => {
      confetti.style.transform = `
        translate(${deltaX}px, ${deltaY}px) 
        rotate(${Math.random() * 720}deg) 
        scale(0.5)
      `;
      confetti.style.opacity = '0';
    }, 50);
    
    // Remove after animation
    setTimeout(() => confetti.remove(), duration + 100);
  }
}

function initializeSuccessOverlay() {
  const overlay = document.getElementById('successOverlay');
  const gigsManagerBtn = document.getElementById('goToGigsManagerBtn');
  const viewJobBtn = document.getElementById('viewJobPostBtn');
  const gotItBtn = document.getElementById('gotItBtn');
  
  function showNavLoading(text) {
    // Immediately hide success overlay and all np2-overlays so nothing shows behind loading
    const successOverlay = document.getElementById('successOverlay');
    if (successOverlay) {
      successOverlay.classList.remove('show');
      successOverlay.style.display = 'none';
    }
    document.querySelectorAll('.np2-overlay').forEach(el => {
      el.classList.remove('show');
      el.style.display = 'none';
    });

    const lo = document.getElementById('loadingOverlay');
    const lt = document.getElementById('loadingText');
    if (lt) lt.textContent = text || 'Loading...';
    if (lo) lo.classList.add('show');
  }

  if (gigsManagerBtn) {
    gigsManagerBtn.addEventListener('click', function() {
      showNavLoading('Opening Gigs Manager...');
      // Cold-load Listings with the normal tab spinner. Bare jobs.html would
      // paint the 2-minute warm cache first and sit on stale cards with no loader.
      window.location.href = `jobs.html?refresh=${Date.now()}&tab=listings&role=customer`;
    });
  }
  
  if (viewJobBtn) {
    viewJobBtn.addEventListener('click', function() {
      showNavLoading('Opening your post...');
      // Navigate to the specific job detail page
      try {
        // PRIORITY 1: Use lastPostedJobId if available (Firebase mode)
        if (np2State.lastPostedJobId && np2State.lastPostedJobNumber) {
          console.log('📍 Navigating to Firebase job:', np2State.lastPostedJobId);
          window.location.href = `dynamic-job.html?jobId=${np2State.lastPostedJobId}&category=${np2State.selectedCategory}`;
          return;
        }
        
        console.warn('View Post unavailable: no persisted backend job ID');
        window.location.href = `${np2State.selectedCategory}.html`;
      } catch (error) {
        console.error('Error navigating to job post:', error);
        window.location.href = np2State.selectedCategory ? `${np2State.selectedCategory}.html` : 'jobs.html';
      }
    });
  }
  
  if (gotItBtn) {
    gotItBtn.addEventListener('click', function() {
      showNavLoading('Loading listings...');
      // Navigate to the category page
      if (np2State.selectedCategory) {
        window.location.href = `${np2State.selectedCategory}.html`;
      } else {
        resetForm();
      }
    });
  }
}

function resetForm() {
  // Reset state
  np2State.currentStep = 1;
  np2State.selectedCategory = null;
  np2State.selectedRegion = 'CEBU';
  np2State.selectedCity = null;
  np2State.extras1Value = null;
  np2State.extras2Value = null;
  np2State.jobTitle = '';
  np2State.jobDate = '';
  np2State.startHour = null;
  np2State.startPeriod = 'AM';
  np2State.endHour = null;
  np2State.endPeriod = 'PM';
  np2State.photoFile = null;
  np2State.photoDataUrl = null;
  np2State.originalThumbnail = null;
  np2State.originalPhotoFull = null;
  np2State.jobDescription = '';
  np2State.gigUseType = 'Personal';
  np2State.paymentAmount = '';
  
  // Reset UI
  document.getElementById('jobCategoryValue').textContent = 'Select job category...';
  document.getElementById('jobCategoryValue').classList.add('placeholder');
  document.getElementById('cityValue').textContent = 'Select city...';
  document.getElementById('cityValue').classList.add('placeholder');
  document.getElementById('jobTitleInput').value = '';
  document.getElementById('titleCharCount').textContent = '0';
  const extrasInput1El = document.getElementById('extrasField1Input');
  const extrasInput2El = document.getElementById('extrasField2Input');
  const extrasCount1El = document.getElementById('extrasField1CharCount');
  const extrasCount2El = document.getElementById('extrasField2CharCount');
  if (extrasInput1El) extrasInput1El.value = '';
  if (extrasInput2El) extrasInput2El.value = '';
  if (extrasCount1El) extrasCount1El.textContent = '0';
  if (extrasCount2El) extrasCount2El.textContent = '0';
  document.getElementById('jobDateInput').value = '';
  document.getElementById('jobDescriptionTextarea').value = '';
  document.getElementById('paymentAmountInput').value = '';
  
  // Reset photo
  document.getElementById('photoPreview').style.display = 'none';
  document.getElementById('photoUploadArea').style.display = 'block';
  
  // Show first section
  showSection(1);
  window.scrollTo(0, 0);
}

// ========================== EDIT/RELIST MODE HANDLING ==========================

function handleUrlParameters() {
  const urlParams = new URLSearchParams(window.location.search);
  const editJobId = urlParams.get('edit');
  const relistJobId = urlParams.get('relist');
  const category = urlParams.get('category');
  
  console.log('🔍 URL Parameters:', { 
    editJobId, 
    relistJobId, 
    category, 
    fullUrl: window.location.href 
  });
  
  if (editJobId && category) {
    console.log(`📝 EDIT mode detected: jobId=${editJobId}, category=${category}`);
    np2State.mode = 'edit';
    np2State.editJobId = editJobId;
    handleEditMode(editJobId, category);
  } else if (relistJobId && category) {
    console.log(`🔄 RELIST mode detected: jobId=${relistJobId}, category=${category}`);
    np2State.mode = 'relist';
    np2State.relistJobId = relistJobId;
    handleRelistMode(relistJobId, category);
  } else {
    console.log('ℹ️ No edit/relist parameters found - normal new post mode');
  }
}

async function handleEditMode(jobId, category) {
  try {
    console.log('🔍 EDIT MODE - Loading job:', { jobId, category });
    
    // Show loading overlay immediately with custom text
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    if (loadingText) loadingText.textContent = 'LOADING GIG...';
    if (loadingOverlay) loadingOverlay.classList.add('show');
    
    // Hide multi-step UI immediately to prevent flash
    const progressContainer = document.querySelector('.np2-progress-container');
    const sections = document.querySelectorAll('.np2-section');
    const navButtons = document.querySelector('.np2-nav-buttons');
    if (progressContainer) progressContainer.style.display = 'none';
    if (sections) sections.forEach(section => section.style.display = 'none');
    if (navButtons) navButtons.style.display = 'none';
    
    // Update page title
    const headerTitle = document.getElementById('newPostTitle') || document.querySelector('.np2-header-title');
    if (headerTitle) headerTitle.textContent = 'EDIT POST';
    
    // Try Firebase first (if in Firebase mode)
    if (typeof DataService !== 'undefined' && DataService.useFirebase() && typeof getJobById === 'function') {
      console.log('🔥 Loading job from Firebase for editing:', jobId);
      
      try {
        const firebaseJob = await getJobById(jobId);
        console.log('📋 Firebase getJobById result:', firebaseJob);
        
        if (firebaseJob) {
          console.log('✅ Firebase job loaded successfully');
          
          // Normalize Firebase data to match expected format
          // IMPORTANT: Use Firebase category, not URL parameter
          let actualCategory = firebaseJob.category || '';
          
          // If category is missing or invalid, try to infer from jobPageUrl
          if (!actualCategory || actualCategory === 'unknown') {
            if (firebaseJob.jobPageUrl) {
              const match = firebaseJob.jobPageUrl.match(/category=([^&]+)/);
              if (match && match[1] !== 'unknown') {
                actualCategory = match[1];
                console.log(`📍 Inferred category from jobPageUrl: ${actualCategory}`);
              }
            }
            // Use URL parameter only if backend category is still empty
            if (!actualCategory || actualCategory === 'unknown') {
              actualCategory = category;
            }
          }
          const jobData = {
            jobId: firebaseJob.id || jobId,
            category: actualCategory,
            title: firebaseJob.title,
            region: firebaseJob.region,
            city: firebaseJob.city,
            jobDate: firebaseJob.scheduledDate ? 
              (firebaseJob.scheduledDate.toDate ? 
                (() => {
                  const d = firebaseJob.scheduledDate.toDate();
                  const year = d.getFullYear();
                  const month = String(d.getMonth() + 1).padStart(2, '0');
                  const day = String(d.getDate()).padStart(2, '0');
                  return `${year}-${month}-${day}`; // Local timezone YYYY-MM-DD
                })() : 
                firebaseJob.scheduledDate) 
              : null,
            startTime: firebaseJob.startTime,
            endTime: firebaseJob.endTime,
            priceOffer: firebaseJob.priceOffer,
            paymentAmount: firebaseJob.priceOffer,
            gigUseType: firebaseJob.gigUseType,
            extras: firebaseJob.extras || [],
            description: firebaseJob.description,
            thumbnail: firebaseJob.thumbnail,
            photoFull: firebaseJob.photoFull || firebaseJob.thumbnail || ''
          };
          
          console.log('📝 Normalized job data (category from Firebase):', { category: actualCategory });
          
          console.log('📝 Normalized job data:', jobData);
          // Use category from Firebase data, not URL parameter
          populateFormWithJobData(jobData, actualCategory, 'edit');
          
          // Hide loading overlay after form is populated
          if (loadingOverlay) {
            setTimeout(() => loadingOverlay.classList.remove('show'), 300);
          }
          return;
        } else {
          console.warn('⚠️ Firebase returned null for jobId:', jobId);
        }
      } catch (fbError) {
        console.error('❌ Firebase load failed:', fbError);
      }
    }

    console.error(`❌ Active job not found in backend: ${jobId}`);
    if (loadingOverlay) loadingOverlay.classList.remove('show');
    showToast('Job not found in backend. Please refresh and try again.', 'error');
    return;
    
  } catch (error) {
    console.error(`❌ Error loading job for editing:`, error);
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) loadingOverlay.classList.remove('show');
    showToast('Error loading job data. Please try again.', 'error');
  }
}

async function handleRelistMode(jobId, category) {
  try {
    // Show loading overlay and hide multi-step UI immediately (prevents flash of empty form)
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    if (loadingText) loadingText.textContent = 'LOADING GIG...';
    if (loadingOverlay) loadingOverlay.classList.add('show');
    
    const progressContainer = document.querySelector('.np2-progress-container');
    const sections = document.querySelectorAll('.np2-section');
    const navButtons = document.querySelector('.np2-nav-buttons');
    if (progressContainer) progressContainer.style.display = 'none';
    if (sections) sections.forEach(section => section.style.display = 'none');
    if (navButtons) navButtons.style.display = 'none';
    
    // Update page title
    const headerTitle = document.getElementById('newPostTitle') || document.querySelector('.np2-header-title');
    if (headerTitle) headerTitle.textContent = 'RELIST GIG';
    
    // Try Firebase first (if in Firebase mode)
    if (typeof DataService !== 'undefined' && DataService.useFirebase() && typeof getJobById === 'function') {
      console.log('🔥 Loading job from Firebase for relisting:', jobId);
      
      try {
        const firebaseJob = await getJobById(jobId);
        if (firebaseJob) {
          console.log('📋 Firebase job loaded:', firebaseJob);
          
          // Normalize Firebase data to match expected format
          const jobData = {
            jobId: firebaseJob.id || jobId,
            category: firebaseJob.category || category,
            title: firebaseJob.title,
            jobDate: firebaseJob.scheduledDate ? 
              (firebaseJob.scheduledDate.toDate ? 
                (() => {
                  const d = firebaseJob.scheduledDate.toDate();
                  const year = d.getFullYear();
                  const month = String(d.getMonth() + 1).padStart(2, '0');
                  const day = String(d.getDate()).padStart(2, '0');
                  return `${year}-${month}-${day}`; // Local timezone YYYY-MM-DD
                })() : 
                firebaseJob.scheduledDate) 
              : null,
            startTime: firebaseJob.startTime,
            endTime: firebaseJob.endTime,
            priceOffer: firebaseJob.priceOffer,
            gigUseType: firebaseJob.gigUseType || 'Personal',
            paymentAmount: firebaseJob.priceOffer,
            region: firebaseJob.region,
            city: firebaseJob.city,
            extras: firebaseJob.extras || [],
            description: firebaseJob.description,
            thumbnail: firebaseJob.thumbnail,
            photoFull: firebaseJob.photoFull || firebaseJob.thumbnail || ''
          };
          
          np2State.originalThumbnail = firebaseJob.thumbnail || null;
          np2State.originalPhotoFull = firebaseJob.photoFull || firebaseJob.thumbnail || null;
          populateFormWithJobData(jobData, category, 'relist');
          if (loadingOverlay) setTimeout(() => loadingOverlay.classList.remove('show'), 300);
          return;
        }
      } catch (fbError) {
        console.warn('⚠️ Firebase load failed:', fbError);
      }
    }

    console.error(`❌ Completed job not found in backend: ${jobId}`);
    if (loadingOverlay) loadingOverlay.classList.remove('show');
    showToast('Completed job not found in backend.', 'error');
    return;
    
  } catch (error) {
    console.error(`❌ Error loading job for relisting:`, error);
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) loadingOverlay.classList.remove('show');
    showToast('Error loading job data. Please try again.', 'error');
  }
}

// ========== EDIT MODE: SINGLE PAGE FORM ==========
function showEditForm(jobData, category) {
  const isRelist = np2State.mode === 'relist';
  console.log('🎨 Showing edit form with data:', jobData, isRelist ? '(RELIST)' : '(EDIT)');
  
  // Update page title
  const headerTitle = document.querySelector('.uniform-header-title');
  if (headerTitle) headerTitle.textContent = isRelist ? 'RELIST GIG' : 'Edit Gig Post';
  
  // Hide multi-step UI
  document.querySelector('.np2-progress-container').style.display = 'none';
  document.querySelectorAll('.np2-section').forEach(section => section.style.display = 'none');
  document.querySelector('.np2-nav-buttons').style.display = 'none';
  
  // Show edit form
  const editContainer = document.getElementById('editModeContainer');
  if (!editContainer) {
    console.error('❌ Edit container not found');
    return;
  }
  editContainer.style.display = 'block';
  
  // Category mapping
  const categoryCards = {
    'hatod': { label: 'Transporter (Delivery)', icon: '📦' },
    'hakot': { label: 'Movers (Moving/Hauling)', icon: '🚚' },
    'kompra': { label: 'Shopper (Shopping)', icon: '🛒' },
    'luto': { label: 'Cook (Cooking)', icon: '🍳' },
    'hugas': { label: 'Washer (Dishwashing)', icon: '🍽️' },
    'laba': { label: 'Laba (Laundry)', icon: '👕' },
    'limpyo': { label: 'Basic Cleaner (Cleaning)', icon: '🧹' },
    'tindera': { label: 'Tindera (Store Help)', icon: '🏪' },
    'bantay': { label: 'Bantay (Babysitting/Caregiving)', icon: '👶' },
    'pila': { label: 'Line-Up (Queue Standing)', icon: '🧍🏻' },
    'painter': { label: 'Painter', icon: '🎨' },
    'carpenter': { label: 'Carpenter', icon: '🔨' },
    'plumber': { label: 'Plumber', icon: '🔧' },
    'security': { label: 'Security', icon: '🛡️' },
    'driver': { label: 'Driver', icon: '🚗' },
    'tutor': { label: 'Tutor', icon: '📚' },
    'nurse': { label: 'Nurse', icon: '💉' },
    'doctor': { label: 'Doctor', icon: '⚕️' },
    'lawyer': { label: 'Lawyer', icon: '⚖️' },
    'mechanic': { label: 'Mechanic', icon: '👨🏻‍🔧' },
    'electrician': { label: 'Electrician', icon: '⚡' },
    'engineer': { label: 'Engineer', icon: '⚙️' },
    'architect': { label: 'Architect', icon: '🏛️' },
    'landscaper': { label: 'Landscaper', icon: '🌿' },
    'tailor': { label: 'Tailor', icon: '✂️' },
    'accountant': { label: 'Accountant', icon: '💼' },
    'solicitor': { label: 'Solicitor', icon: '📣' },
    'aircon': { label: 'AC Cleaner', icon: '❄️' },
    'tourguide': { label: 'Tour Guide', icon: '🧭' }
  };
  
  // Populate category (read-only)
  const categoryInfo = categoryCards[category] || { label: category, icon: '' };
  document.getElementById('editCategoryDisplay').textContent = `${categoryInfo.icon} ${categoryInfo.label}`;
  
  // Save to state
  np2State.selectedCategory = category;
  np2State.selectedRegion = jobData.region || 'CEBU';
  np2State.selectedCity = jobData.city || 'CEBU CITY';
  
  console.log('💾 Saved to state:', { 
    category: np2State.selectedCategory, 
    region: np2State.selectedRegion, 
    city: np2State.selectedCity 
  });
  
  // Populate location (read-only)
  const locationText = `${jobData.region || 'Unknown Region'} - ${jobData.city || 'Unknown City'}`;
  document.getElementById('editLocationDisplay').textContent = locationText;
  
  // Populate title
  const editTitleInput = document.getElementById('editTitleInput');
  const editTitleCharCount = document.getElementById('editTitleCharCount');
  editTitleInput.value = jobData.title || '';
  blockUnsupportedCharsForInput(editTitleInput, function(sanitizedValue) {
    if (editTitleCharCount) {
      editTitleCharCount.textContent = sanitizedValue.length;
    }
  });
  
  // Initialize character counter
  if (editTitleCharCount) {
    editTitleCharCount.textContent = editTitleInput.value.length;
  }
  
  // Add input listener for character counter (tracked for cleanup)
  const titleInputHandler = function() {
    if (editTitleCharCount) {
      editTitleCharCount.textContent = this.value.length;
    }
  };
  editTitleInput.addEventListener('input', titleInputHandler);
  
  // Store reference for cleanup
  np2State.titleInputHandler = titleInputHandler;
  np2State.editTitleInput = editTitleInput;

  const editTitleTipStrip = document.getElementById('editTitleTipStrip');
  const editTitleFocusHandler = function() {
    if (editTitleTipStrip && editTitleTipStrip.textContent.trim()) {
      editTitleTipStrip.style.display = 'block';
    }
  };
  const editTitleBlurHandler = function() {
    if (editTitleTipStrip) editTitleTipStrip.style.display = 'none';
  };
  const editTitleKeydownHandler = function(e) {
    if (e.key === 'Enter' || e.keyCode === 13) {
      e.preventDefault();
      editTitleInput.blur();
    }
  };
  editTitleInput.addEventListener('focus', editTitleFocusHandler);
  editTitleInput.addEventListener('blur', editTitleBlurHandler);
  editTitleInput.addEventListener('keydown', editTitleKeydownHandler);
  np2State.editTitleFocusHandler = editTitleFocusHandler;
  np2State.editTitleBlurHandler = editTitleBlurHandler;
  np2State.editTitleKeydownHandler = editTitleKeydownHandler;
  
  // Populate date
  document.getElementById('editDateInput').value = jobData.jobDate || '';
  
  // Populate time (custom dropdowns)
  if (jobData.startTime) {
    const [startHour, startPeriod] = jobData.startTime.split(' ');
    const startHourDisplay = document.querySelector('#editStartHourDropdown .np2-edit-dropdown-display');
    const startPeriodDisplay = document.querySelector('#editStartPeriodDropdown .np2-edit-dropdown-display');
    if (startHourDisplay && startHour) {
      startHourDisplay.setAttribute('data-value', startHour);
      startHourDisplay.textContent = startHour;
    }
    if (startPeriodDisplay && startPeriod) {
      startPeriodDisplay.setAttribute('data-value', startPeriod);
      startPeriodDisplay.textContent = startPeriod;
    }
  }
  if (jobData.endTime) {
    const [endHour, endPeriod] = jobData.endTime.split(' ');
    const endHourDisplay = document.querySelector('#editEndHourDropdown .np2-edit-dropdown-display');
    const endPeriodDisplay = document.querySelector('#editEndPeriodDropdown .np2-edit-dropdown-display');
    if (endHourDisplay && endHour) {
      endHourDisplay.setAttribute('data-value', endHour);
      endHourDisplay.textContent = endHour;
    }
    if (endPeriodDisplay && endPeriod) {
      endPeriodDisplay.setAttribute('data-value', endPeriod);
      endPeriodDisplay.textContent = endPeriod;
    }
  }
  
  // Populate extras (if any)
  if (jobData.extras && Array.isArray(jobData.extras) && jobData.extras.length > 0) {
    if (jobData.extras[0]) {
      const extras1Group = document.getElementById('editExtras1Group');
      const extras1Input = document.getElementById('editExtras1Input');
      const extras1Label = document.getElementById('editExtras1Label');
      if (extras1Group && extras1Input) {
        extras1Group.style.display = 'flex';
        extras1Input.value = sanitizeEditExtra(jobData.extras[0]);
        blockEditExtraChars(extras1Input);
        if (extras1Label) extras1Label.textContent = 'Location Details';
      }
    }
    if (jobData.extras[1]) {
      const extras2Group = document.getElementById('editExtras2Group');
      const extras2Input = document.getElementById('editExtras2Input');
      const extras2Label = document.getElementById('editExtras2Label');
      if (extras2Group && extras2Input) {
        extras2Group.style.display = 'flex';
        extras2Input.value = sanitizeEditExtra(jobData.extras[1]);
        blockEditExtraChars(extras2Input);
        if (extras2Label) extras2Label.textContent = 'Additional Info';
      }
    }
  }
  
  // Populate description
  const editDescriptionInput = document.getElementById('editDescriptionInput');
  const editDescriptionDoneBtn = document.getElementById('editDescriptionDoneBtn');
  editDescriptionInput.value = jobData.description || '';
  blockUnsupportedCharsForInput(editDescriptionInput);
  if (editDescriptionDoneBtn && editDescriptionInput) {
    const editDescFocus = function() {
      editDescriptionDoneBtn.style.display = 'inline-flex';
    };
    const editDescBlur = function() {
      editDescriptionDoneBtn.style.display = 'none';
    };
    const editDescDoneMousedown = function(e) {
      e.preventDefault();
    };
    const editDescDoneClick = function() {
      editDescriptionInput.blur();
    };
    editDescriptionInput.addEventListener('focus', editDescFocus);
    editDescriptionInput.addEventListener('blur', editDescBlur);
    editDescriptionDoneBtn.addEventListener('mousedown', editDescDoneMousedown);
    editDescriptionDoneBtn.addEventListener('click', editDescDoneClick);
    np2State.editDescCleanup = function() {
      editDescriptionInput.removeEventListener('focus', editDescFocus);
      editDescriptionInput.removeEventListener('blur', editDescBlur);
      editDescriptionDoneBtn.removeEventListener('mousedown', editDescDoneMousedown);
      editDescriptionDoneBtn.removeEventListener('click', editDescDoneClick);
      editDescriptionDoneBtn.style.display = 'none';
    };
  }
  
  // Populate photo
  const photoImage = document.getElementById('editPhotoImage');
  const photoPlaceholder = document.getElementById('editPhotoPlaceholder');
  
  if (isRelist) {
    // RELIST: Don't pre-load photo - user must select manually
    photoImage.style.display = 'none';
    if (photoPlaceholder) {
      photoPlaceholder.style.display = 'flex';
    }
    np2State.photoDataUrl = null;
    np2State.photoFile = null;
  } else {
    // EDIT: Pre-load existing photo or show optional placeholder
    if (jobData.thumbnail) {
      photoImage.src = jobData.thumbnail;
      photoImage.style.display = 'block';
      if (photoPlaceholder) photoPlaceholder.style.display = 'none';
      // Save original thumbnail to state
      np2State.photoDataUrl = jobData.thumbnail;
      np2State.originalThumbnail = jobData.thumbnail || np2State.originalThumbnail;
      np2State.originalPhotoFull = jobData.photoFull || np2State.originalPhotoFull || jobData.thumbnail || null;
    } else {
      photoImage.style.display = 'none';
      if (photoPlaceholder) photoPlaceholder.style.display = 'flex';
      np2State.photoDataUrl = null;
    }
  }
  
  // Populate payment (custom dropdown)
  const paymentTypeDisplay = document.querySelector('#editPaymentTypeDropdown .np2-edit-dropdown-display');
  const gigUseType = jobData.gigUseType || 'Personal';
  if (paymentTypeDisplay) {
    paymentTypeDisplay.setAttribute('data-value', gigUseType);
    paymentTypeDisplay.textContent = formatPaymentTypeDisplay(gigUseType);
  }
  document.getElementById('editPaymentAmountInput').value = jobData.paymentAmount || jobData.priceOffer || '';
  applyPostWizardLanguage(np2State.selectedLang);
  renderNp2PriceGuide(
    'np2EditPriceGuide',
    category || jobData.category,
    np2State.selectedLang,
    isNp2VirtualPositionSelected(Array.isArray(jobData.extras) ? jobData.extras[1] : '')
  );
  
  // Wire up buttons (relist uses different submit handler)
  initializeEditFormButtons(jobData, category, isRelist);
  
  // Initialize custom dropdowns
  initializeEditDropdowns();
}

// ========== EDIT MODE: MEMORY LEAK PREVENTION ==========
// Store cleanup functions
let editDropdownCleanup = null;
let editButtonCleanup = null;

// Master cleanup function for edit mode
function cleanupEditMode() {
  console.log('🧹 Cleaning up edit mode resources');
  if (editDropdownCleanup) {
    editDropdownCleanup();
    editDropdownCleanup = null;
  }
  if (editButtonCleanup) {
    editButtonCleanup();
    editButtonCleanup = null;
  }
}

function initializeEditDropdowns() {
  console.log('🎨 Initializing edit form custom dropdowns');
  
  // Clean up previous listeners if any
  if (editDropdownCleanup) {
    editDropdownCleanup();
  }
  
  const overlay = document.getElementById('editDropdownOverlay');
  const menu = document.getElementById('editDropdownMenu');
  let activeDropdown = null;
  
  // Array to store all event listeners for cleanup
  const listeners = [];
  
  // Dropdown configurations
  const dropdownConfigs = {
    editStartHourDropdown: {
      options: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
      placeholder: 'Start'
    },
    editStartPeriodDropdown: {
      options: ['AM', 'PM']
    },
    editEndHourDropdown: {
      options: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
      placeholder: 'End'
    },
    editEndPeriodDropdown: {
      options: ['AM', 'PM']
    },
    editPaymentTypeDropdown: {
      options: ['Personal', 'Business']
    }
  };
  
  // Initialize each dropdown
  Object.keys(dropdownConfigs).forEach(dropdownId => {
    const dropdown = document.getElementById(dropdownId);
    if (!dropdown) return;
    
    const display = dropdown.querySelector('.np2-edit-dropdown-display');
    const config = dropdownConfigs[dropdownId];
    
    const clickHandler = (e) => {
      e.stopPropagation();
      openDropdown(dropdown, config);
    };
    
    display.addEventListener('click', clickHandler);
    listeners.push({ element: display, event: 'click', handler: clickHandler });
  });
  
  function openDropdown(dropdown, config) {
    activeDropdown = dropdown;
    const display = dropdown.querySelector('.np2-edit-dropdown-display');
    const currentValue = display.getAttribute('data-value');
    
    // Clear menu
    menu.innerHTML = '';
    
    // Add options
    config.options.forEach(option => {
      const optionEl = document.createElement('div');
      optionEl.className = 'np2-edit-dropdown-option';
      if (option === currentValue) {
        optionEl.classList.add('selected');
      }
      optionEl.textContent = dropdown.id === 'editPaymentTypeDropdown'
        ? formatPaymentTypeDisplay(option)
        : option;
      optionEl.addEventListener('click', () => {
        selectOption(dropdown, option, config);
      });
      menu.appendChild(optionEl);
    });
    
    // Show overlay
    dropdown.classList.add('active');
    overlay.classList.add('show');
  }
  
  function selectOption(dropdown, value, config) {
    const display = dropdown.querySelector('.np2-edit-dropdown-display');
    display.setAttribute('data-value', value);
    display.textContent = dropdown.id === 'editPaymentTypeDropdown'
      ? formatPaymentTypeDisplay(value)
      : value;
    closeDropdown();
  }
  
  function closeDropdown() {
    if (activeDropdown) {
      activeDropdown.classList.remove('active');
      activeDropdown = null;
    }
    overlay.classList.remove('show');
  }
  
  // Close on overlay click
  const overlayClickHandler = (e) => {
    if (e.target === overlay) {
      closeDropdown();
    }
  };
  overlay.addEventListener('click', overlayClickHandler);
  listeners.push({ element: overlay, event: 'click', handler: overlayClickHandler });
  
  // Close on escape key
  const escapeHandler = (e) => {
    if (e.key === 'Escape' && activeDropdown) {
      closeDropdown();
    }
  };
  document.addEventListener('keydown', escapeHandler);
  listeners.push({ element: document, event: 'keydown', handler: escapeHandler });
  
  // Store cleanup function
  editDropdownCleanup = () => {
    console.log('🧹 Cleaning up edit dropdown listeners');
    listeners.forEach(({ element, event, handler }) => {
      element.removeEventListener(event, handler);
    });
    listeners.length = 0; // Clear array
  };
}

function initializeEditFormButtons(jobData, category, isRelist = false) {
  console.log('🔘 Initializing edit form buttons for jobId:', jobData.jobId, isRelist ? '(RELIST)' : '(EDIT)');
  
  // Clean up previous handlers
  if (editButtonCleanup) {
    editButtonCleanup();
  }
  
  // Cancel button
  const cancelBtn = document.getElementById('editCancelBtn');
  console.log('Cancel button found:', !!cancelBtn);
  const cancelHandler = () => {
    if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
      cleanupEditMode();
      window.location.href = isRelist ? 'jobs.html?tab=previous' : 'jobs.html?tab=listings';
    }
  };
  if (cancelBtn) {
    cancelBtn.onclick = cancelHandler;
  }
  
  // Update / Relist button
  const updateBtn = document.getElementById('editUpdateBtn');
  console.log('Update button found:', !!updateBtn);
  if (updateBtn) {
    if (isRelist) {
      updateBtn.textContent = 'RELIST GIG';
      updateBtn.onclick = () => handleRelistFormSubmit(category);
      // Photo is optional on relist — button is enabled immediately
      updateBtn.disabled = false;
      updateBtn.style.opacity = '1';
      updateBtn.style.cursor = 'pointer';
    } else {
      updateBtn.textContent = 'UPDATE';
      updateBtn.onclick = () => handleEditFormSubmit(jobData.jobId, category);
    }
  } else {
    console.error('❌ Update button NOT found in DOM');
  }
  
  // Store cleanup (onclick doesn't need removal but tracking for consistency)
  editButtonCleanup = () => {
    console.log('🧹 Cleaning up edit button handlers');
    if (cancelBtn) cancelBtn.onclick = null;
    if (updateBtn) updateBtn.onclick = null;
  };
  
  // Change photo button
  const changePhotoBtn = document.getElementById('editChangePhotoBtn');
  const photoInput = document.getElementById('editPhotoInput');
  const photoChangeHandler = () => photoInput.click();
  const photoInputHandler = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const photoImage = document.getElementById('editPhotoImage');
        const photoPlaceholder = document.getElementById('editPhotoPlaceholder');
        
        photoImage.src = event.target.result;
        photoImage.style.display = 'block';
        if (photoPlaceholder) photoPlaceholder.style.display = 'none';
        
        np2State.photoFile = file;
        np2State.photoDataUrl = event.target.result;
        
        // Enable RELIST GIG button if in relist mode
        if (isRelist && updateBtn) {
          updateBtn.disabled = false;
          updateBtn.style.opacity = '1';
          updateBtn.style.cursor = 'pointer';
        }
      };
      reader.readAsDataURL(file);
    }
  };
  
  if (changePhotoBtn && photoInput) {
    changePhotoBtn.onclick = photoChangeHandler;
    photoInput.onchange = photoInputHandler;
  }
  
  // Consolidate all button/input cleanup (overwrite, not extend)
  editButtonCleanup = () => {
    console.log('🧹 Cleaning up edit button and photo handlers');
    if (cancelBtn) cancelBtn.onclick = null;
    if (updateBtn) updateBtn.onclick = null;
    if (changePhotoBtn) changePhotoBtn.onclick = null;
    if (photoInput) photoInput.onchange = null;
    // Clean up title input listener
    if (np2State.titleInputHandler && np2State.editTitleInput) {
      np2State.editTitleInput.removeEventListener('input', np2State.titleInputHandler);
      if (np2State.editTitleFocusHandler) {
        np2State.editTitleInput.removeEventListener('focus', np2State.editTitleFocusHandler);
        np2State.editTitleFocusHandler = null;
      }
      if (np2State.editTitleBlurHandler) {
        np2State.editTitleInput.removeEventListener('blur', np2State.editTitleBlurHandler);
        np2State.editTitleBlurHandler = null;
      }
      if (np2State.editTitleKeydownHandler) {
        np2State.editTitleInput.removeEventListener('keydown', np2State.editTitleKeydownHandler);
        np2State.editTitleKeydownHandler = null;
      }
      np2State.titleInputHandler = null;
      np2State.editTitleInput = null;
    }
    if (typeof np2State.editDescCleanup === 'function') {
      np2State.editDescCleanup();
      np2State.editDescCleanup = null;
    }
  };
}

/**
 * Sync edit form values to np2State so postJob() can use them for relist.
 */
function syncEditFormToState(category) {
  np2State.jobTitle = document.getElementById('editTitleInput').value.trim();
  np2State.jobDescription = document.getElementById('editDescriptionInput').value.trim();
  np2State.jobDate = document.getElementById('editDateInput').value;
  np2State.startHour = document.querySelector('#editStartHourDropdown .np2-edit-dropdown-display')?.getAttribute('data-value') || '12';
  np2State.startPeriod = document.querySelector('#editStartPeriodDropdown .np2-edit-dropdown-display')?.getAttribute('data-value') || 'PM';
  np2State.endHour = document.querySelector('#editEndHourDropdown .np2-edit-dropdown-display')?.getAttribute('data-value') || '12';
  np2State.endPeriod = document.querySelector('#editEndPeriodDropdown .np2-edit-dropdown-display')?.getAttribute('data-value') || 'PM';
  np2State.gigUseType = document.querySelector('#editPaymentTypeDropdown .np2-edit-dropdown-display')?.getAttribute('data-value') || 'Personal';
  np2State.paymentAmount = document.getElementById('editPaymentAmountInput').value;
  const extras1 = sanitizeEditExtra(document.getElementById('editExtras1Input')?.value || '').trim();
  const extras2 = sanitizeEditExtra(document.getElementById('editExtras2Input')?.value || '').trim();
  // Extract value part if format is "Label: Value" or "Label Value"
  np2State.extras1Value = extras1 ? (extras1.includes(': ') ? extras1.split(': ').slice(1).join(': ').trim() : extras1) : null;
  np2State.extras2Value = extras2 ? (extras2.includes(': ') ? extras2.split(': ').slice(1).join(': ').trim() : extras2) : null;
  console.log('📋 Synced edit form to np2State:', { title: np2State.jobTitle, date: np2State.jobDate, payment: np2State.paymentAmount });
}

async function handleRelistFormSubmit(category) {
  console.log('📤 handleRelistFormSubmit - creating new job from relist');
  syncEditFormToState(category);
  if (!np2State.jobTitle || !np2State.jobDate || !np2State.jobDescription || !np2State.paymentAmount) {
    showToast('Please fill in all required fields', 'error');
    return;
  }
  const isBothMidnight = String(np2State.startHour) === '12' && np2State.startPeriod === 'AM'
    && String(np2State.endHour) === '12' && np2State.endPeriod === 'AM';
  const relistStartHour24 = convertTo24Hour(parseInt(np2State.startHour), np2State.startPeriod);
  const relistEndHour24 = convertEndTo24Hour(parseInt(np2State.endHour), np2State.endPeriod);
  if (isBothMidnight || relistEndHour24 <= relistStartHour24) {
    showToast('End time must be after start time', 'error');
    return;
  }
  await postJob();
}

async function handleEditFormSubmit(jobId, category) {
  console.log('📤 handleEditFormSubmit called with:', { jobId, category });
  console.log('📤 Submitting edit form for job:', jobId);
  
  // Show loading IMMEDIATELY before any processing
  const loadingOverlay = document.getElementById('loadingOverlay');
  const loadingText = document.getElementById('loadingText');
  if (loadingText) loadingText.textContent = 'PROCESSING...';
  if (loadingOverlay) loadingOverlay.classList.add('show');
  
  // Allow UI to update before heavy processing
  await new Promise(resolve => setTimeout(resolve, 50));
  
  // Collect form data (from custom dropdowns)
  const title = document.getElementById('editTitleInput').value.trim();
  const date = document.getElementById('editDateInput').value;
  const startHour = document.querySelector('#editStartHourDropdown .np2-edit-dropdown-display').getAttribute('data-value');
  const startPeriod = document.querySelector('#editStartPeriodDropdown .np2-edit-dropdown-display').getAttribute('data-value');
  const endHour = document.querySelector('#editEndHourDropdown .np2-edit-dropdown-display').getAttribute('data-value');
  const endPeriod = document.querySelector('#editEndPeriodDropdown .np2-edit-dropdown-display').getAttribute('data-value');
  const description = document.getElementById('editDescriptionInput').value.trim();
  const gigUseType = document.querySelector('#editPaymentTypeDropdown .np2-edit-dropdown-display').getAttribute('data-value');
  const paymentAmount = document.getElementById('editPaymentAmountInput').value;
  
  console.log('📋 Form data collected:', {
    title, date, startHour, startPeriod, endHour, endPeriod,
    description: description.substring(0, 50) + '...',
    gigUseType, paymentAmount
  });
  
  // Validate required fields
  if (!title || !date || !startHour || !endHour || !description || !paymentAmount) {
    console.warn('⚠️ Validation failed - missing required fields');
    if (loadingOverlay) loadingOverlay.classList.remove('show');
    showToast('Please fill in all required fields', 'error');
    return;
  }

  // Validate time range (end time must be after start time; 12 AM end = 24:00, block 12 AM to 12 AM)
  const isBothMidnight = String(startHour) === '12' && startPeriod === 'AM'
    && String(endHour) === '12' && endPeriod === 'AM';
  const editStartHour24 = convertTo24Hour(parseInt(startHour), startPeriod);
  const editEndHour24 = convertEndTo24Hour(parseInt(endHour), endPeriod);
  if (isBothMidnight || editEndHour24 <= editStartHour24) {
    if (loadingOverlay) loadingOverlay.classList.remove('show');
    showToast('End time must be after start time', 'error');
    return;
  }
  
  console.log('✅ Validation passed');
  
  // Get location from state (set during showEditForm)
  const region = np2State.selectedRegion || 'CEBU';
  const city = np2State.selectedCity || 'CEBU CITY';
  
  // Build updated job object
  const updatedJob = {
    title,
    region,
    city,
    category, // Include category
    jobDate: date,
    startTime: `${startHour} ${startPeriod}`,
    endTime: `${endHour} ${endPeriod}`,
    description,
    gigUseType,
    paymentAmount: parseInt(paymentAmount),
    priceOffer: parseInt(paymentAmount),
    lastModified: new Date().toISOString()
  };
  
  // Include photo (original or new) - upload to Firebase Storage if available
  if (np2State.photoDataUrl) {
    const useFirebaseStorage = typeof uploadJobPhoto === 'function' && typeof getFirebaseStorage === 'function' && getFirebaseStorage();
    
    if (useFirebaseStorage && np2State.photoFile) {
      console.log('📤 Uploading updated photo to Firebase Storage...');
      
      try {
        if (typeof getJobById === 'function') {
          const existingJob = await getJobById(jobId);
          if (existingJob) {
            np2State.oldGigPhotoUrls = [existingJob.thumbnail, existingJob.photoFull].filter(Boolean);
            np2State.oldGigPhotoUrl = existingJob.thumbnail || null;
          }
        }
        
        const currentUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
        const uploadResult = await uploadJobPhoto(jobId, np2State.photoFile, currentUser && currentUser.uid);
        
        if (!uploadResult.success) {
          console.error('❌ Storage upload failed:', uploadResult.errors);
          if (loadingOverlay) loadingOverlay.classList.remove('show');
          showToast('Failed to upload photo', 'error');
          return;
        }
        
        const photoFields = typeof jobPhotoWriteFields === 'function'
          ? jobPhotoWriteFields(uploadResult)
          : {
              thumbnail: uploadResult.url,
              photoFull: uploadResult.photoFullUrl || uploadResult.url
            };
        updatedJob.thumbnail = photoFields.thumbnail;
        updatedJob.photoFull = photoFields.photoFull;
        console.log('✅ Updated photo uploaded to Storage:', photoFields);
        
      } catch (error) {
        console.error('❌ Error uploading photo:', error);
        if (loadingOverlay) loadingOverlay.classList.remove('show');
        showToast('Failed to upload photo. Please try again.', 'error');
        return;
      }
    } else {
      updatedJob.thumbnail = np2State.originalThumbnail || np2State.photoDataUrl;
      if (np2State.originalPhotoFull) {
        updatedJob.photoFull = np2State.originalPhotoFull;
      }
    }
  }
  
  // Include extras if they exist
  const extras = [];
  const extras1 = sanitizeEditExtra(document.getElementById('editExtras1Input')?.value || '').trim();
  const extras2 = sanitizeEditExtra(document.getElementById('editExtras2Input')?.value || '').trim();
  if (extras1) extras.push(extras1);
  if (extras2) extras.push(extras2);
  if (extras.length > 0) {
    updatedJob.extras = extras;
  }
  
  console.log('📦 Updated job data:', updatedJob);
  
  // Hide loading and show preview
  if (loadingOverlay) loadingOverlay.classList.remove('show');
  showEditPreview(updatedJob, category, jobId);
}

function showEditPreview(updatedJob, category, jobId) {
  console.log('🎬 showEditPreview called with:', { updatedJob, category, jobId });
  
  // Populate preview overlay with updated data
  const previewCategory = document.getElementById('previewCategory');
  const previewLocation = document.getElementById('previewLocation');
  const previewTitle = document.getElementById('previewTitle');
  
  console.log('Preview elements found:', {
    previewCategory: !!previewCategory,
    previewLocation: !!previewLocation,
    previewTitle: !!previewTitle
  });
  
  if (previewCategory) previewCategory.textContent = category.toUpperCase();
  if (previewLocation) previewLocation.textContent = `${updatedJob.region || 'CEBU'} - ${updatedJob.city || 'CEBU CITY'}`;
  if (previewTitle) previewTitle.textContent = updatedJob.title;
  
  // Format date for preview (parse in local timezone)
  if (updatedJob.jobDate) {
    let dateObj;
    if (updatedJob.jobDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
      // Parse YYYY-MM-DD in local timezone
      const [year, month, day] = updatedJob.jobDate.split('-').map(Number);
      dateObj = new Date(year, month - 1, day);
    } else {
      dateObj = new Date(updatedJob.jobDate);
    }
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    document.getElementById('previewDate').textContent = dateObj.toLocaleDateString('en-US', options);
  }
  
  document.getElementById('previewTime').textContent = `${updatedJob.startTime} - ${updatedJob.endTime}`;
  document.getElementById('previewDescription').textContent = updatedJob.description;
  document.getElementById('previewPaymentAmount').textContent = `₱${updatedJob.paymentAmount}`;
  document.getElementById('previewPaymentType').textContent = formatPaymentTypeDisplay(updatedJob.gigUseType);
  
  // Photo (use uploaded photo or category artwork fallback)
  const previewPhoto = document.getElementById('previewPhoto');
  const previewPhotoContainer = document.getElementById('previewPhotoContainer');
  if (previewPhoto && previewPhotoContainer) {
    if (updatedJob.thumbnail) {
      previewPhoto.src = updatedJob.thumbnail;
      previewPhoto.style.objectFit = 'cover';
      previewPhoto.style.background = '';
    } else {
      previewPhoto.src = getNp2CategoryFallbackImage(category || updatedJob.category);
      previewPhoto.style.objectFit = 'contain';
      previewPhoto.style.background = 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)';
    }
    previewPhotoContainer.style.display = 'block';
  }
  
  // Show preview overlay
  const previewOverlay = document.getElementById('previewOverlay');
  console.log('📺 Preview overlay element:', previewOverlay);
  console.log('📺 Attempting to show preview overlay...');
  
  if (previewOverlay) {
    previewOverlay.classList.add('active');
    console.log('✅ Preview overlay active class added');
    console.log('📺 Preview overlay classes:', previewOverlay.className);
  } else {
    console.error('❌ Preview overlay element NOT FOUND');
  }
  
  // Wire preview confirm ONLY to updateJob (replaces new/relist postJob handler)
  console.log('🔘 Wiring preview Post button for edit update');
  setPreviewPostClickHandler(async () => {
    console.log('🔵 Preview Post button clicked - updating job...');
    // Hide preview, show loading
    document.getElementById('previewOverlay').classList.remove('active');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = document.getElementById('loadingText');
    if (loadingText) loadingText.textContent = 'UPDATING GIG...';
    if (loadingOverlay) loadingOverlay.classList.add('show');
    
    // Update job
    const useFirebase = DataService.useFirebase();
    console.log('🔥 Using Firebase for update:', useFirebase);
    console.log('📦 Job data being sent to updateJob:', updatedJob);
    
    if (useFirebase && typeof updateJob === 'function') {
      const result = await updateJob(jobId, updatedJob);
      console.log('📥 Update result:', result);
      if (loadingOverlay) loadingOverlay.classList.remove('show');
      
      if (result.success) {
        console.log('✅ Job updated successfully in Firebase');
        
        // ═══════════════════════════════════════════════════════════════
        // DELETE OLD PHOTO (LAST - after Firestore update succeeds)
        // ═══════════════════════════════════════════════════════════════
        if (np2State.oldGigPhotoUrls || np2State.oldGigPhotoUrl) {
          const currentUser = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
          const uid = currentUser && currentUser.uid;
          const oldUrls = np2State.oldGigPhotoUrls || [np2State.oldGigPhotoUrl];
          for (const url of oldUrls) {
            if (!url || !String(url).includes('firebasestorage')) continue;
            if (typeof isThisJobsCanonicalPhotoUrl === 'function' && isThisJobsCanonicalPhotoUrl(url, uid, jobId)) {
              continue;
            }
            if (typeof deletePhotoFromStorageUrl === 'function') {
              console.log('🗑️ Deleting leftover gig photo:', url);
              const deleteResult = await deletePhotoFromStorageUrl(url);
              if (!deleteResult.success) {
                console.error('⚠️ Old photo deletion failed (orphaned):', deleteResult.message);
              }
            }
          }
          np2State.oldGigPhotoUrl = null;
          np2State.oldGigPhotoUrls = null;
        }
        
        showSuccessOverlay();
      } else {
        console.error('❌ Job update failed:', result.message);
        showToast('Failed to update job: ' + result.message, 'error');
        // TODO: If we uploaded new photo but Firestore failed, track as orphan
      }
    } else {
      if (loadingOverlay) loadingOverlay.classList.remove('show');
      showToast('Failed to update job: backend unavailable', 'error');
    }
  });
}

function populateFormWithJobData(jobData, category, mode) {
  console.log(`📝 Populating form with job data (mode: ${mode}):`, jobData);
  
  // Set mode and IDs
  np2State.mode = mode;
  if (mode === 'edit') {
    np2State.editJobId = jobData.jobId;
    // Show edit form, hide multi-step
    showEditForm(jobData, category);
    return; // Exit early, edit form handles everything
  } else if (mode === 'relist') {
    np2State.relistJobId = jobData.jobId;
    // Use same single-page edit form for relist (all fields visible, pre-filled)
    showEditForm(jobData, category);
    return; // Exit early, edit form handles everything
  }
  
  // Set category
  np2State.selectedCategory = category;
  
  // Find category details
  const categoryCards = {
    'hatod': { label: 'Transporter', icon: 'motorcycle', color: '#3498db' },
    'hakot': { label: 'Movers', icon: 'truck', color: '#e74c3c' },
    'kompra': { label: 'Shopper', icon: 'shopping_cart', color: '#2ecc71' },
    'luto': { label: 'Cook', icon: 'restaurant', color: '#f39c12' },
    'hugas': { label: 'Washer', icon: 'cleaning_services', color: '#9b59b6' },
    'laba': { label: 'Laba', icon: 'local_laundry_service', color: '#1abc9c' },
    'limpyo': { label: 'Basic Cleaner', icon: 'home', color: '#16a085' },
    'tindera': { label: 'Tindera', icon: 'store', color: '#d35400' },
    'bantay': { label: 'Bantay', icon: 'person', color: '#c0392b' },
    'pila': { label: 'Line-Up', icon: 'person', color: '#0ea5e9' },
    'painter': { label: 'Painter', icon: 'format_paint', color: '#8e44ad' },
    'carpenter': { label: 'Carpenter', icon: 'construction', color: '#d35400' },
    'plumber': { label: 'Plumber', icon: 'plumbing', color: '#3498db' },
    'security': { label: 'Security', icon: 'security', color: '#34495e' },
    'driver': { label: 'Driver', icon: 'directions_car', color: '#7f8c8d' },
    'tutor': { label: 'Tutor', icon: 'school', color: '#2980b9' },
    'nurse': { label: 'Nurse', icon: 'local_hospital', color: '#e74c3c' },
    'doctor': { label: 'Doctor', icon: 'medical_services', color: '#c0392b' },
    'lawyer': { label: 'Lawyer', icon: 'gavel', color: '#34495e' },
    'mechanic': { label: 'Mechanic', icon: 'build', color: '#7f8c8d' },
    'electrician': { label: 'Electrician', icon: 'electrical_services', color: '#f39c12' },
    'engineer': { label: 'Engineer', icon: 'settings', color: '#2980b9' },
    'architect': { label: 'Architect', icon: 'architecture', color: '#f1c40f' },
    'landscaper': { label: 'Landscaper', icon: 'yard', color: '#27ae60' },
    'tailor': { label: 'Tailor', icon: 'content_cut', color: '#9b59b6' },
    'accountant': { label: 'Accountant', icon: 'account_balance', color: '#27ae60' }
  };
  
  if (categoryCards[category]) {
    np2State.categoryLabel = categoryCards[category].label;
    np2State.categoryIcon = categoryCards[category].icon;
    np2State.categoryColor = categoryCards[category].color;
    updateCategoryHeaders();
  }
  
  // Set location data
  if (jobData.region) np2State.selectedRegion = jobData.region;
  if (jobData.city) {
    np2State.selectedCity = jobData.city;
    handleCityChange(jobData.city);
  }
  
  // Set job details
  if (jobData.title) {
    np2State.jobTitle = jobData.title;
    const titleInput = document.getElementById('jobTitleInput');
    if (titleInput) titleInput.value = jobData.title;
  }
  
  if (jobData.description) {
    np2State.jobDescription = jobData.description;
    const descInput = document.getElementById('jobDescriptionTextarea');
    if (descInput) {
      descInput.value = jobData.description;
    }
  }
  
  if (jobData.jobDate || jobData.dateNeeded) {
    np2State.jobDate = jobData.jobDate || jobData.dateNeeded;
    const dateInput = document.getElementById('jobDateInput');
    if (dateInput) dateInput.value = np2State.jobDate;
  }
  
  // Set time data
  if (jobData.startTime) {
    const timeParts = jobData.startTime.split(' ');
    np2State.startHour = timeParts[0];
    np2State.startPeriod = timeParts[1];
  }
  
  if (jobData.endTime) {
    const timeParts = jobData.endTime.split(' ');
    np2State.endHour = timeParts[0];
    np2State.endPeriod = timeParts[1];
  }
  
  // Set payment data
  if (jobData.gigUseType) np2State.gigUseType = jobData.gigUseType;
  if (jobData.paymentAmount || jobData.priceOffer) {
    np2State.paymentAmount = jobData.paymentAmount || jobData.priceOffer;
    const amountInput = document.getElementById('paymentAmountInput');
    if (amountInput) amountInput.value = np2State.paymentAmount;
  }
  
  // Set extras
  if (jobData.extras && Array.isArray(jobData.extras)) {
    jobData.extras.forEach((extra, index) => {
      if (index === 0) {
        const parts = extra.split(' ');
        np2State.extras1Value = parts.slice(1).join(' '); // Remove label, keep value
      } else if (index === 1) {
        const parts = extra.split(' ');
        np2State.extras2Value = parts.slice(1).join(' '); // Remove label, keep value
      }
    });
  }
  
  // Set photo (for both edit and relist modes)
  if ((mode === 'edit' || mode === 'relist') && jobData.thumbnail) {
    np2State.photoDataUrl = jobData.thumbnail;
    const previewImage = document.getElementById('photoPreviewImage');
    const uploadArea = document.getElementById('photoUploadArea');
    const preview = document.getElementById('photoPreview');
    if (previewImage && preview && uploadArea) {
      previewImage.src = jobData.thumbnail;
      uploadArea.style.display = 'none';
      preview.style.display = 'block';
    }
    
    // Recreate processedJobPhoto object (edit mode only - relist will fetch and re-upload)
    if (mode === 'edit' && jobData.originalPhoto) {
      processedJobPhoto = {
        cropped: jobData.thumbnail,
        original: jobData.originalPhoto,
        hasOriginal: true
      };
    }
  }
  
  console.log('✅ Form populated with job data:', np2State);
  showToast(mode === 'edit' ? 'Job loaded for editing' : 'Job loaded for relisting', 'success');
}

// ========================== INITIALIZATION ==========================

// ===== DISCLAIMER LANGUAGE TABS =====
function initializeDisclaimerLangTabs() {
  const tabContainer = document.getElementById('beforeContinueLangTabs');
  const placeholder = document.getElementById('beforeContinuePlaceholder');
  const englishContent = document.getElementById('beforeContinueEnglish');
  const bisayaContent = document.getElementById('beforeContinueBisaya');
  const tagalogContent = document.getElementById('beforeContinueTagalog');
  const nextBtn = document.getElementById('nextBtn');
  
  if (!tabContainer) {
    console.warn('⚠️ Disclaimer language tabs not found');
    return;
  }
  
  const tabs = tabContainer.querySelectorAll('.np2-lang-tab');
  const contentMap = {
    english: englishContent,
    bisaya: bisayaContent,
    tagalog: tagalogContent
  };
  
  // Track if disclaimer has been read (persists during session)
  let disclaimerRead = false;
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const lang = tab.dataset.lang;
      applyPostWizardLanguage(lang);
      
      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      // Hide placeholder
      if (placeholder) {
        placeholder.classList.add('hidden');
      }
      
      // Show selected content, hide others
      Object.entries(contentMap).forEach(([key, content]) => {
        if (content) {
          content.style.display = key === lang ? 'flex' : 'none';
        }
      });
      
      // Enable Continue button (only on step 1)
      disclaimerRead = true;
      if (nextBtn && np2State.currentStep === 1) {
        nextBtn.classList.remove('np2-btn-locked');
      }
      
      console.log(`📖 Disclaimer language selected: ${lang}`);
    });
  });
  
  // Store reference to check later
  window.np2DisclaimerRead = () => disclaimerRead;
  
  console.log('🌐 Disclaimer language tabs initialized');
}

// ===== SUCCESS OVERLAY LANGUAGE TABS =====
function initializeSuccessLangTabs() {
  const tabContainer = document.getElementById('successLangTabs');
  const englishContent = document.getElementById('successEnglish');
  const bisayaContent = document.getElementById('successBisaya');
  const tagalogContent = document.getElementById('successTagalog');
  
  if (!tabContainer) {
    console.warn('⚠️ Success language tabs not found');
    return;
  }
  
  const tabs = tabContainer.querySelectorAll('.np2-lang-tab');
  const contentMap = {
    english: englishContent,
    bisaya: bisayaContent,
    tagalog: tagalogContent
  };
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const lang = tab.dataset.lang;
      
      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      // Show selected content, hide others
      Object.entries(contentMap).forEach(([key, content]) => {
        if (content) {
          content.style.display = key === lang ? 'block' : 'none';
        }
      });
      
      console.log(`📖 Success overlay language selected: ${lang}`);
    });
  });
  
  console.log('🌐 Success language tabs initialized');
}

async function applyNewPostPolicyGates() {
  if (typeof getPublicPlatformPolicy !== 'function') return;
  try {
    const policy = await getPublicPlatformPolicy();
    window._gisugoPostPolicy = policy;
    const params = new URLSearchParams(window.location.search);
    const isEditOnly = !!params.get('edit') && !params.get('relist');
    if (policy.suspendGigs && !isEditOnly) {
      const notice = document.createElement('div');
      notice.id = 'gisugoPostSuspendedNotice';
      notice.style.cssText = 'margin:16px;padding:16px;border-radius:12px;background:#7f1d1d;color:#fee2e2;border:1px solid #ef4444;font-weight:700;';
      notice.textContent = 'New gig posts are paused right now. You can still browse gigs. Please try again later.';
      const host = document.querySelector('main') || document.body;
      host.insertBefore(notice, host.firstChild);
      document.querySelectorAll('button, input, select, textarea').forEach((el) => {
        if (el.id === 'backBtn' || (el.closest && el.closest('header'))) return;
        el.disabled = true;
      });
    }
    if (!isEditOnly && policy.maxActiveGigs > 0 && typeof listedGigCapMessage === 'function') {
      const user = typeof DataService !== 'undefined' && DataService.waitForAuth
        ? await DataService.waitForAuth()
        : (typeof getCurrentUser === 'function' ? getCurrentUser() : null);
      const uid = user && user.uid ? user.uid : '';
      if (!uid) return;
      const capMessage = await listedGigCapMessage(uid, policy);
      if (!capMessage) return;
      np2State.listingCapBlocked = true;
      np2State.listingCapMessage = capMessage;
      showGigCapOverlay(capMessage, { leaveOnClose: true });
    }
  } catch (_) {}
}

function maybeResumeFaceIntroPost() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('fvResume') !== '1' && params.get('fvCancel') !== '1') return;
  params.delete('fvResume');
  params.delete('fvCancel');
  const nextQuery = params.toString();
  window.history.replaceState({}, '', `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash || ''}`);
  if (typeof window.gisugoTakeFaceIntroDraft === 'function') {
    window.gisugoTakeFaceIntroDraft('post');
  }
}

document.addEventListener('DOMContentLoaded', async function() {
  console.log('🚀 ========== NEW POST 2 LOADING ==========');
  const entryParams = new URLSearchParams(window.location.search);
  const returningFromFaceIntro = entryParams.get('fvResume') === '1';
  const isEditOpen = !!(entryParams.get('edit') && entryParams.get('category'));
  if (!isEditOpen && !returningFromFaceIntro && typeof window.gisugoEnsureFaceIntro === 'function') {
    const faceReady = await window.gisugoEnsureFaceIntro('post', { stage: 'entry' });
    if (!faceReady) return;
  }
  applyNewPostPolicyGates();
  console.log('Current URL:', window.location.href);
  console.log('Initial state:', JSON.stringify(np2State, null, 2));
  
  // FIRST: Check for edit/relist parameters
  handleUrlParameters();
  
  // Initialize all components
  console.log('📌 Initializing dropdowns...');
  initializeDropdowns();
  console.log('📌 Initializing job category...');
  initializeJobCategory();
  console.log('📌 Initializing region...');
  initializeRegion();
  console.log('📌 Initializing city...');
  initializeCity();
  
  // Initialize the extras fields (location detail / supplies / subject / position) if a
  // category is already selected -- ensures the default city's fields render on page load.
  if (np2State.selectedCity && np2State.selectedCategory) {
    console.log('📌 Loading initial extras for:', np2State.selectedCity);
    updateExtrasForCategory(np2State.selectedCategory);
  }
  
  console.log('📌 Initializing extras...');
  initializeExtras();
  console.log('📌 Initializing job details...');
  initializeJobDetails();
  console.log('📌 Initializing payment...');
  initializePayment();
  console.log('📌 Initializing navigation...');
  initializeNavigation();
  console.log('📌 Initializing preview overlay...');
  initializePreviewOverlay();
  console.log('📌 Initializing success overlay...');
  initializeSuccessOverlay();
  console.log('📌 Initializing mobile keyboard handling...');
  initializeMobileKeyboardHandling();
  console.log('📌 Initializing disclaimer language tabs...');
  initializeDisclaimerLangTabs();
  console.log('📌 Initializing success language tabs...');
  initializeSuccessLangTabs();
  
  // Show first section
  console.log('📌 Showing section 1...');
  showSection(1);
  
  // Initialize city options for default region (CEBU)
  console.log('📌 Updating city options...');
  updateCityOptions();
  
  console.log('✅ ========== NEW POST 2 FULLY LOADED ==========');
  maybeResumeFaceIntroPost();
  
  // Cleanup on page unload to prevent memory leaks
  window.addEventListener('beforeunload', () => {
    cleanupEditMode();
  });
});

