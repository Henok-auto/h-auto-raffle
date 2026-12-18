const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
}

const TOTAL_NUMBERS = 50;
const TICKET_PRICE = 100;
const TAKEN_NUMBERS = [3, 7, 14, 29];

const userPill = document.getElementById("tg-user");
const priceEl = document.getElementById("ticket-price");
const remainingEl = document.getElementById("remaining-slots");
const gridEl = document.getElementById("numbers-grid");
const selectedInput = document.getElementById("selected-number");
const formEl = document.getElementById("raffle-form");
const statusEl = document.getElementById("status-msg");

if (userPill) {
  const user = tg && tg.initDataUnsafe ? tg.initDataUnsafe.user : null;
  userPill.textContent = user ? (user.first_name || user.username || "Member") : "Guest";
}

if (priceEl) {
  priceEl.textContent = `${TICKET_PRICE} ETB`;
}

let selectedNumber = null;

function updateRemaining() {
  if (!remainingEl) return;
  const remaining = TOTAL_NUMBERS - TAKEN_NUMBERS.length;
  remainingEl.textContent = String(remaining);
}

function renderNumbers() {
  if (!gridEl) return;
  gridEl.innerHTML = "";

  for (let i = 1; i <= TOTAL_NUMBERS; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "num-btn";
    btn.textContent = String(i).padStart(2, "0");

    if (TAKEN_NUMBERS.includes(i)) {
      btn.disabled = true;
      btn.style.opacity = "0.4";
      btn.title = "ተይዟል";
    } else {
      btn.addEventListener("click", () => {
        selectedNumber = i;
        if (selectedInput) {
          selectedInput.value = String(i).padStart(2, "0");
        }
        document.querySelectorAll(".num-btn").forEach((el) => el.classList.remove("selected"));
        btn.classList.add("selected");
        if (statusEl) {
          statusEl.textContent = "";
        }
      });
    }

    gridEl.appendChild(btn);
  }
}

if (formEl) {
  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("buyer-name")?.value.trim();
    const phone = document.getElementById("buyer-phone")?.value.trim();

    if (!selectedNumber) {
      if (statusEl) statusEl.textContent = "እባክዎ መጀመሪያ ቁጥር ይምረጡ።";
      return;
    }

    const payload = {
      app: "H AUTO ካና ሎተሪ",
      number: selectedNumber,
      price_etb: TICKET_PRICE,
      name,
      phone,
    };

    if (tg && typeof tg.sendData === "function") {
      tg.sendData(JSON.stringify(payload));
    }

    if (statusEl) {
      statusEl.textContent = `ቲኬት #${String(selectedNumber).padStart(2, "0")} ለ${name} በጊዜያዊነት ተመዝግቧል።`;
    }
  });
}

updateRemaining();
renderNumbers();
