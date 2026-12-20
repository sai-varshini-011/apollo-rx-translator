const products = [
  { id: "vitamin-c", category: "medicines", name: "Vitamin C 500 mg", detail: "Immunity support · 60 tablets", price: 249, mrp: 329, discount: "24% OFF", art: "🍊", type: "WELLNESS", rating: "4.8" },
  { id: "moisturiser", category: "medicines", name: "Daily Care Moisturiser", detail: "Gentle hydration · 100 ml", price: 310, mrp: 399, discount: "22% OFF", art: "🧴", type: "SKINCARE", rating: "4.7" },
  { id: "thermometer", category: "medicines", name: "Digital Thermometer", detail: "Quick, easy temperature check", price: 175, mrp: 250, discount: "30% OFF", art: "🌡️", type: "HEALTH DEVICE", rating: "4.6" },
  { id: "first-aid", category: "medicines", name: "Everyday First Aid Kit", detail: "Essentials for little mishaps", price: 425, mrp: 550, discount: "23% OFF", art: "🩹", type: "FIRST AID", rating: "4.8" },
  { id: "cbc", category: "labs", name: "Complete Blood Count", detail: "Home collection · Reports in 24 hrs", price: 399, mrp: 650, discount: "39% OFF", art: "🧪", type: "POPULAR TEST", rating: "4.9", detailCart: "Home sample collection" },
  { id: "vitamin-panel", category: "labs", name: "Vitamin Profile", detail: "Vitamin D & B12 · Home collection", price: 899, mrp: 1499, discount: "40% OFF", art: "🔬", type: "WELLNESS", rating: "4.8", detailCart: "Vitamin D & B12 panel" },
  { id: "thyroid", category: "labs", name: "Thyroid Profile", detail: "T3, T4 & TSH · Home collection", price: 499, mrp: 799, discount: "38% OFF", art: "🧬", type: "HEALTH CHECK", rating: "4.8", detailCart: "T3, T4 & TSH test" },
  { id: "sugar", category: "labs", name: "HbA1c Test", detail: "3-month blood sugar average", price: 449, mrp: 700, discount: "36% OFF", art: "🩸", type: "POPULAR TEST", rating: "4.7", detailCart: "Home sample collection" },
  { id: "general-physician", category: "doctors", name: "General Physician", detail: "Everyday health · Online consult", price: 399, mrp: 599, discount: "33% OFF", art: "🩺", type: "VIDEO CONSULT", rating: "4.9", detailCart: "15 min video consultation" },
  { id: "dermatologist", category: "doctors", name: "Dermatologist", detail: "Skin & hair care · Online consult", price: 599, mrp: 799, discount: "25% OFF", art: "👩‍⚕️", type: "VIDEO CONSULT", rating: "4.8", detailCart: "15 min video consultation" },
  { id: "nutritionist", category: "doctors", name: "Nutritionist", detail: "Food & wellbeing · Online consult", price: 499, mrp: 699, discount: "29% OFF", art: "🥗", type: "VIDEO CONSULT", rating: "4.8", detailCart: "20 min video consultation" },
  { id: "pediatrician", category: "doctors", name: "Paediatrician", detail: "Little ones’ health · Online consult", price: 449, mrp: 649, discount: "31% OFF", art: "🧸", type: "VIDEO CONSULT", rating: "4.9", detailCart: "15 min video consultation" },
];

const sampleDecodedMedicines = [
  {
    id: "augmentin",
    name: "Augmentin 625 Duo",
    shorthand: "1-0-1 BD PC",
    instruction: "1 tablet Morning & Night, AFTER food, for 5 days",
    meals: ["Morning", "Night"],
    food: "After food",
    art: "💊",
    price: 186,
  },
  {
    id: "pan-40",
    name: "Pan 40",
    shorthand: "1-0-0 OD AC",
    instruction: "1 tablet Morning, BEFORE breakfast",
    meals: ["Morning"],
    food: "Before breakfast",
    art: "💊",
    price: 102,
  },
  {
    id: "dolo-650",
    name: "Dolo 650",
    shorthand: "SOS",
    instruction: "Take only if you have fever or pain",
    meals: [],
    food: "As needed",
    art: "💊",
    price: 32,
  },
];

const mealSymbols = { Morning: "☀", Afternoon: "◉", Night: "☾" };
const mealFields = [
  { field: "morning", label: "Morning" },
  { field: "afternoon", label: "Afternoon" },
  { field: "night", label: "Night" },
];
const foodLabels = {
  before_food: "Before food",
  after_food: "After food",
  with_food: "With food",
  not_specified: "Food timing not specified",
};
const maxImageBytes = 3 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);
const serviceContent = {
  medicines: { eyebrow: "A few everyday essentials", title: "Popular medicines", tab: "tab-medicines" },
  labs: { eyebrow: "Answers, from the comfort of home", title: "Popular lab tests", tab: "tab-labs" },
  doctors: { eyebrow: "A little expert care goes a long way", title: "Meet a doctor", tab: "tab-doctors" },
};

const state = {
  service: "medicines",
  query: "",
  cart: new Map(),
  scanTimer: null,
  toastTimer: null,
  lastFocus: null,
  decodedMedicines: [],
  uploadAbortController: null,
};
const productGrid = document.querySelector("#productGrid");
const searchInput = document.querySelector("#searchInput");
const cartDrawer = document.querySelector("#cartDrawer");
const cartOverlay = document.querySelector("#cartOverlay");
const prescriptionModal = document.querySelector("#prescriptionModal");

function formatPrice(value) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

function renderProducts() {
  const query = state.query.trim().toLocaleLowerCase();
  const visible = products.filter((item) => item.category === state.service &&
    `${item.name} ${item.detail} ${item.type}`.toLocaleLowerCase().includes(query));
  const section = serviceContent[state.service];
  document.querySelector("#catalogEyebrow").textContent = query ? `Matching “${state.query.trim()}”` : section.eyebrow;
  document.querySelector("#catalogTitle").textContent = section.title;
  document.querySelector("#serviceContent").setAttribute("aria-labelledby", section.tab);
  document.querySelector("#clearSearch").hidden = !query;
  document.querySelector("#emptySearch").hidden = visible.length > 0;
  productGrid.hidden = visible.length === 0;
  productGrid.innerHTML = visible.map((item) => `
    <article class="product-card ${item.category !== "medicines" ? "service-card" : ""}">
      <div class="product-image">
        <span class="product-type">${item.type}</span>
        <span class="discount-tag">${item.discount}</span>
        <span class="product-art" aria-hidden="true">${item.art}</span>
      </div>
      <div class="product-info">
        <h4>${item.name}</h4>
        <p class="product-detail">${item.detail}</p>
        <div class="product-meta">
          <strong class="product-price">${formatPrice(item.price)}</strong>
          <span class="product-mrp">${formatPrice(item.mrp)}</span>
          <span class="rating">★ <span>${item.rating}</span></span>
        </div>
        <button class="add-button" type="button" data-add="${item.id}" aria-label="Add ${item.name} to cart">Add to Cart&nbsp; +</button>
      </div>
    </article>`).join("");
}

function totalCartQuantity() {
  return [...state.cart.values()].reduce((total, item) => total + item.quantity, 0);
}

function cartTotal() {
  return [...state.cart.values()].reduce((total, item) => {
    return total + item.quantity * (Number.isFinite(item.price) ? item.price : 0);
  }, 0);
}

function renderCart() {
  const quantity = totalCartQuantity();
  const items = [...state.cart.values()];
  const total = cartTotal();
  document.querySelector("#cartCount").textContent = quantity;
  document.querySelector("#drawerItemCount").textContent = `(${quantity})`;
  document.querySelector("#cartButton").setAttribute("aria-label", `Open cart, ${quantity} ${quantity === 1 ? "item" : "items"}`);
  document.querySelector("#cartItems").innerHTML = items.map((item) => `
    <article class="cart-item">
      <div class="cart-item-art" aria-hidden="true">${item.art}</div>
      <div class="cart-item-info">
        <h3>${escapeHtml(item.name)}</h3>
        <p>${escapeHtml(item.detailCart || item.detail)}</p>
        <div class="quantity-control" aria-label="${escapeHtml(item.name)} quantity">
          <button type="button" data-quantity="${escapeHtml(item.id)}" data-change="-1" aria-label="Decrease ${escapeHtml(item.name)} quantity">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-quantity="${escapeHtml(item.id)}" data-change="1" aria-label="Increase ${escapeHtml(item.name)} quantity">+</button>
        </div>
      </div>
      <strong class="cart-item-price">${Number.isFinite(item.price) ? formatPrice(item.price * item.quantity) : "Price not set"}</strong>
    </article>`).join("");
  document.querySelector("#cartEmpty").hidden = quantity > 0;
  document.querySelector("#cartSummary").hidden = quantity === 0;
  document.querySelector("#cartSubtotal").textContent = formatPrice(total);
  document.querySelector("#cartTotal").textContent = formatPrice(total);
  document.querySelector("#drawerLocation").textContent = document.querySelector("#currentLocation").textContent;
  document.querySelector("#cartDisclaimer").textContent = items.some((item) => !Number.isFinite(item.price))
    ? "Prescription medicine prices are not estimated and are excluded from totals. No order will be placed."
    : "Illustrative prices only. No order will be placed.";
}

function addItem(item, amount = 1) {
  const existing = state.cart.get(item.id);
  if (existing) existing.quantity += amount;
  else state.cart.set(item.id, { ...item, quantity: amount });
  renderCart();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2300);
}

function openCart() {
  closeLocationPopover();
  state.lastFocus = document.activeElement;
  cartOverlay.hidden = false;
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  requestAnimationFrame(() => {
    cartOverlay.classList.add("is-visible");
    cartDrawer.classList.add("is-open");
    document.querySelector("#closeCart").focus();
  });
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartOverlay.classList.remove("is-visible");
  window.setTimeout(() => {
    if (!cartDrawer.classList.contains("is-open")) cartOverlay.hidden = true;
  }, 240);
  if (!prescriptionModal.hidden) return;
  document.body.classList.remove("no-scroll");
  if (state.lastFocus && typeof state.lastFocus.focus === "function") state.lastFocus.focus();
}

function closeLocationPopover() {
  document.querySelector("#locationSearch").value = "";
  document.querySelectorAll("#locationOptions button").forEach((option) => { option.hidden = false; });
  document.querySelector("#locationPopover").hidden = true;
  document.querySelector("#locationButton").setAttribute("aria-expanded", "false");
}

function openPrescription() {
  closeCart();
  state.lastFocus = document.activeElement;
  prescriptionModal.hidden = false;
  document.body.classList.add("no-scroll");
  document.querySelector("#closePrescription").focus();
}

function closePrescription() {
  window.clearTimeout(state.scanTimer);
  state.uploadAbortController?.abort();
  state.uploadAbortController = null;
  prescriptionModal.hidden = true;
  document.body.classList.remove("no-scroll");
  document.querySelector("#scanPanel").hidden = true;
  document.querySelector("#uploadZone").hidden = false;
  document.querySelector("#decodedPanel").hidden = true;
  document.querySelector("#prescriptionStatus").hidden = true;
  document.querySelector("#prescriptionStatus").textContent = "";
  document.querySelector("#prescriptionFile").value = "";
  document.querySelector("#uploadTitle").textContent = "Have a prescription photo?";
  document.querySelector("#uploadDescription").textContent = "Choose a prescription image, or use the sample below.";
  if (state.lastFocus && typeof state.lastFocus.focus === "function") state.lastFocus.focus();
}

function setPrescriptionStatus(message) {
  const status = document.querySelector("#prescriptionStatus");
  status.textContent = message;
  status.hidden = !message;
}

function beginScan(title, description) {
  window.clearTimeout(state.scanTimer);
  document.querySelector("#uploadZone").hidden = true;
  document.querySelector("#decodedPanel").hidden = true;
  document.querySelector("#prescriptionStatus").hidden = true;
  document.querySelector("#scanPanel").hidden = false;
  document.querySelector("#scanPanel").setAttribute("aria-label", title);
  document.querySelector("#scanTitle").textContent = title;
  document.querySelector("#scanDescription").textContent = description;
}

function showDecoded(medicines, source) {
  state.decodedMedicines = medicines;
  document.querySelector("#scanPanel").hidden = true;
  document.querySelector("#uploadZone").hidden = true;
  document.querySelector("#decodedSource").textContent = source;
  document.querySelector("#decodedPanel").hidden = false;
  renderDecoded();
  document.querySelector("#addDecoded").focus();
}

function renderDecoded() {
  const mealOrder = ["Morning", "Afternoon", "Night"];
  document.querySelector("#decodedList").innerHTML = state.decodedMedicines.map((item) => {
    const meals = mealOrder.map((meal) => {
      const active = item.meals.includes(meal);
      return `<span class="meal-icon ${active ? "is-active" : ""}" title="${meal}">
        <span aria-hidden="true">${mealSymbols[meal]}</span>${meal}
      </span>`;
    }).join("");
    return `<article class="decoded-item">
      <div class="decoded-item-top"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.shorthand)}</span></div>
      <p class="decoded-instruction">${escapeHtml(item.instruction)}</p>
      <div class="meal-icons">${meals}<span class="meal-icon">${escapeHtml(item.food)}</span></div>
    </article>`;
  }).join("");
}

function startSampleScan() {
  setPrescriptionStatus("");
  beginScan("Reading the sample prescription", "Making the shorthand a little clearer");
  state.scanTimer = window.setTimeout(() => {
    showDecoded(sampleDecodedMedicines, "Illustrative sample translation");
  }, 1500);
}

function imageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("The selected image could not be read."));
        return;
      }
      resolve(reader.result.slice(reader.result.indexOf(",") + 1));
    };
    reader.onerror = () => reject(new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });
}

function normalizeMedicines(payload) {
  if (!payload || !Array.isArray(payload.medicines) || payload.medicines.length === 0) {
    throw new Error("No medicines could be read from this image. Try a clearer photo or the sample.");
  }

  return payload.medicines.map((medicine, index) => {
    if (!medicine || typeof medicine !== "object") {
      throw new Error("Gemini returned an incomplete medicine entry. Try a clearer photo.");
    }
    const name = typeof medicine.name === "string" ? medicine.name.trim() : "";
    const instruction = typeof medicine.plainEnglish === "string" ? medicine.plainEnglish.trim() : "";
    if (!name || !instruction) {
      throw new Error("Gemini returned an incomplete medicine entry. Try a clearer photo.");
    }

    const foodTiming = Object.hasOwn(foodLabels, medicine.mealTiming) ? medicine.mealTiming : "not_specified";
    const slug = name.toLocaleLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "medicine";
    return {
      id: `gemini-${index}-${slug}`,
      name,
      shorthand: typeof medicine.shorthand === "string" ? medicine.shorthand.trim() : "Not legible",
      instruction,
      meals: mealFields.filter(({ field }) => medicine[field] === true).map(({ label }) => label),
      food: foodLabels[foodTiming],
      art: "💊",
      price: null,
    };
  });
}

async function translateImage(file) {
  if (file.size > maxImageBytes) {
    setPrescriptionStatus("Choose an image smaller than 3 MB, then try again.");
    return;
  }

  beginScan("Reading your prescription image", "Sending it to the secure translation service");
  const controller = new AbortController();
  state.uploadAbortController = controller;

  try {
    const imageData = await imageToBase64(file);
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: imageData, mimeType: file.type }),
      signal: controller.signal,
    });

    if (state.uploadAbortController !== controller) return;
    let result;
    try {
      result = await response.json();
    } catch (error) {
      throw new Error(error.message);
    }
    if (!response.ok) {
      const errorMessage = typeof result?.error === "string"
        ? result.error
        : `Translation API returned HTTP ${response.status}.`;
      throw new Error(errorMessage);
    }

    const medicines = normalizeMedicines(result);
    if (state.uploadAbortController !== controller) return;
    showDecoded(medicines, `Extracted ${medicines.length} ${medicines.length === 1 ? "medicine" : "medicines"} · verify carefully`);
  } catch (error) {
    if (controller.signal.aborted) return;
    document.querySelector("#scanPanel").hidden = true;
    document.querySelector("#uploadZone").hidden = false;
    const message = error instanceof TypeError
      ? "Could not reach /api/translate. Run this app with Vercel locally or deploy it to Vercel."
      : error.message || "The image could not be translated. Please try again.";
    setPrescriptionStatus(message);
  } finally {
    if (state.uploadAbortController === controller) state.uploadAbortController = null;
  }
}

document.querySelector(".service-tabs").addEventListener("click", (event) => {
  const tab = event.target.closest("[data-service]");
  if (!tab) return;
  state.service = tab.dataset.service;
  document.querySelectorAll(".service-tab").forEach((button) => {
    const selected = button === tab;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  renderProducts();
});

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  renderProducts();
});

document.querySelector("#searchForm").addEventListener("submit", (event) => event.preventDefault());
document.querySelector("#searchInput").addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

document.querySelector("#clearSearch").addEventListener("click", () => {
  searchInput.value = "";
  state.query = "";
  renderProducts();
  searchInput.focus();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const item = products.find((product) => product.id === button.dataset.add);
  if (!item) return;
  addItem(item);
  showToast(`${item.name} added to your cart`);
});

document.querySelector("#cartItems").addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const item = state.cart.get(button.dataset.quantity);
  if (!item) return;
  item.quantity += Number(button.dataset.change);
  if (item.quantity <= 0) state.cart.delete(item.id);
  renderCart();
});

document.querySelector("#cartButton").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
document.querySelector("#continueShopping").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
document.querySelector("#checkoutButton").addEventListener("click", () => showToast("Checkout is a demo — no order has been placed."));

document.querySelector("#locationButton").addEventListener("click", () => {
  const popover = document.querySelector("#locationPopover");
  const expanded = document.querySelector("#locationButton").getAttribute("aria-expanded") === "true";
  popover.hidden = expanded;
  document.querySelector("#locationButton").setAttribute("aria-expanded", String(!expanded));
  if (!expanded) document.querySelector("#locationSearch").focus();
});

document.querySelector("#locationSearch").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLocaleLowerCase();
  document.querySelectorAll("#locationOptions button").forEach((option) => {
    option.hidden = !option.dataset.location.toLocaleLowerCase().includes(query);
  });
});

document.querySelector("#locationOptions").addEventListener("click", (event) => {
  const option = event.target.closest("[data-location]");
  if (!option) return;
  document.querySelector("#currentLocation").textContent = option.dataset.location;
  renderCart();
  closeLocationPopover();
});

document.addEventListener("click", (event) => {
  const location = document.querySelector(".header-location");
  if (!location.contains(event.target)) closeLocationPopover();
});

document.querySelector("#openPrescription").addEventListener("click", openPrescription);
document.querySelector("#closePrescription").addEventListener("click", closePrescription);
prescriptionModal.addEventListener("click", (event) => {
  if (event.target === prescriptionModal) closePrescription();
});
document.querySelector("#trySample").addEventListener("click", () => startSampleScan());
document.querySelector("#prescriptionFile").addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!allowedImageTypes.has(file.type.toLowerCase())) {
    setPrescriptionStatus("Choose a JPEG, PNG, WebP, HEIC, or HEIF image.");
    event.target.value = "";
    return;
  }
  setPrescriptionStatus("");
  document.querySelector("#uploadTitle").textContent = file.name;
  document.querySelector("#uploadDescription").textContent = "The image is being sent to the secure serverless translator.";
  translateImage(file);
});

document.querySelector("#addDecoded").addEventListener("click", () => {
  state.decodedMedicines.forEach((item) => addItem({
    id: item.id,
    category: "medicines",
    name: item.name,
    detail: "Decoded prescription · Verify before use",
    detailCart: `AI read: ${item.shorthand}`,
    price: item.price,
    art: item.art,
  }));
  closePrescription();
  openCart();
  showToast("Decoded medicines added. Please verify every instruction.");
});

document.querySelector("#prescriptionFile").addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePrescription();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!prescriptionModal.hidden) closePrescription();
    else if (cartDrawer.classList.contains("is-open")) closeCart();
    else closeLocationPopover();
  }
});

renderProducts();
renderCart();
