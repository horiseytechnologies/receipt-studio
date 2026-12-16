const $ = (id) => document.getElementById(id);
const itemList = $("itemsList");
let currentTheme = "classic";

function todayLocal() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
$("receiptDate").value = todayLocal();

function addItem(description = "", quantity = 1, price = "") {
  const row = document.createElement("div");
  row.className = "item-row";
  row.innerHTML = `
    <input class="item-description" aria-label="Item description" placeholder="Product or service" value="">
    <input class="item-quantity" aria-label="Quantity" type="number" min="0" step="1" value="">
    <input class="item-price" aria-label="Unit price in naira" type="number" min="0" step="0.01" placeholder="0.00" value="">
    <button class="remove-item" type="button" aria-label="Remove item">×</button>`;
  row.querySelector(".item-description").value = description;
  row.querySelector(".item-quantity").value = quantity;
  row.querySelector(".item-price").value = price;
  row.querySelectorAll("input").forEach(input => input.addEventListener("input", updateReceipt));
  row.querySelector(".remove-item").addEventListener("click", () => {
    if (itemList.children.length > 1) row.remove();
    else {
      row.querySelector(".item-description").value = "";
      row.querySelector(".item-quantity").value = 1;
      row.querySelector(".item-price").value = "";
    }
    updateReceipt();
  });
  itemList.appendChild(row);
  updateReceipt();
}
function money(value) {
  return new Intl.NumberFormat("en-NG", {style:"currency",currency:"NGN",minimumFractionDigits:2,maximumFractionDigits:2}).format(Number.isFinite(value) ? value : 0);
}
function safeText(value, fallback = "") {
  return (value || "").trim() || fallback;
}
function updateReceipt() {
  const business = safeText($("businessName").value, "Your Business Name");
  $("pBusinessName").textContent = business;
  const details = [$("businessAddress").value.trim(), $("businessPhone").value.trim(), $("businessEmail").value.trim()].filter(Boolean);
  $("pBusinessDetails").textContent = details.join("  •  ") || "Your business details will appear here";
  $("pReceiptNumber").textContent = safeText($("receiptNumber").value, "—");
  const date = $("receiptDate").value;
  $("pDate").textContent = date ? new Date(date + "T00:00:00").toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}) : "—";
  $("pCustomer").textContent = safeText($("customerName").value, "Walk-in customer");
  $("pPayment").textContent = $("paymentMethod").value;

  let subtotal = 0;
  $("pItems").innerHTML = "";
  [...itemList.children].forEach(row => {
    const desc = safeText(row.querySelector(".item-description").value, "Item");
    const qty = Math.max(0, Number(row.querySelector(".item-quantity").value) || 0);
    const price = Math.max(0, Number(row.querySelector(".item-price").value) || 0);
    const amount = qty * price;
    subtotal += amount;
    const line = document.createElement("div");
    line.className = "preview-item";
    [desc, String(qty), money(amount)].forEach(value => {
      const span = document.createElement("span");
      span.textContent = value;
      line.appendChild(span);
    });
    $("pItems").appendChild(line);
  });
  const discount = Math.min(subtotal, Math.max(0, Number($("discount").value) || 0));
  const taxable = Math.max(0, subtotal - discount);
  const tax = taxable * Math.max(0, Number($("taxRate").value) || 0) / 100;
  const total = taxable + tax;
  $("pSubtotal").textContent = money(subtotal);
  $("pDiscount").textContent = "− " + money(discount);
  $("pTax").textContent = money(tax);
  $("pTotal").textContent = money(total);
  $("pNote").textContent = safeText($("receiptNote").value, "Thank you for your business.");
}
document.querySelectorAll(".form-card input, .form-card select, .form-card textarea").forEach(el => el.addEventListener("input", updateReceipt));
$("addItemBtn").addEventListener("click", () => addItem());
document.querySelectorAll(".theme-btn").forEach(btn => btn.addEventListener("click", () => {
  currentTheme = btn.dataset.theme;
  $("receipt").className = "receipt theme-" + currentTheme;
  document.querySelectorAll(".theme-btn").forEach(b => b.classList.toggle("selected", b === btn));
}));
function printReceipt() { window.print(); }
$("printBtn").addEventListener("click", printReceipt);
$("printTopBtn").addEventListener("click", printReceipt);
$("resetBtn").addEventListener("click", () => {
  if (!confirm("Clear this receipt and start again?")) return;
  $("businessName").value = "Your Business Name";
  ["businessPhone","businessEmail","businessAddress","customerName","receiptNote"].forEach(id => $(id).value = "");
  $("receiptNumber").value = "RC-0001";
  $("receiptDate").value = todayLocal();
  $("paymentMethod").value = "Cash";
  $("discount").value = 0;
  $("taxRate").value = 0;
  itemList.innerHTML = "";
  addItem();
});
addItem("Product or service", 1, 0);
updateReceipt();
