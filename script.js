// ---------- DATA ----------
let members = JSON.parse(localStorage.getItem("chamaMembers")) || [];
let contributions = JSON.parse(localStorage.getItem("chamaContributions")) || [];

function saveData() {
  localStorage.setItem("chamaMembers", JSON.stringify(members));
  localStorage.setItem("chamaContributions", JSON.stringify(contributions));
}

// ---------- TABS ----------
const tabBtns = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

tabBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    tabBtns.forEach(function (b) { b.classList.remove("active"); });
    tabContents.forEach(function (c) { c.classList.remove("active"); });

    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// ---------- MEMBERS ----------
const memberNameInput = document.getElementById("member-name");
const memberPhoneInput = document.getElementById("member-phone");
const addMemberBtn = document.getElementById("add-member-btn");
const memberList = document.getElementById("member-list");
const contribMemberSelect = document.getElementById("contrib-member");

function renderMembers() {
  memberList.innerHTML = "";
  contribMemberSelect.innerHTML = "";

  if (members.length === 0) {
    memberList.innerHTML = "<li>No members yet. Add your first member above.</li>";
  }

  members.forEach(function (member, index) {
    const li = document.createElement("li");
    li.innerHTML = "<span><strong>" + (index + 1) + ". " + member.name + "</strong><br>" + member.phone + "</span>";

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Remove";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", function () {
      if (confirm("Remove " + member.name + " from the chama?")) {
        members.splice(index, 1);
        saveData();
        renderAll();
      }
    });

    li.appendChild(deleteBtn);
    memberList.appendChild(li);

    const option = document.createElement("option");
    option.value = member.name;
    option.textContent = member.name;
    contribMemberSelect.appendChild(option);
  });
}

function addMember() {
  const name = memberNameInput.value.trim();
  const phone = memberPhoneInput.value.trim();

  if (name === "" || phone === "") {
    alert("Please enter member name and phone number.");
    return;
  }

  members.push({ name: name, phone: phone, paidOut: false });
  saveData();
  renderAll();

  memberNameInput.value = "";
  memberPhoneInput.value = "";
  memberNameInput.focus();
}

addMemberBtn.addEventListener("click", addMember);


// ---------- CONTRIBUTIONS ----------
const contribAmountInput = document.getElementById("contrib-amount");
const contribTypeSelect = document.getElementById("contrib-type");
const addContribBtn = document.getElementById("add-contrib-btn");
const contribList = document.getElementById("contrib-list");

function renderContributions() {
  contribList.innerHTML = "";

  if (contributions.length === 0) {
    contribList.innerHTML = "<li>No payments recorded yet.</li>";
  }

  contributions.forEach(function (payment, index) {
    const li = document.createElement("li");
    li.innerHTML =
      "<span><strong>" + payment.member + "</strong>" +
      "<span class='badge paid'>" + payment.type + "</span><br>" +
      "KSh " + payment.amount.toLocaleString() + " • " + payment.date + "</span>";

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", function () {
      if (confirm("Delete this payment?")) {
        contributions.splice(index, 1);
        saveData();
        renderAll();
      }
    });

    li.appendChild(deleteBtn);
    contribList.appendChild(li);
  });
}

function addContribution() {
  const member = contribMemberSelect.value;
  const amount = Number(contribAmountInput.value);
  const type = contribTypeSelect.value;

  if (member === "") {
    alert("Add a member first in the Members tab.");
    return;
  }

  if (amount <= 0) {
    alert("Please enter an amount above 0.");
    return;
  }

  const today = new Date().toLocaleDateString("en-GB");

  contributions.push({ member: member, amount: amount, type: type, date: today });
  saveData();
  renderAll();

  contribAmountInput.value = "";
}

addContribBtn.addEventListener("click", addContribution);

// ---------- WHATSAPP SUMMARY ----------
const whatsappBtn = document.getElementById("whatsapp-btn");
const copyMsg = document.getElementById("copy-msg");

whatsappBtn.addEventListener("click", function () {
  let total = 0;
  contributions.forEach(function (payment) {
    total = total + payment.amount;
  });

  const next = members.find(function (m) { return m.paidOut === false; });

  let paidList = "";
  let unpaidList = "";

  members.forEach(function (member) {
    const hasPaid = contributions.some(function (payment) {
      return payment.member === member.name && payment.type === "Contribution";
    });

    if (hasPaid) {
      paidList = paidList + "✅ " + member.name + "\n";
    } else {
      unpaidList = unpaidList + "❌ " + member.name + "\n";
    }
  });

  if (paidList === "") paidList = "None yet\n";
  if (unpaidList === "") unpaidList = "Everyone has paid 🎉\n";

  const summary =
    "*CHAMA UPDATE* 🌸\n" +
    "--------------------------\n" +
    "Total Members: " + members.length + "\n" +
    "Total Collected: KSh " + total.toLocaleString() + "\n" +
    "Next Payout: " + (next ? next.name : "-") + "\n\n" +
    "*PAID:*\n" + paidList + "\n" +
    "*NOT YET PAID:*\n" + unpaidList + "\n" +
    "Please send your contribution before the meeting. Asanteni! 🙏";

  navigator.clipboard.writeText(summary).then(function () {
    copyMsg.textContent = "Summary copied. Paste it in WhatsApp.";
    setTimeout(function () { copyMsg.textContent = ""; }, 3000);
  });
});


// ---------- PAYOUTS ----------
const payoutList = document.getElementById("payout-list");
const completePayoutBtn = document.getElementById("complete-payout-btn");

function renderPayouts() {
  payoutList.innerHTML = "";

  if (members.length === 0) {
    payoutList.innerHTML = "<li>No members yet. Add members first.</li>";
    return;
  }

  const nextIndex = members.findIndex(function (m) { return m.paidOut === false; });

  members.forEach(function (member, index) {
    const li = document.createElement("li");

    let badge = "";
    if (member.paidOut) {
      badge = "<span class='badge paid'>Received</span>";
    } else if (index === nextIndex) {
      badge = "<span class='badge gold'>Next</span>";
      li.className = "next-payout";
    } else {
      badge = "<span class='badge unpaid'>Waiting</span>";
    }

    li.innerHTML = "<span><strong>" + (index + 1) + ". " + member.name + "</strong>" + badge + "<br>" + member.phone + "</span>";
    payoutList.appendChild(li);
  });

  if (nextIndex === -1) {
    completePayoutBtn.textContent = "All Paid. Start New Round";
  } else {
    completePayoutBtn.textContent = "Mark " + members[nextIndex].name + " Payout as Done";
  }
}

completePayoutBtn.addEventListener("click", function () {
  const next = members.find(function (m) { return m.paidOut === false; });

  if (!next) {
    if (confirm("Everyone has received payout. Start a new round?")) {
      members.forEach(function (m) { m.paidOut = false; });
      contributions = [];
      saveData();
      renderAll();
    }
    return;
  }

  if (confirm("Confirm payout to " + next.name + "?")) {
    next.paidOut = true;
    saveData();
    renderAll();
  }
});

// ---------- DASHBOARD ----------
function renderDashboard() {
  document.getElementById("stat-members").textContent = members.length;

  const next = members.find(function (m) { return m.paidOut === false; });
  document.getElementById("stat-next").textContent = next ? next.name : "-";

  let total = 0;
  contributions.forEach(function (payment) {
    total = total + payment.amount;
  });
  document.getElementById("stat-collected").textContent = "KSh " + total.toLocaleString();

  let unpaid = 0;
  members.forEach(function (member) {
    const hasPaid = contributions.some(function (payment) {
      return payment.member === member.name && payment.type === "Contribution";
    });
    if (hasPaid === false) {
      unpaid = unpaid + 1;
    }
  });
  document.getElementById("stat-unpaid").textContent = unpaid;
}

function renderAll() {
  renderMembers();
  renderContributions();
  renderPayouts();
  renderDashboard();
}

renderAll();