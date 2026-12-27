const CORRECT_PIN = "1234";
const MAX_ATTEMPTS = 3;

let currentPin = "";
let attemptsLeft = MAX_ATTEMPTS;
let balance = 2500.0;

function goToScreen(screenId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
  clearErrors();
}

function clearErrors() {
  document.getElementById("pin-error").textContent = "";
  document.getElementById("withdraw-error").textContent = "";
  document.getElementById("deposit-error").textContent = "";
}

function updatePinDisplay() {
  let masked = "";
  for (let i = 0; i < 4; i++) {
    masked += i < currentPin.length ? "● " : "_ ";
  }
  document.getElementById("pin-display").textContent = masked.trim();
}

function enterDigit(digit) {
  if (currentPin.length < 4) {
    currentPin += digit;
    updatePinDisplay();
  }
}

function clearPin() {
  currentPin = "";
  updatePinDisplay();
  document.getElementById("pin-error").textContent = "";
}

function verifyPin() {
  if (currentPin.length < 4) {
    document.getElementById("pin-error").textContent = "Please enter a 4-digit PIN.";
    return;
  }

  if (currentPin === CORRECT_PIN) {
    attemptsLeft = MAX_ATTEMPTS;
    currentPin = "";
    updatePinDisplay();
    goToScreen("screen-menu");
  } else {
    attemptsLeft--;
    currentPin = "";
    updatePinDisplay();

    if (attemptsLeft <= 0) {
      goToScreen("screen-locked");
    } else {
      document.getElementById("pin-error").textContent =
        `Incorrect PIN. ${attemptsLeft} attempt(s) remaining.`;
    }
  }
}

function formatMoney(amount) {
  return `GH₵ ${amount.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function showBalance() {
  document.getElementById("balance-amount").textContent = formatMoney(balance);
  goToScreen("screen-balance");
}

function showReceipt(type, amount) {
  const now = new Date().toLocaleString();
  document.getElementById("receipt-details").innerHTML = `
    <strong>GROUP 21 ATM RECEIPT</strong><br>
    ----------------------------<br>
    Date: ${now}<br>
    Type: ${type}<br>
    Amount: ${formatMoney(amount)}<br>
    New Balance: ${formatMoney(balance)}<br>
    ----------------------------<br>
    Thank you for banking with us!
  `;
  goToScreen("screen-receipt");
}

function withdraw(amount) {
  if (isNaN(amount) || amount <= 0) {
    document.getElementById("withdraw-error").textContent = "Enter a valid amount.";
    return;
  }
  if (amount > balance) {
    document.getElementById("withdraw-error").textContent = "Insufficient balance.";
    return;
  }
  balance -= amount;
  document.getElementById("custom-withdraw").value = "";
  showReceipt("Cash Withdrawal", amount);
}

function withdrawCustom() {
  const value = parseFloat(document.getElementById("custom-withdraw").value);
  withdraw(value);
}

function depositCash() {
  const value = parseFloat(document.getElementById("custom-deposit").value);
  if (isNaN(value) || value <= 0) {
    document.getElementById("deposit-error").textContent = "Enter a valid deposit amount.";
    return;
  }
  balance += value;
  document.getElementById("custom-deposit").value = "";
  showReceipt("Cash Deposit", value);
}

function ejectCard() {
  currentPin = "";
  updatePinDisplay();
  goToScreen("screen-welcome");
}

function resetDemo() {
  attemptsLeft = MAX_ATTEMPTS;
  balance = 2500.0;
  ejectCard();
}

let pendingTransaction = null;

function askConfirmation(type, amount, returnScreen) {
  pendingTransaction = { type, amount, returnScreen };
  document.getElementById("confirm-details").innerHTML = `
    <strong>Type:</strong> ${type}<br>
    <strong>Amount:</strong> ${formatMoney(amount)}
  `;
  goToScreen("screen-confirm");
}

function executeConfirmedTransaction() {
  if (!pendingTransaction) return;

  const { type, amount } = pendingTransaction;
  if (type === "Cash Withdrawal") {
    balance -= amount;
    document.getElementById("custom-withdraw").value = "";
  } else if (type === "Cash Deposit") {
    balance += amount;
    document.getElementById("custom-deposit").value = "";
  }

  pendingTransaction = null;
  showReceipt(type, amount);
}

function cancelConfirmation() {
  const target = pendingTransaction ? pendingTransaction.returnScreen : "screen-menu";
  pendingTransaction = null;
  goToScreen(target);
}

function withdraw(amount) {
  if (isNaN(amount) || amount <= 0) {
    document.getElementById("withdraw-error").textContent = "Enter a valid amount.";
    return;
  }
  if (amount > balance) {
    document.getElementById("withdraw-error").textContent = "Insufficient balance.";
    return;
  }
  askConfirmation("Cash Withdrawal", amount, "screen-withdraw");
}

function withdrawCustom() {
  const value = parseFloat(document.getElementById("custom-withdraw").value);
  withdraw(value);
}

function depositCash() {
  const value = parseFloat(document.getElementById("custom-deposit").value);
  if (isNaN(value) || value <= 0) {
    document.getElementById("deposit-error").textContent = "Enter a valid deposit amount.";
    return;
  }
  askConfirmation("Cash Deposit", value, "screen-deposit");
}