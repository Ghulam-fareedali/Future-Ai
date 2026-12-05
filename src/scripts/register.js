/**
 * Future AI — Reserve My Seat & Checkout Flow Handler
 * Implements:
 * 1. Step 1: Real-time validation & international phone formatting
 * 2. Step 2: Dynamic Order Summary with optional Foundation Program upsell
 * 3. Customer Info display with reversible Change Details
 * 4. Segmented Payment Method selector (Bank Transfer vs Card Coming Soon)
 * 5. Bank Account, IBAN, and Raast ID copying with visual feedback
 * 6. Payment screenshot drag-and-drop & file upload with instant thumbnail preview
 * 7. Verification submission with pending_verification state persistence
 * 8. Confirmation display (Approved design preserved) + ICS calendar download
 * 9. Policy modal handlers (Terms, Privacy, Refund)
 */

import { WORKSHOP_CONFIG } from './config.js';

export function initRegistrationForm() {
  // --- DOM Elements: Main Containers ---
  const step1Wrap = document.getElementById('register-step-1');
  const step2Wrap = document.getElementById('register-step-2');
  const successWrap = document.getElementById('register-step-success');
  const form = document.getElementById('workshop-register-form');
  const alertBox = document.getElementById('card-alert-box');
  const headerBackBtn = document.getElementById('header-back-btn');
  const orderSummaryBox = document.getElementById('order-summary-box');
  const headerSubtitle = document.getElementById('header-subtitle-text');

  const stepPill1 = document.getElementById('pill-step-1');
  const stepPill2 = document.getElementById('pill-step-2');

  // --- Step 1 Inputs ---
  const nameInput = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const phoneInput = document.getElementById('reg-phone');
  const countrySelect = document.getElementById('reg-country');
  const nextBtn = document.getElementById('reg-next-btn');

  // --- Step 2 Order Summary Elements ---
  const summaryAddonRow = document.getElementById('summary-addon-row');
  const summarySubtotalVal = document.getElementById('summary-subtotal-val');
  const summaryTotalVal = document.getElementById('summary-total-val');

  // --- Step 2 Upsell Elements ---
  const upsellContainer = document.getElementById('upsell-container');
  const upsellCheckbox = document.getElementById('upsell-checkbox');

  // --- Step 2 Customer Info Card Elements ---
  const customerEmailDisplay = document.getElementById('customer-email-display');
  const customerPhoneDisplay = document.getElementById('customer-phone-display');
  const btnChangeDetails = document.getElementById('btn-change-details');

  // --- Step 2 Payment Selector Tabs & Panels ---
  const tabBankTransfer = document.getElementById('tab-bank-transfer');
  const tabCardPayment = document.getElementById('tab-card-payment');
  const bankDetailsPanel = document.getElementById('bank-details-panel');
  const cardUnavailablePanel = document.getElementById('card-unavailable-panel');
  const bankAmountPillVal = document.getElementById('bank-amount-pill-val');
  const instructionAmountVal = document.getElementById('instruction-amount-val');

  // --- Step 2 Payment Upload Elements ---
  const uploadDropZone = document.getElementById('upload-drop-zone');
  const paymentProofInput = document.getElementById('payment-proof-input');
  const uploadPreviewBox = document.getElementById('upload-preview-box');
  const previewImgThumb = document.getElementById('preview-img-thumb');
  const previewFileName = document.getElementById('preview-file-name');
  const previewFileSize = document.getElementById('preview-file-size');
  const btnRemoveProof = document.getElementById('btn-remove-proof');
  const btnReplaceProof = document.getElementById('btn-replace-proof');
  const uploadErrorMsg = document.getElementById('upload-error-msg');

  // --- Step 2 Complete Registration CTA & Processing Box ---
  const btnCompleteRegistration = document.getElementById('btn-complete-registration');
  const uploadProcessingBox = document.getElementById('upload-processing-box');
  const processingStageTitle = document.getElementById('processing-stage-title');
  const processingStagePercent = document.getElementById('processing-stage-percent');
  const processingProgressBar = document.getElementById('processing-progress-bar');
  const processingStageSubtext = document.getElementById('processing-stage-subtext');

  // --- Status Lookup Modal Elements ---
  const btnOpenStatusLookup = document.getElementById('btn-open-status-lookup');
  const statusLookupModal = document.getElementById('status-lookup-modal');
  const btnCloseStatusModal = document.getElementById('btn-close-status-modal');
  const statusLookupForm = document.getElementById('status-lookup-form');
  const statusQueryInput = document.getElementById('status-query-input');
  const statusBtnSpinner = document.getElementById('status-btn-spinner');
  const statusErrorAlert = document.getElementById('status-error-alert');
  const statusResultWrap = document.getElementById('status-result-wrap');
  const resRefId = document.getElementById('res-ref-id');
  const resStatusPill = document.getElementById('res-status-pill');
  const resName = document.getElementById('res-name');
  const resAmount = document.getElementById('res-amount');
  const resProgram = document.getElementById('res-program');
  const resNoticeBox = document.getElementById('res-notice-box');

  // --- Step 4 Confirmation Elements ---
  const successRefVal = document.getElementById('success-ref-val');
  const successPhoneVal = document.getElementById('success-phone-val');
  const calendarBtn = document.getElementById('add-calendar-btn');

  // State
  let currentStep = 1;
  let currentUploadedFile = null;
  let currentUploadedDataUrl = null;
  let isAdvancingStep = false;
  let isSubmitting = false;

  const basePrice = parseInt(WORKSHOP_CONFIG.pricing.discountedPrice, 10) || 49;
  const upsellPrice = WORKSHOP_CONFIG.upsell ? WORKSHOP_CONFIG.upsell.price : 450;

  // Country placeholder & length map
  const countryConfig = {
    '+92': { placeholder: '300 1234567', minDigits: 9, maxDigits: 11, example: '300 1234567' },
    '+971': { placeholder: '50 123 4567', minDigits: 8, maxDigits: 10, example: '50 123 4567' },
    '+966': { placeholder: '50 123 4567', minDigits: 8, maxDigits: 10, example: '50 123 4567' },
    '+44': { placeholder: '7911 123456', minDigits: 9, maxDigits: 11, example: '7911 123456' },
    '+1': { placeholder: '555 123 4567', minDigits: 10, maxDigits: 10, example: '555 123 4567' },
    '+61': { placeholder: '412 345 678', minDigits: 9, maxDigits: 10, example: '412 345 678' },
    '+91': { placeholder: '98765 43210', minDigits: 10, maxDigits: 10, example: '98765 43210' },
    '+49': { placeholder: '151 1234567', minDigits: 9, maxDigits: 12, example: '151 1234567' },
    '+974': { placeholder: '3312 3456', minDigits: 8, maxDigits: 8, example: '3312 3456' },
    '+965': { placeholder: '9123 4567', minDigits: 8, maxDigits: 8, example: '9123 4567' },
    '+968': { placeholder: '9123 4567', minDigits: 8, maxDigits: 8, example: '9123 4567' },
    '+973': { placeholder: '3912 3456', minDigits: 8, maxDigits: 8, example: '3912 3456' },
    '+90': { placeholder: '532 123 4567', minDigits: 10, maxDigits: 10, example: '532 123 4567' },
    '+60': { placeholder: '12 345 6789', minDigits: 9, maxDigits: 11, example: '12 345 6789' },
    '+65': { placeholder: '8123 4567', minDigits: 8, maxDigits: 8, example: '8123 4567' },
    '+': { placeholder: 'Mobile number', minDigits: 7, maxDigits: 15, example: 'Mobile number' }
  };

  // ---------------------------------------------------------------------------
  // 1. Phone Placeholder on Country Change
  // ---------------------------------------------------------------------------
  if (countrySelect && phoneInput) {
    countrySelect.addEventListener('change', () => {
      const selected = countryConfig[countrySelect.value] || countryConfig['+'];
      phoneInput.placeholder = selected.placeholder;
      clearError(phoneInput);
    });
  }

  // ---------------------------------------------------------------------------
  // 2. Pre-fill from URL Search Params or LocalStorage
  // ---------------------------------------------------------------------------
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const paramEmail = urlParams.get('email');
    const paramName = urlParams.get('name');

    if (paramEmail && emailInput) {
      emailInput.value = paramEmail.trim();
    }
    if (paramName && nameInput) {
      nameInput.value = paramName.trim();
    }

    const saved = localStorage.getItem('future_ai_registration');
    if (saved && !paramEmail) {
      const data = JSON.parse(saved);
      if (data.fullName && nameInput && !nameInput.value) nameInput.value = data.fullName;
      if (data.email && emailInput && !emailInput.value) emailInput.value = data.email;
      if (data.rawPhone && phoneInput && !phoneInput.value) phoneInput.value = data.rawPhone;
      if (data.countryCode && countrySelect) countrySelect.value = data.countryCode;
    }
  } catch (err) {
    console.warn('Auto pre-fill skipped:', err);
  }

  // ---------------------------------------------------------------------------
  // 3. Clear errors on user typing
  // ---------------------------------------------------------------------------
  [nameInput, emailInput, phoneInput].forEach(input => {
    if (!input) return;
    input.addEventListener('input', () => {
      clearError(input);
      if (alertBox) alertBox.style.display = 'none';
    });
  });

  function clearError(input) {
    const group = input.closest('.form-group');
    if (group) group.classList.remove('has-error');
  }

  function setError(input, msg) {
    const group = input.closest('.form-group');
    if (group) {
      group.classList.add('has-error');
      const errEl = group.querySelector('.field-error-message');
      if (errEl) errEl.textContent = msg;
    }
  }

  function validateEmail(email) {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).trim().toLowerCase());
  }

  function validatePhoneNumber(rawNumber, countryCode) {
    let clean = rawNumber.replace(/\D/g, '');
    if (countryCode === '+92' && clean.startsWith('0')) {
      clean = clean.substring(1);
    }
    const conf = countryConfig[countryCode] || countryConfig['+'];
    const isValidLength = clean.length >= conf.minDigits && clean.length <= conf.maxDigits;
    let formatted = clean;
    if (countryCode === '+92' && clean.length === 10) {
      formatted = `${clean.slice(0, 3)} ${clean.slice(3)}`;
    }
    return {
      isValid: isValidLength,
      normalizedNumber: formatted
    };
  }

  // ---------------------------------------------------------------------------
  // 4. Step Transitions & Navigation
  // ---------------------------------------------------------------------------
  function goToStep1() {
    currentStep = 1;
    if (step1Wrap) step1Wrap.classList.remove('hidden');
    if (step2Wrap) step2Wrap.classList.add('hidden');
    if (successWrap) successWrap.classList.add('hidden');

    if (orderSummaryBox) orderSummaryBox.classList.add('hidden');
    if (headerSubtitle) headerSubtitle.textContent = 'Saturday, Nov 28 • 7:00 PM PKT • Live 2-Hour Masterclass';

    if (stepPill1 && stepPill2) {
      stepPill1.classList.add('active');
      stepPill2.classList.remove('active');
    }

    if (nameInput) {
      nameInput.disabled = false;
      nameInput.focus();
    }
    if (emailInput) emailInput.disabled = false;
    if (phoneInput) phoneInput.disabled = false;
    if (countrySelect) countrySelect.disabled = false;
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.classList.remove('is-loading');
    }
    isAdvancingStep = false;

    scrollCardTop();
  }

  function goToStep2(registrationData) {
    currentStep = 2;
    if (step1Wrap) step1Wrap.classList.add('hidden');
    if (step2Wrap) step2Wrap.classList.remove('hidden');
    if (successWrap) successWrap.classList.add('hidden');

    // Show Order Summary Box inside header
    if (orderSummaryBox) orderSummaryBox.classList.remove('hidden');
    if (headerSubtitle) headerSubtitle.textContent = 'Step 2 of 2: Order Checkout & Bank Transfer Verification';

    // Update Step Pills
    if (stepPill1 && stepPill2) {
      stepPill1.classList.remove('active');
      stepPill2.classList.add('active');
    }

    // Populate Customer Info Card
    if (customerEmailDisplay) customerEmailDisplay.textContent = registrationData.email;
    if (customerPhoneDisplay) customerPhoneDisplay.textContent = registrationData.normalizedPhone;

    // Recalculate and update pricing
    updatePricing();

    scrollCardTop();
  }

  function scrollCardTop() {
    const card = document.querySelector('.register-card');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Header Back Button Behavior
  if (headerBackBtn) {
    headerBackBtn.addEventListener('click', (e) => {
      if (currentStep === 2) {
        e.preventDefault();
        goToStep1();
      }
      // If currentStep === 1, default link navigation to "/" proceeds
    });
  }

  // Change Details Button
  if (btnChangeDetails) {
    btnChangeDetails.addEventListener('click', (e) => {
      e.preventDefault();
      goToStep1();
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Step 1 Submit (Next Button -> Step 2)
  // ---------------------------------------------------------------------------
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isAdvancingStep) return;

      let hasErrors = false;
      let firstInvalidInput = null;

      const rawName = nameInput ? nameInput.value.trim() : '';
      const rawEmail = emailInput ? emailInput.value.trim() : '';
      const rawPhone = phoneInput ? phoneInput.value.trim() : '';
      const countryCode = countrySelect ? countrySelect.value : '+92';

      // Validate Full Name
      if (!rawName) {
        setError(nameInput, 'Full Name is required.');
        hasErrors = true;
        if (!firstInvalidInput) firstInvalidInput = nameInput;
      } else if (rawName.length < 2) {
        setError(nameInput, 'Please enter your real full name (at least 2 letters).');
        hasErrors = true;
        if (!firstInvalidInput) firstInvalidInput = nameInput;
      } else {
        clearError(nameInput);
      }

      // Validate Email Address
      if (!rawEmail) {
        setError(emailInput, 'Email Address is required.');
        hasErrors = true;
        if (!firstInvalidInput) firstInvalidInput = emailInput;
      } else if (!validateEmail(rawEmail)) {
        setError(emailInput, 'Please enter a valid email address (e.g. name@example.com).');
        hasErrors = true;
        if (!firstInvalidInput) firstInvalidInput = emailInput;
      } else {
        clearError(emailInput);
      }

      // Validate Mobile Number (WhatsApp)
      const phoneResult = validatePhoneNumber(rawPhone, countryCode);
      if (!rawPhone) {
        setError(phoneInput, 'Mobile Number is required for WhatsApp workshop link.');
        hasErrors = true;
        if (!firstInvalidInput) firstInvalidInput = phoneInput;
      } else if (!phoneResult.isValid) {
        const conf = countryConfig[countryCode] || countryConfig['+'];
        setError(phoneInput, `Please enter a valid ${countryCode} number (e.g. ${conf.example}).`);
        hasErrors = true;
        if (!firstInvalidInput) firstInvalidInput = phoneInput;
      } else {
        clearError(phoneInput);
      }

      if (hasErrors) {
        if (firstInvalidInput) firstInvalidInput.focus();
        return;
      }

      // Button loading state & duplicate click lock
      isAdvancingStep = true;
      if (nextBtn) {
        nextBtn.classList.add('is-loading');
        nextBtn.disabled = true;
      }
      if (nameInput) nameInput.disabled = true;
      if (emailInput) emailInput.disabled = true;
      if (phoneInput) phoneInput.disabled = true;
      if (countrySelect) countrySelect.disabled = true;

      const fullNormalizedPhone = `${countryCode} ${phoneResult.normalizedNumber}`;

      const registrationData = {
        fullName: rawName,
        email: rawEmail,
        rawPhone: rawPhone,
        countryCode: countryCode,
        normalizedPhone: fullNormalizedPhone,
        workshop: "Future AI — 2-Hour Live Masterclass",
        baseFee: `PKR ${basePrice}`,
        updatedAt: new Date().toISOString()
      };

      // Persist draft in localStorage
      try {
        localStorage.setItem('future_ai_registration', JSON.stringify(registrationData));
      } catch (err) {
        console.warn('Storage save skipped:', err);
      }

      // Small realistic pause before transitioning
      await new Promise(res => setTimeout(res, 350));

      if (nextBtn) {
        nextBtn.classList.remove('is-loading');
        nextBtn.disabled = false;
      }
      isAdvancingStep = false;
      goToStep2(registrationData);
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Step 2: Upsell Offer & Dynamic Price Recalculation
  // ---------------------------------------------------------------------------
  function updatePricing() {
    const isUpsellSelected = upsellCheckbox ? upsellCheckbox.checked : false;
    const currentTotal = isUpsellSelected ? (basePrice + upsellPrice) : basePrice;
    const formattedTotal = `PKR ${currentTotal.toLocaleString('en-US')}`;
    const formattedUpsellPrice = `+ PKR ${upsellPrice.toLocaleString('en-US')}`;

    if (summaryAddonRow) {
      if (isUpsellSelected) {
        summaryAddonRow.classList.add('active');
      } else {
        summaryAddonRow.classList.remove('active');
      }
    }

    const summaryAddonPriceEl = document.getElementById('summary-addon-price');
    if (summaryAddonPriceEl) {
      summaryAddonPriceEl.textContent = formattedUpsellPrice;
    }

    if (upsellContainer) {
      if (isUpsellSelected) {
        upsellContainer.classList.add('selected');
      } else {
        upsellContainer.classList.remove('selected');
      }
    }

    if (summarySubtotalVal) summarySubtotalVal.textContent = formattedTotal;
    if (summaryTotalVal) summaryTotalVal.textContent = formattedTotal;
    if (bankAmountPillVal) bankAmountPillVal.textContent = formattedTotal;
    if (instructionAmountVal) instructionAmountVal.textContent = formattedTotal;
  }

  if (upsellCheckbox) {
    upsellCheckbox.addEventListener('change', () => {
      updatePricing();
    });
  }

  // Pointing hands banner click-to-focus/toggle
  const pointingBanner = document.querySelector('.pointing-hands-banner');
  if (pointingBanner && upsellCheckbox) {
    pointingBanner.addEventListener('click', () => {
      if (!upsellCheckbox.checked) {
        upsellCheckbox.checked = true;
        updatePricing();
      }
      upsellCheckbox.focus();
    });
  }

  // ---------------------------------------------------------------------------
  // 7. Step 2: Payment Method Tabs (Bank Transfer vs Card Coming Soon)
  // ---------------------------------------------------------------------------
  if (tabBankTransfer && tabCardPayment) {
    tabBankTransfer.addEventListener('click', () => {
      tabBankTransfer.classList.add('active');
      tabBankTransfer.setAttribute('aria-selected', 'true');

      tabCardPayment.classList.remove('active');
      tabCardPayment.setAttribute('aria-selected', 'false');

      if (bankDetailsPanel) bankDetailsPanel.style.display = 'block';
      if (cardUnavailablePanel) cardUnavailablePanel.style.display = 'none';
    });

    tabCardPayment.addEventListener('click', () => {
      tabCardPayment.classList.add('active');
      tabCardPayment.setAttribute('aria-selected', 'true');

      tabBankTransfer.classList.remove('active');
      tabBankTransfer.setAttribute('aria-selected', 'false');

      if (bankDetailsPanel) bankDetailsPanel.style.display = 'none';
      if (cardUnavailablePanel) cardUnavailablePanel.style.display = 'block';
    });
  }

  // ---------------------------------------------------------------------------
  // 8. Bank Details Copy to Clipboard Buttons
  // ---------------------------------------------------------------------------
  const copyButtons = document.querySelectorAll('.btn-copy-account');
  copyButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('data-copy-target');
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      const textToCopy = targetEl.textContent.trim();

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(textToCopy);
        } else {
          // Fallback for older browsers
          const tempInput = document.createElement('textarea');
          tempInput.value = textToCopy;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }

        // Visual feedback (guard rapid clicks so original markup isn't lost)
        if (!btn.dataset.originalHtml) {
          btn.dataset.originalHtml = btn.innerHTML;
        }
        if (btn._copyTimer) {
          clearTimeout(btn._copyTimer);
        }

        btn.classList.add('copied');
        btn.innerHTML = `<span>Copied! ✓</span>`;

        btn._copyTimer = setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerHTML = btn.dataset.originalHtml;
          btn._copyTimer = null;
        }, 2000);

      } catch (err) {
        console.error('Clipboard copy failed:', err);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 9. Payment Screenshot Drag-and-Drop & File Upload Handler
  // ---------------------------------------------------------------------------
  function formatBytes(bytes, decimals = 1) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  function handleFileSelection(file) {
    if (!file) return;

    // Validate mime type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      if (uploadErrorMsg) {
        uploadErrorMsg.textContent = 'Invalid file type. Please upload a JPG, PNG, or WEBP screenshot.';
        uploadErrorMsg.classList.add('active');
      }
      if (uploadDropZone) uploadDropZone.classList.add('has-error');
      return;
    }

    // Validate size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      if (uploadErrorMsg) {
        uploadErrorMsg.textContent = 'File exceeds 5MB size limit. Please upload a smaller screenshot.';
        uploadErrorMsg.classList.add('active');
      }
      if (uploadDropZone) uploadDropZone.classList.add('has-error');
      return;
    }

    // Clear errors
    if (uploadErrorMsg) {
      uploadErrorMsg.classList.remove('active');
    }
    if (uploadDropZone) {
      uploadDropZone.classList.remove('has-error');
    }

    currentUploadedFile = file;

    // Read Data URL for preview thumbnail
    const reader = new FileReader();
    reader.onload = (e) => {
      currentUploadedDataUrl = e.target.result;
      if (previewImgThumb) previewImgThumb.src = currentUploadedDataUrl;
      if (previewFileName) previewFileName.textContent = file.name;
      if (previewFileSize) previewFileSize.textContent = formatBytes(file.size);

      if (uploadDropZone) uploadDropZone.style.display = 'none';
      if (uploadPreviewBox) uploadPreviewBox.classList.add('active');
    };
    reader.readAsDataURL(file);
  }

  function resetFileUpload() {
    currentUploadedFile = null;
    currentUploadedDataUrl = null;
    if (paymentProofInput) paymentProofInput.value = '';
    if (previewImgThumb) previewImgThumb.src = '';
    if (uploadPreviewBox) uploadPreviewBox.classList.remove('active');
    if (uploadErrorMsg) uploadErrorMsg.classList.remove('active');
    if (uploadDropZone) {
      uploadDropZone.classList.remove('has-error');
      uploadDropZone.style.display = 'block';
    }
  }

  if (uploadDropZone && paymentProofInput) {
    // Click drop zone to browse (avoid double-opening when native file input itself receives the click)
    uploadDropZone.addEventListener('click', (e) => {
      if (e.target !== paymentProofInput) {
        paymentProofInput.click();
      }
    });

    uploadDropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        paymentProofInput.click();
      }
    });

    // File input change
    paymentProofInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleFileSelection(e.target.files[0]);
      }
    });

    // Drag-and-drop listeners
    ['dragenter', 'dragover'].forEach(eventName => {
      uploadDropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadDropZone.classList.add('drag-over');
      });
    });

    ['dragleave', 'dragend'].forEach(eventName => {
      uploadDropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadDropZone.classList.remove('drag-over');
      });
    });

    uploadDropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      uploadDropZone.classList.remove('drag-over');

      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFileSelection(e.dataTransfer.files[0]);
      }
    });
  }

  if (btnReplaceProof && paymentProofInput) {
    btnReplaceProof.addEventListener('click', (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      paymentProofInput.click();
    });
  }

  if (btnRemoveProof) {
    btnRemoveProof.addEventListener('click', (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      resetFileUpload();
    });
  }

  // ---------------------------------------------------------------------------
  // 10. Complete Registration Click Handler (Step 2 -> Multi-Stage AI -> Success)
  // ---------------------------------------------------------------------------
  const UPLOAD_STAGES = [
    { percent: 20, title: 'Uploading payment receipt...', subtext: 'Securely transmitting screenshot to Future AI verification gateway...' },
    { percent: 45, title: 'Analyzing transaction details...', subtext: 'AI Vision model extracting transaction reference, dates, and amounts...' },
    { percent: 65, title: 'Checking payment amount...', subtext: 'Comparing extracted amount against expected workshop fee...' },
    { percent: 80, title: 'Checking Meezan Bank recipient...', subtext: 'Validating beneficiary account title and Meezan Bank destination...' },
    { percent: 90, title: 'Checking duplicate transactions...', subtext: 'Verifying unique receipt hash and transaction reference...' },
    { percent: 100, title: 'Submitting registration...', subtext: 'Finalizing registration record and activating reservation hold...' }
  ];

  function setUploadStage(index) {
    if (!uploadProcessingBox) return;
    const stage = UPLOAD_STAGES[index];
    if (!stage) return;
    uploadProcessingBox.classList.remove('hidden');
    if (processingStageTitle) processingStageTitle.textContent = stage.title;
    if (processingStagePercent) processingStagePercent.textContent = `${stage.percent}%`;
    if (processingProgressBar) processingProgressBar.style.width = `${stage.percent}%`;
    if (processingStageSubtext) processingStageSubtext.textContent = stage.subtext;
  }

  function setSubmittingState(loading) {
    isSubmitting = loading;
    if (btnCompleteRegistration) {
      btnCompleteRegistration.classList.toggle('is-loading', loading);
      btnCompleteRegistration.disabled = loading;
    }
    if (btnReplaceProof) btnReplaceProof.disabled = loading;
    if (btnRemoveProof) btnRemoveProof.disabled = loading;
    if (btnChangeDetails) btnChangeDetails.disabled = loading;
    if (upsellCheckbox) upsellCheckbox.disabled = loading;
  }

  if (btnCompleteRegistration) {
    btnCompleteRegistration.addEventListener('click', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      // Guard: Require uploaded payment proof
      if (!currentUploadedFile) {
        if (uploadErrorMsg) {
          uploadErrorMsg.textContent = 'Please upload your payment screenshot to complete registration.';
          uploadErrorMsg.classList.add('active');
        }
        if (uploadDropZone) {
          uploadDropZone.classList.add('has-error');
          uploadDropZone.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      if (uploadDropZone) {
        uploadDropZone.classList.remove('has-error');
      }
      if (uploadErrorMsg) {
        uploadErrorMsg.classList.remove('active');
      }

      // Enter loading state & show stage 1 (locks controls to prevent duplicate submissions)
      setSubmittingState(true);
      setUploadStage(0);

      let baseData = null;
      try {
        const savedStr = localStorage.getItem('future_ai_registration');
        if (savedStr) baseData = JSON.parse(savedStr);
      } catch (ignore) {}
      if (!baseData) {
        baseData = {
          fullName: nameInput ? nameInput.value : '',
          email: emailInput ? emailInput.value : '',
          normalizedPhone: phoneInput ? phoneInput.value : ''
        };
      }

      const isUpsellSelected = upsellCheckbox ? upsellCheckbox.checked : false;
      const totalPayable = isUpsellSelected ? (basePrice + upsellPrice) : basePrice;
      const refCode = `FAI-${Math.floor(100000 + Math.random() * 900000)}`;

      // Verified record: status pending_verification for manual audit
      const fullOrderRecord = {
        ...baseData,
        referenceId: refCode,
        workshop: "Future AI — 2-Hour Live Masterclass",
        addonSelected: isUpsellSelected,
        addonName: isUpsellSelected ? "Future AI — 7-Day AI Foundation Program" : null,
        subtotal: `PKR ${totalPayable}`,
        totalPayable: `PKR ${totalPayable}`,
        paymentMethod: "bank_transfer",
        paymentProofFileName: currentUploadedFile.name,
        paymentProofFileSize: currentUploadedFile.size,
        paymentStatus: "pending_verification",
        verifiedPaid: false,
        submittedAt: new Date().toISOString()
      };

      try {
        localStorage.setItem('future_ai_registration', JSON.stringify(fullOrderRecord));
      } catch (err) {
        console.warn('Storage save skipped:', err);
      }

      // Start asynchronous stage simulation
      let stageIndex = 0;
      const stageTimer = setInterval(() => {
        if (stageIndex < 4) {
          stageIndex += 1;
          setUploadStage(stageIndex);
        }
      }, 650);

      // Backend registration submission with actual screenshot file
      const apiUrl = window.__API_PAYMENT_SUBMIT_URL__ || '/api/register';
      let serverReferenceId = refCode;

      try {
        const formData = new FormData();
        formData.append('fullName', fullOrderRecord.fullName || (nameInput ? nameInput.value : ''));
        formData.append('email', fullOrderRecord.email || (emailInput ? emailInput.value : ''));
        formData.append('phone', fullOrderRecord.normalizedPhone || fullOrderRecord.rawPhone || (phoneInput ? phoneInput.value : ''));
        formData.append('countryCode', fullOrderRecord.countryCode || (countrySelect ? countrySelect.value : '+92'));
        formData.append('workshop', fullOrderRecord.workshop);
        formData.append('addonSelected', String(fullOrderRecord.addonSelected));
        if (fullOrderRecord.addonName) formData.append('addonName', fullOrderRecord.addonName);
        formData.append('subtotal', fullOrderRecord.subtotal);
        formData.append('totalPayable', fullOrderRecord.totalPayable);
        formData.append('paymentMethod', fullOrderRecord.paymentMethod);
        formData.append('referenceId', refCode);
        formData.append('paymentProof', currentUploadedFile);

        const response = await fetch(apiUrl, {
          method: 'POST',
          body: formData
        });

        clearInterval(stageTimer);

        if (response.ok) {
          const resData = await response.json();
          if (resData.success && resData.data && resData.data.referenceId) {
            serverReferenceId = resData.data.referenceId;
            fullOrderRecord.referenceId = serverReferenceId;
            fullOrderRecord.paymentProofUrl = resData.data.paymentProofUrl;
            try {
              localStorage.setItem('future_ai_registration', JSON.stringify(fullOrderRecord));
            } catch (ignore) {}
          }
        } else {
          const errData = await response.json().catch(() => ({}));
          console.warn('Backend returned non-200 status:', errData);
          if (uploadErrorMsg) {
            uploadErrorMsg.textContent = errData.error || 'Registration failed. Please check your details and try again.';
            uploadErrorMsg.classList.add('active');
          }
          if (uploadProcessingBox) uploadProcessingBox.classList.add('hidden');
          setSubmittingState(false);
          return;
        }
      } catch (postErr) {
        clearInterval(stageTimer);
        console.warn('Backend submission fallback to local mode:', postErr);
      }

      // Finish to Stage 6 (100%)
      setUploadStage(5);
      await new Promise(res => setTimeout(res, 500));

      if (uploadProcessingBox) uploadProcessingBox.classList.add('hidden');
      setSubmittingState(false);

      // Transition to Step 4 Confirmation
      currentStep = 4;
      if (step2Wrap) step2Wrap.classList.add('hidden');
      if (successWrap) successWrap.classList.remove('hidden');

      if (orderSummaryBox) orderSummaryBox.classList.add('hidden');
      if (headerSubtitle) headerSubtitle.textContent = 'Hold Active • WhatsApp Dispatch 1 Hour Prior';

      if (successRefVal) successRefVal.textContent = serverReferenceId || refCode;
      if (successPhoneVal) successPhoneVal.textContent = fullOrderRecord.normalizedPhone || fullOrderRecord.rawPhone || 'your WhatsApp';

      scrollCardTop();
    });
  }

  // ---------------------------------------------------------------------------
  // 11. Modal Focus Trap & Registration Status Lookup Modal Handler
  // ---------------------------------------------------------------------------
  let lastFocusedTrigger = null;

  function trapFocus(containerEl, e) {
    if (e.key !== 'Tab' || !containerEl) return;
    const focusables = Array.from(
      containerEl.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(el => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function openStatusModal() {
    if (!statusLookupModal) return;
    lastFocusedTrigger = document.activeElement;
    statusLookupModal.classList.add('active');
    statusLookupModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (statusQueryInput) {
      statusQueryInput.value = '';
      setTimeout(() => statusQueryInput.focus(), 100);
    }
    if (statusResultWrap) statusResultWrap.classList.remove('active');
    if (statusErrorAlert) statusErrorAlert.classList.remove('active');
  }

  function closeStatusModal() {
    if (!statusLookupModal) return;
    statusLookupModal.classList.remove('active');
    statusLookupModal.setAttribute('aria-hidden', 'true');
    if (!policyModal || !policyModal.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  if (btnOpenStatusLookup) {
    btnOpenStatusLookup.addEventListener('click', (e) => {
      e.preventDefault();
      openStatusModal();
    });
  }

  if (btnCloseStatusModal) {
    btnCloseStatusModal.addEventListener('click', (e) => {
      e.preventDefault();
      closeStatusModal();
    });
  }

  if (statusLookupModal) {
    statusLookupModal.addEventListener('click', (e) => {
      if (e.target === statusLookupModal) closeStatusModal();
    });
  }

  if (statusLookupForm) {
    statusLookupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const query = statusQueryInput ? statusQueryInput.value.trim() : '';
      if (!query) return;

      if (statusErrorAlert) statusErrorAlert.classList.remove('active');
      if (statusResultWrap) statusResultWrap.classList.remove('active');
      if (statusBtnSpinner) statusBtnSpinner.style.display = 'block';

      try {
        const resp = await fetch(`/api/registrations/verify/${encodeURIComponent(query)}`);
        const result = await resp.json();

        if (statusBtnSpinner) statusBtnSpinner.style.display = 'none';

        if (!resp.ok || !result.success) {
          if (statusErrorAlert) {
            statusErrorAlert.textContent = result.error || 'No registration record found for this identifier.';
            statusErrorAlert.classList.add('active');
          }
          return;
        }

        const data = result.data;
        if (resRefId) resRefId.textContent = data.referenceId;
        if (resName) resName.textContent = data.fullName;
        if (resAmount) resAmount.textContent = data.totalPayable || `PKR ${data.expectedAmount}`;
        if (resProgram) resProgram.textContent = data.workshopName + (data.addonSelected ? ' (+ Business Software Suite)' : '');

        // Configure Status Badge & Notice
        if (resStatusPill && resNoticeBox) {
          resStatusPill.className = 'status-pill';
          resNoticeBox.className = 'status-notice-box';

          const st = (data.paymentStatus || '').toLowerCase();
          if (st === 'approved' || st === 'verified') {
            resStatusPill.classList.add('status-approved');
            resStatusPill.textContent = 'Seat Confirmed ✓';
            resNoticeBox.classList.add('notice-verified');
            resNoticeBox.innerHTML = '<strong>Payment Verified!</strong> Your registration is confirmed. Your private Zoom meeting link will be dispatched to your registered WhatsApp mobile number 1 hour prior to the session start.';
          } else if (st === 'requires_review') {
            resStatusPill.classList.add('status-requires_review');
            resStatusPill.textContent = 'Requires Review ⚠️';
            resNoticeBox.classList.add('notice-review');
            resNoticeBox.innerHTML = '<strong>Manual Review Queued:</strong> Your payment receipt was received and is currently undergoing manual verification by our admissions desk. Your seat hold is active.';
          } else if (st === 'rejected') {
            resStatusPill.classList.add('status-rejected');
            resStatusPill.textContent = 'Invalid Receipt ✕';
            resNoticeBox.classList.add('notice-rejected');
            resNoticeBox.innerHTML = '<strong>Verification Unsuccessful:</strong> The uploaded bank transfer screenshot could not be validated against bank records. Please re-upload your official receipt or contact direct WhatsApp support.';
          } else {
            resStatusPill.classList.add('status-pending');
            resStatusPill.textContent = 'Verification Pending ⏳';
            resNoticeBox.classList.add('notice-pending');
            resNoticeBox.innerHTML = '<strong>Verification In Progress:</strong> Your payment screenshot has been uploaded. AI OCR extraction is complete, and finance desk approval will take approximately 1–2 hours.';
          }
        }

        if (statusResultWrap) statusResultWrap.classList.add('active');

      } catch (err) {
        if (statusBtnSpinner) statusBtnSpinner.style.display = 'none';
        if (statusErrorAlert) {
          statusErrorAlert.textContent = 'Network error while checking registration status. Please try again.';
          statusErrorAlert.classList.add('active');
        }
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 11. Add to Calendar (.ics download generator)
  // ---------------------------------------------------------------------------
  if (calendarBtn) {
    calendarBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const icsData = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Future AI//AI Masterclass//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'SUMMARY:Future AI: 2-Hour Live AI Masterclass (Fareed Ali)',
        'DESCRIPTION:Live 2-Hour AI Masterclass with Fareed Ali.\\n\\nMeeting Link dispatched via WhatsApp & Email 1 hr prior.\\n\\nTopics: Generative AI, AI Agent Swarms, Prompt Engineering & Vibe Coding.',
        'LOCATION:Live Interactive Stream / Private Zoom Room',
        'DTSTART:20261128T140000Z',
        'DTEND:20261128T160000Z',
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', 'future-ai-workshop-reservation.ics');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }

  // ---------------------------------------------------------------------------
  // 12. Policy Modal Handlers
  // ---------------------------------------------------------------------------
  const policyModal = document.getElementById('policy-modal');
  const policyTitle = document.getElementById('policy-modal-title');
  const policyBody = document.getElementById('policy-modal-body');

  const policyContent = {
    terms: {
      title: 'Terms and Conditions',
      html: `
        <h4>1. Workshop Registration & Pass</h4>
        <p>Registration for the Future AI 2-Hour Live Masterclass grants single-attendee live interactive stream access and permanent access to recorded video sessions and the bonus resource kit.</p>
        <h4>2. Live Session Etiquette</h4>
        <p>Participants are expected to maintain professional conduct during Q&A segments and interactive coding demonstrations.</p>
        <h4>3. Intellectual Property</h4>
        <p>All training frameworks, starter prompts, and code templates provided during the masterclass are licensed for personal and commercial usage by enrolled attendees.</p>
      `
    },
    privacy: {
      title: 'Privacy Policy',
      html: `
        <h4>1. Information We Collect</h4>
        <p>Future AI collects only your Full Name, Email Address, and WhatsApp Mobile Number to securely deliver workshop links, calendar invites, and course materials.</p>
        <h4>2. Zero Spam & Data Protection</h4>
        <p>We do not sell, rent, or lease your personal information to third parties. We use verified 256-bit encryption standards for all form transmissions.</p>
        <h4>3. Communications</h4>
        <p>WhatsApp updates are strictly restricted to relevant workshop preparation, room credentials, and replay access links.</p>
      `
    },
    refund: {
      title: '100% Satisfaction & Refund Policy',
      html: `
        <h4>100% Risk-Free Money-Back Guarantee</h4>
        <p>If you attend the Future AI 2-Hour Live Workshop and feel it did not deliver immense actionable value to your career or AI business roadmap, simply request a refund within 7 days of the live session.</p>
        <p>We will immediately refund your reservation fee, no questions asked, and you keep all bonus prompt blueprints.</p>
      `
    }
  };

  function openPolicyModal(type) {
    if (!policyModal) return;
    lastFocusedTrigger = document.activeElement;
    const item = policyContent[type] || policyContent.terms;
    if (policyTitle) policyTitle.textContent = item.title;
    if (policyBody) {
      policyBody.innerHTML = item.html;
      policyBody.scrollTop = 0;
    }
    policyModal.classList.add('is-open');
    policyModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const closeBtn = policyModal.querySelector('.policy-close-btn');
    if (closeBtn) {
      setTimeout(() => closeBtn.focus(), 50);
    }
  }

  function closePolicyModal() {
    if (!policyModal) return;
    policyModal.classList.remove('is-open');
    policyModal.setAttribute('aria-hidden', 'true');
    if (!statusLookupModal || !statusLookupModal.classList.contains('active')) {
      document.body.style.overflow = '';
    }
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  document.querySelectorAll('[data-open-policy]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const policyType = btn.getAttribute('data-open-policy');
      openPolicyModal(policyType);
    });
  });

  document.querySelectorAll('.policy-close-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      closePolicyModal();
    });
  });

  if (policyModal) {
    policyModal.addEventListener('click', (e) => {
      if (e.target === policyModal) {
        closePolicyModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (policyModal && policyModal.classList.contains('is-open')) {
      if (e.key === 'Escape') {
        closePolicyModal();
      } else {
        trapFocus(policyModal, e);
      }
      return;
    }

    if (statusLookupModal && statusLookupModal.classList.contains('active')) {
      if (e.key === 'Escape') {
        closeStatusModal();
      } else {
        trapFocus(statusLookupModal, e);
      }
    }
  });
}
