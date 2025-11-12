
const MAX_BILL_LENGTH = 6;
const MAX_PEOPLE_LENGTH = 4;
const MAX_TIP_CUSTOM_LENGTH = 3;

const MAX_BILL_VALUE = 1_000_000;
const MAX_PEOPLE_VALUE = 10_000; 
const MAX_TIP_CUSTOM = 100;


const billInput = document.getElementById('bill');
const peopleInput = document.getElementById('people');
const tipRadios = document.querySelectorAll('input[name="tip"]');
const tipCustom = document.getElementById('tip-custom');

const billErrorEl = document.getElementById('bill-error');
const peopleErrorEl = document.getElementById('people-error');

const tipPerPersonEl = document.getElementById('tip-per-person');
const totalPerPersonEl = document.getElementById('total-per-person');

const resetBtn = document.querySelector('.btn-reset');

const shakeFlags = new Map();


function getWrapper(input) {
  return input.closest('.input-wrapper');
}


function showError(wrapper, errorEl, message, shake = true) {
  if (!wrapper) return;

  const alreadyShaked = shakeFlags.get(wrapper) || false;
  const isCantBeZero = message === "Can't be zero";

  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('show');

    if (shake && (!isCantBeZero || !alreadyShaked)) {
      errorEl.style.animation = 'none'; 
      void errorEl.offsetWidth;
      errorEl.style.animation = 'shake 0.4s ease-in-out';
      errorEl.addEventListener('animationend', () => { errorEl.style.animation = ''; }, { once: true });
    }
  }

  wrapper.classList.add('error');

  if (shake && (!isCantBeZero || !alreadyShaked)) {
    wrapper.style.animation = 'none';
    void wrapper.offsetWidth;
    wrapper.style.animation = 'shake 0.4s ease-in-out, outline-blink 0.4s ease-in-out';
    wrapper.addEventListener('animationend', () => { wrapper.style.animation = ''; }, { once: true });
  }

  if (isCantBeZero) shakeFlags.set(wrapper, true);
}

function clearError(wrapper, errorEl) {
  if (!wrapper) return;
  wrapper.classList.remove('error');
  wrapper.style.animation = '';
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('show');
    errorEl.style.animation = '';
  }
  shakeFlags.set(wrapper, false);
}

function enforceMaxLength(input, maxLength) {
  if (input.value.length > maxLength) {
    input.value = input.value.slice(0, maxLength);
  }
}

// ====================
// VALIDATION
// ====================

function validateBill() {
  const wrapper = getWrapper(billInput);
  const val = billInput.value.trim();

  if (val === '') {
    clearError(wrapper, billErrorEl);
    return false;
  }

  if (val.length > MAX_BILL_LENGTH) {
    showError(wrapper, billErrorEl, `Maximum ${MAX_BILL_LENGTH} digits`, false);
    enforceMaxLength(billInput, MAX_BILL_LENGTH);
    return false;
  }

  const num = Number(val);
  if (num < 0) {
    showError(wrapper, billErrorEl, 'Must be greater than 0', false);
    return false;
  }
  if (num === 0) {
    showError(wrapper, billErrorEl, "Can't be zero");
    return false;
  }
  if (isNaN(num) || num > MAX_BILL_VALUE) {
    showError(wrapper, billErrorEl, `Maximum ${MAX_BILL_LENGTH} digits`, false);
    return false;
  }

  clearError(wrapper, billErrorEl);
  enforceMaxLength(billInput, MAX_BILL_LENGTH);
  return true;
}

function validatePeople() {
  const wrapper = getWrapper(peopleInput);
  const val = peopleInput.value.trim();

  if (val === '') {
    clearError(wrapper, peopleErrorEl);
    return false;
  }
  if (val.length > MAX_PEOPLE_LENGTH) {
    showError(wrapper, peopleErrorEl, `Maximum ${MAX_PEOPLE_LENGTH} digits`, false);
    enforceMaxLength(peopleInput, MAX_PEOPLE_LENGTH);
    return false;
  }

  const num = Number(val);

  if (!Number.isInteger(num)) {
    showError(wrapper, peopleErrorEl, 'Must be a whole number', false);
    return false;
  }
  
  if (num < 0) {
    showError(wrapper, peopleErrorEl, 'Must be greater than 0', false);
    return false;
  }
  
  if (num === 0) {
    showError(wrapper, peopleErrorEl, "Can't be zero");
    return false;
  }
  if (!Number.isInteger(num) || num > MAX_PEOPLE_VALUE) {
    showError(wrapper, peopleErrorEl, `Maximum ${MAX_PEOPLE_LENGTH} digits`, false);
    return false;
  }

  clearError(wrapper, peopleErrorEl);
  enforceMaxLength(peopleInput, MAX_PEOPLE_LENGTH);
  return true;
}

function validateTipCustom() {
  let val = tipCustom.value.trim();

  val = val.replace(/^[+-]+/, '');

  tipCustom.value = val;

  const num = Number(val);

  if (isNaN(num) || num < 0) {
    tipCustom.value = '';
    return;
  }

  enforceMaxLength(tipCustom, MAX_TIP_CUSTOM_LENGTH);

  if (num > MAX_TIP_CUSTOM) tipCustom.value = MAX_TIP_CUSTOM;
}

// ====================
// CALCULATION
// ====================

function getTipPercent() {
  const checkedRadio = document.querySelector('input[name="tip"]:checked');
  if (checkedRadio) return Number(checkedRadio.value);

  if (tipCustom.value.trim() !== '') {
    const val = Number(tipCustom.value);
    if (!isNaN(val) && val >= 0) return val;
  }
  return 0;
}

function calculate() {
  validateTipCustom();
  
  const validBill = validateBill();
  const validPeople = validatePeople();

  if (!validBill || !validPeople) {
    tipPerPersonEl.textContent = "$0.00";
    totalPerPersonEl.textContent = "$0.00";
    updateResetButton();
    return;
  }

  const bill = Number(billInput.value);
  const people = Number(peopleInput.value);
  const tipPercent = getTipPercent();

  const tipTotal = bill * (tipPercent / 100);
  const tipPerPerson = tipTotal / people;
  const totalPerPerson = (bill + tipTotal) / people;

  tipPerPersonEl.textContent = `$${tipPerPerson.toFixed(2)}`;
  totalPerPersonEl.textContent = `$${totalPerPerson.toFixed(2)}`;

  updateResetButton();
}

// ====================
// RESET
// ====================

function resetCalculator() {
  billInput.value = '';
  peopleInput.value = '';
  tipRadios.forEach(r => r.checked = false);
  tipCustom.value = '';

  tipPerPersonEl.textContent = "$0.00";
  totalPerPersonEl.textContent = "$0.00";

  clearError(getWrapper(billInput), billErrorEl);
  clearError(getWrapper(peopleInput), peopleErrorEl);

  updateResetButton();
}

function updateResetButton() {
  const billFilled = billInput.value.trim() !== '';
  const peopleFilled = peopleInput.value.trim() !== '';
  const tipFilled =
    document.querySelector('input[name="tip"]:checked') ||
    tipCustom.value.trim() !== '';

  const filledCount = [billFilled, peopleFilled, tipFilled].filter(Boolean).length;
  resetBtn.disabled = filledCount < 2;
}

// ====================
// TIP CUSTOM
// ====================

tipCustom.addEventListener('input', () => {
  tipRadios.forEach(r => r.checked = false);
  enforceMaxLength(tipCustom, MAX_TIP_CUSTOM_LENGTH);
  calculate();
});

tipCustom.addEventListener('focus', () => {
  tipRadios.forEach(r => r.checked = false);
});

tipRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    tipCustom.value = '';
    calculate();
  });
});

// ====================
// EVENT LISTENERS 
// ====================

[billInput, peopleInput, tipCustom, ...tipRadios].forEach(input => {
  input.addEventListener('input', calculate);
  input.addEventListener('blur', calculate);
});

resetBtn.addEventListener('click', resetCalculator);

// ====================
// INIT
// ====================
updateResetButton();














