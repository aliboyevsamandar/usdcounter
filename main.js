const rateEl = document.getElementById("rate");
const fromCurrEl = document.getElementById("fromCurr");
const toCurrEl = document.getElementById("toCurr");
const fromAmountEl = document.getElementById("fromAmount");
const toAmountEl = document.getElementById("toAmount");
const swapBtn = document.getElementById("swapBtn");
const copyBtn = document.getElementById("copyBtn");
const statusEl = document.getElementById("status");
const fetchBtn = document.getElementById("fetchBtn");
const rateInfo = document.getElementById("rateInfo");
const exampleBtn = document.getElementById("exampleBtn");

function formatNumber(value, currency) {
  if (!isFinite(value)) return "";
  const opts =
    currency === "UZS"
      ? { style: "currency", currency: "UZS", maximumFractionDigits: 0 }
      : { style: "currency", currency: "USD", maximumFractionDigits: 2 };
  return new Intl.NumberFormat("uz-UZ", opts).format(value);
}

function calculate() {
  const rate = parseFloat(rateEl.value);
  const amount = parseFloat(fromAmountEl.value);
  if (!rate || rate <= 0 || !isFinite(rate)) {
    toAmountEl.value = "";
    status("⚠️ Invalid rate. Enter a positive number.", true);
    return;
  }
  if (!amount && amount !== 0) {
    toAmountEl.value = "";
    return;
  }

  let result;
  if (fromCurrEl.value === "USD" && toCurrEl.value === "UZS") {
    result = amount * rate;
  } else if (fromCurrEl.value === "UZS" && toCurrEl.value === "USD") {
    result = amount / rate;
  } else {
    result = amount;
  }
  toAmountEl.value = formatNumber(result, toCurrEl.value);
  status("");
}

function status(msg, isWarn = false) {
  statusEl.textContent = msg;
  statusEl.className =
    "text-xs " + (isWarn ? "text-amber-400" : "text-slate-400");
}

function swapCurrencies() {
  const tmp = fromCurrEl.value;
  fromCurrEl.value = toCurrEl.value;
  toCurrEl.value = tmp;
  fromAmountEl.placeholder = fromCurrEl.value === "USD" ? "0.00" : "0";
  calculate();
}

function copyResult() {
  const v = toAmountEl.value;
  if (!v) return;
  navigator.clipboard.writeText(v).then(() => {
    status("✅ Result copied");
    setTimeout(() => status(""), 1500);
  });
}

exampleBtn.addEventListener("click", () => {
  const samples = [12800, 12950, 12700, 13020, 12500];
  const idx = Math.floor(Math.random() * samples.length);
  rateEl.value = samples[idx];
  status("⭐ Sample rate set: " + samples[idx]);
  calculate();
  setTimeout(() => status(""), 1600);
});

async function fetchRate() {
  try {
    status("... Loading");
    rateInfo.textContent = "Source: exchangerate.host";
    const res = await fetch(
      "https://api.exchangerate.host/latest?base=USD&symbols=UZS"
    );
    if (!res.ok) throw new Error("HTTP error");
    const data = await res.json();
    const rate = data && data.rates && data.rates.UZS;
    if (rate) {
      rateEl.value = rate.toFixed(2);
      status("✅ Rate updated");
      calculate();
    } else {
      throw new Error("Rate not found");
    }
  } catch (e) {
    status("⚠️ Failed to fetch rate. Enter manually.", true);
  }
}

[rateEl, fromCurrEl, toCurrEl].forEach((el) =>
  el.addEventListener("input", calculate)
);
fromAmountEl.addEventListener("input", calculate);
swapBtn.addEventListener("click", swapCurrencies);
copyBtn.addEventListener("click", copyResult);
fetchBtn.addEventListener("click", fetchRate);

fromAmountEl.value = "";
fromAmountEl.placeholder = "0.00";
calculate();
