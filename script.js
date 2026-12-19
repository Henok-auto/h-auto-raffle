const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
}

const TOTAL_NUMBERS = 3000;
const TICKET_PRICE = 4000;
const TAKEN_NUMBERS = []; // ሁሉም ቲኬቶች ነፃ (free)
const PAGE_SIZE = 100;
https://script.google.com/macros/s/AKfycbwHRHf06EPd9eJR1nQQOP68sLJ6YGjzO2ptbBCXjAPeiAvw4BmNECUFGbUOICYLzrJm/exconst API_URL = "https://script.google.com/macros/s/AKfyc.../exec";ec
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
let currentPage = 1;
let filterQuery = "";

const takenSet = new Set(TAKEN_NUMBERS);

function formatTicket(num) {
  return String(num).padStart(4, "0");
}

function updateRemaining() {
  if (!remainingEl) return;
  const remaining = TOTAL_NUMBERS - takenSet.size;
  remainingEl.textContent = String(remaining);
}

// Search & Pagination controls (ከ #numbers-grid በላይ በራሱ ይፈጠራል)
const controlsEl = document.createElement("div");
controlsEl.className = "grid-controls";
controlsEl.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center;";

const searchInput = document.createElement("input");
searchInput.type = "number";
searchInput.min = "1";
searchInput.max = String(TOTAL_NUMBERS);
searchInput.placeholder = "ቁጥር ፈልግ (1-3000)";
searchInput.style.cssText = "flex:1;min-width:140px;padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#fff;";

const prevBtn = document.createElement("button");
prevBtn.type = "button";
prevBtn.textContent = "ቀዳሚ";
prevBtn.className = "num-btn";

const pageInfoEl = document.createElement("span");
pageInfoEl.style.cssText = "font-size:13px;opacity:0.85;";

const nextBtn = document.createElement("button");
nextBtn.type = "button";
nextBtn.textContent = "ቀጣይ";
nextBtn.className = "num-btn";

if (gridEl && gridEl.parentNode) {
  controlsEl.append(searchInput, prevBtn, pageInfoEl, nextBtn);
  gridEl.parentNode.insertBefore(controlsEl, gridEl);
}

function getFilteredNumbers() {
  const clean = filterQuery.trim();
  if (!clean) {
    const arr = [];
    for (let i = 1; i <= TOTAL_NUMBERS; i++) arr.push(i);
    return arr;
  }
  const num = Number(clean);
  if (Number.isInteger(num) && num >= 1 && num <= TOTAL_NUMBERS) {
    return [num];
  }
  const matches = [];
  for (let i = 1; i <= TOTAL_NUMBERS; i++) {
    if (String(i).includes(clean) || formatTicket(i).includes(clean)) {
      matches.push(i);
    }
  }
  return matches;
}

function renderNumbers() {
  if (!gridEl) return;
  gridEl.innerHTML = "";

  const list = getFilteredNumbers();
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;

  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = list.slice(start, start + PAGE_SIZE);

  pageInfoEl.textContent = `ገጽ ${currentPage}/${totalPages}`;
  prevBtn.disabled = currentPage <= 1;
  nextBtn.disabled = currentPage >= totalPages;

  const fragment = document.createDocumentFragment();

  for (const i of pageItems) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "num-btn";
    btn.textContent = formatTicket(i);

    if (selectedNumber === i) {
      btn.classList.add("selected");
    }

    if (takenSet.has(i)) {
      btn.disabled = true;
      btn.style.opacity = "0.4";
      btn.title = "ተይዟል";
    } else {
      btn.addEventListener("click", () => {
        selectedNumber = i;
        if (selectedInput) {
          selectedInput.value = formatTicket(i);
        }
        document.querySelectorAll(".num-btn").forEach((el) => el.classList.remove("selected"));
        btn.classList.add("selected");
        if (statusEl) {
          statusEl.textContent = "";
        }
      });
    }

    fragment.appendChild(btn);
  }

  gridEl.appendChild(fragment);
}

searchInput.addEventListener("input", () => {
  filterQuery = searchInput.value;
  currentPage = 1;
  renderNumbers();
});

prevBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    renderNumbers();
  }
});

nextBtn.addEventListener("click", () => {
  currentPage++;
  renderNumbers();
});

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
  fetch(API_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  }).catch(() => {});
    if (statusEl) {
      statusEl.textContent = `ቲኬት #${formatTicket(selectedNumber)} ለ${name} በጊዜያዊነት ተመዝግቧል።`;
    }
  });
}

updateRemaining();
renderNumbers();
