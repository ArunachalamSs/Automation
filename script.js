/**
 * Interactive Form Validation & UX Handler
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const successState = document.getElementById('successState');
  const successNameSpan = document.getElementById('successName');
  const resetBtn = document.getElementById('resetBtn');

  // Input Elements
  const nameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const messageInput = document.getElementById('message');
  const charCount = document.getElementById('charCount');

  // Input Groups for error styling
  const groups = {
    fullName: document.getElementById('group-name'),
    email: document.getElementById('group-email'),
    phone: document.getElementById('group-phone'),
    message: document.getElementById('group-message'),
  };

  // Validation Rules
  const validators = {
    fullName: (value) => value.trim().length >= 2,
    email: (value) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      return emailRegex.test(value.trim());
    },
    phone: (value) => {
      // Allows + country codes, parentheses, hyphens, and spaces with 7 to 15 digits
      const digitsOnly = value.replace(/\D/g, '');
      return digitsOnly.length >= 7 && digitsOnly.length <= 15;
    },
    message: (value) => value.trim().length >= 10,
  };

  // --------------------------------------------------------------------------
  // Real-time Character Counter
  // --------------------------------------------------------------------------
  messageInput.addEventListener('input', () => {
    const currentLength = messageInput.value.length;
    const maxLength = messageInput.getAttribute('maxlength') || 500;
    charCount.textContent = `${currentLength} / ${maxLength}`;

    if (currentLength >= maxLength * 0.9) {
      charCount.style.color = '#f43f5e';
    } else {
      charCount.style.color = 'var(--text-muted)';
    }

    clearError('message');
  });

  // --------------------------------------------------------------------------
  // Remove error on input change
  // --------------------------------------------------------------------------
  nameInput.addEventListener('input', () => clearError('fullName'));
  emailInput.addEventListener('input', () => clearError('email'));
  phoneInput.addEventListener('input', () => clearError('phone'));

  function clearError(fieldName) {
    if (groups[fieldName]) {
      groups[fieldName].classList.remove('has-error');
    }
  }

  function setError(fieldName) {
    if (groups[fieldName]) {
      groups[fieldName].classList.add('has-error');
    }
  }

  // --------------------------------------------------------------------------
  // Form Submission
  // --------------------------------------------------------------------------
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;
    let firstInvalidField = null;

    // Validate Full Name
    if (!validators.fullName(nameInput.value)) {
      setError('fullName');
      isValid = false;
      if (!firstInvalidField) firstInvalidField = nameInput;
    } else {
      clearError('fullName');
    }

    // Validate Email
    if (!validators.email(emailInput.value)) {
      setError('email');
      isValid = false;
      if (!firstInvalidField) firstInvalidField = emailInput;
    } else {
      clearError('email');
    }

    // Validate Phone Number
    if (!validators.phone(phoneInput.value)) {
      setError('phone');
      isValid = false;
      if (!firstInvalidField) firstInvalidField = phoneInput;
    } else {
      clearError('phone');
    }

    // Validate Message
    if (!validators.message(messageInput.value)) {
      setError('message');
      isValid = false;
      if (!firstInvalidField) firstInvalidField = messageInput;
    } else {
      clearError('message');
    }

    // Focus first invalid input if validation fails
    if (!isValid && firstInvalidField) {
      e.stopImmediatePropagation();
      firstInvalidField.focus();
      return;
    }

    // Extract captured data
    const formData = {
      fullName: nameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim(),
      message: messageInput.value.trim(),
      submittedAt: new Date().toISOString()
    };

    console.log('✅ Form submission payload captured successfully:', formData);

    // Simulate sending / server interaction UX
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;

      // Display personal greeting in success banner
      const firstName = formData.fullName.split(' ')[0] || 'Friend';
      successNameSpan.textContent = firstName;

      // Reveal success overlay
      successState.classList.add('is-visible');
      successState.setAttribute('aria-hidden', 'false');
    }, 800);
  });

  // --------------------------------------------------------------------------
  // Reset Form Handler
  // --------------------------------------------------------------------------
  resetBtn.addEventListener('click', () => {
    form.reset();
    charCount.textContent = '0 / 500';
    charCount.style.color = 'var(--text-muted)';
    
    // Clear all errors
    Object.keys(groups).forEach(key => clearError(key));

    // Hide success overlay
    successState.classList.remove('is-visible');
    successState.setAttribute('aria-hidden', 'true');

    // Refocus name input
    nameInput.focus();
  });
});
