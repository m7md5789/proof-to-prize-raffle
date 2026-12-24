const state = {
  seconds: 30,
  round: 1001,
  sharedTickets: 1284,
  ticketLimit: 2000,
  wallet: 250,
  owned: 3,
  winningTickets: [],
  withdrawals: [],
};

const botNames = ["BO-724", "BOT-X9"];
const humanName = "أنت";

const countdown = document.querySelector("#countdown");
const roundNumber = document.querySelector("#roundNumber");
const walletBalance = document.querySelector("#walletBalance");
const ownedTickets = document.querySelector("#ownedTickets");
const winningTickets = document.querySelector("#winningTickets");
const ticketCountLabel = document.querySelector("#ticketCountLabel");
const remainingTicketsLabel = document.querySelector("#remainingTicketsLabel");
const ticketProgress = document.querySelector("#ticketProgress");
const winnersList = document.querySelector("#winnersList");
const winningTicketsList = document.querySelector("#winningTicketsList");
const buyTicketButton = document.querySelector("#buyTicketButton");
const withdrawDialog = document.querySelector("#withdrawDialog");
const withdrawTicketText = document.querySelector("#withdrawTicketText");
const withdrawAmount = document.querySelector("#withdrawAmount");
const cashNumber = document.querySelector("#cashNumber");
const toast = document.querySelector("#toast");

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function updateTicketView() {
  const remaining = Math.max(0, state.ticketLimit - state.sharedTickets);
  ticketCountLabel.textContent = `${formatNumber(state.sharedTickets)} قسيمة مشتركة`;
  remainingTicketsLabel.textContent = `${formatNumber(remaining)} متبقية`;
  ticketProgress.style.width = `${(state.sharedTickets / state.ticketLimit) * 100}%`;
  ownedTickets.textContent = formatNumber(state.owned);
  walletBalance.textContent = `${formatNumber(state.wallet)} ج.م`;
  winningTickets.textContent = formatNumber(state.winningTickets.length);
}

function renderWinners() {
  const winners = [
    { rank: 1, name: botNames[0], type: "bot", prize: 9000, ticket: "BT-24091" },
    { rank: 2, name: botNames[1], type: "bot", prize: 800, ticket: "BT-18827" },
    { rank: 3, name: humanName, type: "human", prize: 200, ticket: "USR-00482" },
  ];

  winnersList.innerHTML = winners.map((winner) => `
    <div class="winner-row">
      <span class="rank ${winner.rank === 1 ? "one" : winner.rank === 2 ? "two" : "three"}">${winner.rank}</span>
      <div class="winner-info">
        <strong>
          ${winner.name}
          <span class="${winner.type}-badge">${winner.type === "bot" ? "بوت" : "شخص حقيقي"}</span>
        </strong>
        <span>قسيمة ${winner.ticket}</span>
      </div>
      <strong class="prize">${formatNumber(winner.prize)} ج.م</strong>
    </div>
  `).join("");
}

function renderWinningTickets() {
  if (!state.winningTickets.length) {
    winningTicketsList.innerHTML = '<div class="empty-state">لا توجد قسائم ربح حتى الآن</div>';
    return;
  }

  winningTicketsList.innerHTML = state.winningTickets.map((ticket) => `
    <div class="winning-row">
      <span class="rank ${ticket.rank === 1 ? "one" : ticket.rank === 2 ? "two" : "three"}">${ticket.rank}</span>
      <div class="ticket-info">
        <strong>قسيمة ${ticket.code}</strong>
        <span>${ticket.requested ? "تم إرسال طلب السحب" : "مربحة — متاحة للسحب"}</span>
      </div>
      ${ticket.requested
        ? '<strong class="prize">قيد التحويل</strong>'
        : `<button class="withdraw-button" data-ticket="${ticket.code}" data-prize="${ticket.prize}">سحب ${ticket.prize} ج.م</button>`}
    </div>
  `).join("");

  document.querySelectorAll(".withdraw-button").forEach((button) => {
    button.addEventListener("click", () => openWithdrawDialog(button.dataset.ticket, Number(button.dataset.prize)));
  });
}

function openWithdrawDialog(ticketCode, prize) {
  withdrawTicketText.textContent = `قسيمة الفوز: ${ticketCode}`;
  withdrawAmount.textContent = `${formatNumber(prize)} ج.م`;
  cashNumber.value = "";
  withdrawDialog.showModal();
  withdrawDialog.dataset.ticket = ticketCode;
  withdrawDialog.dataset.prize = String(prize);
}

buyTicketButton.addEventListener("click", () => {
  if (state.wallet < 5) {
    showToast("الرصيد غير كافٍ");
    return;
  }
  if (state.sharedTickets >= state.ticketLimit) {
    showToast("تم اكتمال قسائم هذه الجولة");
    return;
  }

  state.wallet -= 5;
  state.owned += 1;
  state.sharedTickets += 1;
  updateTicketView();
  showToast("تمت إضافة قسيمة جديدة");
});

document.querySelector("#withdrawForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (cashNumber.value.trim().length < 8) {
    cashNumber.setCustomValidity("أدخل رقم كاش صحيحًا");
    cashNumber.reportValidity();
    return;
  }

  const ticketCode = withdrawDialog.dataset.ticket;
  const prize = Number(withdrawDialog.dataset.prize);
  const ticket = state.winningTickets.find((item) => item.code === ticketCode);
  if (ticket) ticket.requested = true;

  state.withdrawals.push({
    ticketCode,
    prize,
    cashNumber: cashNumber.value.trim(),
  });
  withdrawDialog.close();
  cashNumber.setCustomValidity("");
  renderWinningTickets();
  showToast("تم إرسال طلب السحب بنجاح");
});

cashNumber.addEventListener("input", () => cashNumber.setCustomValidity(""));

document.querySelector("#withdrawAllButton").addEventListener("click", () => {
  const available = state.winningTickets.find((ticket) => !ticket.requested);
  if (!available) {
    showToast(state.winningTickets.length ? "جميع طلبات السحب مُرسلة" : "لا توجد قسائم ربح");
    return;
  }
  openWithdrawDialog(available.code, available.prize);
});

function finishRound() {
  state.seconds = 30;
  state.round += 1;
  state.sharedTickets = 1284 + Math.floor(Math.random() * 300);
  roundNumber.textContent = `#${state.round}`;

  const userWon = Math.random() < 0.08;
  if (userWon) {
    const ticket = {
      rank: 3,
      code: `USR-${String(Math.floor(10000 + Math.random() * 89999))}`,
      prize: 200,
      requested: false,
    };
    state.winningTickets.push(ticket);
    renderWinningTickets();
    winningTickets.textContent = String(state.winningTickets.length);
    showToast("مبروك! كسبت قسيمة بقيمة 200 ج.م");
  }

  buyTicketButton.disabled = false;
  renderWinners();
  updateTicketView();
}

setInterval(() => {
  state.seconds -= 1;
  if (state.seconds < 0) {
    finishRound();
  } else {
    countdown.textContent = String(state.seconds);
  }
}, 1000);

document.querySelector("#historyNav").addEventListener("click", () => {
  document.querySelector("#winnersPanel").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("#withdrawNav").addEventListener("click", () => {
  document.querySelector("#winningTicketsList").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("#profileNav").addEventListener("click", () => showToast("حسابك متصل"));
document.querySelector("#menuButton").addEventListener("click", () => showToast("القائمة جاهزة"));

renderWinners();
renderWinningTickets();
updateTicketView();
