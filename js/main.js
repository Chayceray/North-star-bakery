/* =========================================================
   North Star Bakery - main.js
   1. Data (arrays and objects)
   2. Storage helpers (localStorage)
   3. Favorites feature (Products page)
   4. Pre-order helper + form validation (Contact page)
   ========================================================= */

/* ---------- 1. Data ---------- */

// Every product the bakery sells. The ids match data-product attributes in products.html.
const PRODUCTS = [
  { id: "sourdough", name: "Sourdough Loaf", category: "Breads", price: "$7 to $9" },
  { id: "wheat-loaf", name: "Whole Wheat Sandwich Loaf", category: "Breads", price: "$6 to $8" },
  { id: "baguette", name: "Baguette", category: "Breads", price: "$4 to $5" },
  { id: "croissant", name: "Butter Croissant", category: "Pastries", price: "$3 to $4" },
  { id: "danish", name: "Seasonal Fruit Danish", category: "Pastries", price: "$4 to $5" },
  { id: "cinnamon-roll", name: "Cinnamon Roll", category: "Pastries", price: "$4 to $6" },
  { id: "layer-cake", name: "Classic Layer Cake", category: "Cakes", price: "$35 to $55" },
  { id: "event-cake", name: "Custom Event Cake", category: "Cakes", price: "$60 to $150" },
  { id: "mini-cakes", name: "Mini Cakes and Cupcakes", category: "Cakes", price: "$15 to $40" }
];

// Names of the keys used in localStorage.
const STORAGE_KEYS = {
  favorites: "nsb-favorites",
  customer: "nsb-customer"
};

// Bakery rules used when checking a pickup date.
const PICKUP_RULES = {
  closedDays: [1], // 0 = Sunday, 1 = Monday ... the bakery is closed on Mondays
  maxDaysAhead: 60
};

/* ---------- 2. Storage helpers ---------- */

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback; // storage blocked or data unreadable
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage is unavailable (for example, private mode limits); the page still works.
  }
}

function getFavorites() {
  return loadFromStorage(STORAGE_KEYS.favorites, []);
}

function setFavorites(favoriteIds) {
  saveToStorage(STORAGE_KEYS.favorites, favoriteIds);
}

function findProduct(id) {
  return PRODUCTS.find(function (product) {
    return product.id === id;
  });
}

/* ---------- 3. Favorites feature (Products page) ---------- */

function isFavorite(id) {
  return getFavorites().includes(id);
}

function toggleFavorite(id) {
  let favorites = getFavorites();
  if (favorites.includes(id)) {
    favorites = favorites.filter(function (favId) {
      return favId !== id;
    });
  } else {
    favorites.push(id);
  }
  setFavorites(favorites);
  refreshFavoritesUI();
}

function updateFavoriteButton(button) {
  const id = button.dataset.product;
  const product = findProduct(id);
  const saved = isFavorite(id);
  button.textContent = saved ? "★ Saved" : "☆ Save";
  button.setAttribute("aria-pressed", String(saved));
  button.setAttribute("aria-label", (saved ? "Remove " : "Save ") + product.name + (saved ? " from favorites" : " to favorites"));
}

function addFavoriteButtons() {
  const items = document.querySelectorAll("li[data-product]");
  items.forEach(function (item) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "fav-button";
    button.dataset.product = item.dataset.product;
    button.addEventListener("click", function () {
      toggleFavorite(button.dataset.product);
    });
    item.appendChild(button);
  });
}

function renderFavoritesList() {
  const list = document.getElementById("favorites-list");
  const count = document.getElementById("favorites-count");
  const actions = document.getElementById("favorites-actions");
  if (!list) {
    return;
  }

  const favorites = getFavorites().map(findProduct).filter(Boolean);
  list.innerHTML = "";

  if (favorites.length === 0) {
    count.textContent = "You haven't saved any favorites yet. Tap ☆ Save next to any item above.";
    actions.hidden = true;
    return;
  }

  count.textContent = "You have " + favorites.length + (favorites.length === 1 ? " favorite" : " favorites") + " saved.";
  actions.hidden = false;

  favorites.forEach(function (product) {
    const li = document.createElement("li");
    li.innerHTML = "<span><strong>" + product.name + "</strong> (" + product.category + ", " + product.price + ")</span>";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove " + product.name + " from favorites");
    remove.addEventListener("click", function () {
      toggleFavorite(product.id);
    });

    li.appendChild(remove);
    list.appendChild(li);
  });
}

function refreshFavoritesUI() {
  document.querySelectorAll(".fav-button").forEach(updateFavoriteButton);
  renderFavoritesList();
}

function initFavorites() {
  if (!document.getElementById("favorites")) {
    return; // not on the Products page
  }
  addFavoriteButtons();

  document.getElementById("clear-favorites").addEventListener("click", function () {
    setFavorites([]);
    refreshFavoritesUI();
  });

  refreshFavoritesUI();
}

/* ---------- 4. Contact page: pre-order helper + validation ---------- */

function buildFavoritesText(favoriteIds) {
  return favoriteIds
    .map(findProduct)
    .filter(Boolean)
    .map(function (product) {
      return "1 x " + product.name;
    })
    .join("\n");
}

function initFavoritesHelper() {
  const helper = document.getElementById("favorites-helper");
  if (!helper) {
    return;
  }
  const favorites = getFavorites();
  if (favorites.length === 0) {
    return; // nothing saved, keep the helper hidden
  }

  helper.hidden = false;
  document.getElementById("helper-count").textContent =
    "You have " + favorites.length + (favorites.length === 1 ? " favorite" : " favorites") + " saved on the Products page.";

  document.getElementById("use-favorites").addEventListener("click", function () {
    const details = document.getElementById("item-details");
    const requestType = document.getElementById("request-type");
    const text = buildFavoritesText(getFavorites());
    details.value = details.value.trim() ? details.value.trim() + "\n" + text : text;
    if (!requestType.value) {
      requestType.value = "preorder";
    }
    details.focus();
    validateField("item-details");
  });
}

function prefillCustomer() {
  const customer = loadFromStorage(STORAGE_KEYS.customer, null);
  if (!customer) {
    return;
  }
  document.getElementById("name").value = customer.name || "";
  document.getElementById("email").value = customer.email || "";
  document.getElementById("welcome-back").textContent = "Welcome back, " + customer.name + "! We filled in your contact details.";
}

function parseDateInput(value) {
  const parts = value.split("-").map(Number); // "YYYY-MM-DD"
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function checkPickupDate(value, requestType) {
  if (!value) {
    return requestType === "preorder" ? "Please choose a pickup date for your pre-order." : "";
  }
  const pickup = parseDateInput(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const latest = new Date(today);
  latest.setDate(latest.getDate() + PICKUP_RULES.maxDaysAhead);

  if (pickup <= today) {
    return "Please choose a date after today so we have time to bake your order.";
  }
  if (pickup > latest) {
    return "We take pre-orders up to " + PICKUP_RULES.maxDaysAhead + " days ahead. Please choose an earlier date.";
  }
  if (PICKUP_RULES.closedDays.includes(pickup.getDay())) {
    return "We're closed on Mondays. Please choose Tuesday through Sunday.";
  }
  return "";
}

// One small function per field. Each returns an error message, or "" when the value is valid.
const VALIDATORS = {
  "name": function (value) {
    if (!value) return "Please enter your name.";
    if (value.length < 2) return "Your name needs at least 2 characters.";
    return "";
  },
  "email": function (value) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!value) return "Please enter your email so we can confirm your request.";
    if (!emailPattern.test(value)) return "Please enter a valid email, like name@example.com.";
    return "";
  },
  "request-type": function (value) {
    return value ? "" : "Please choose a request type.";
  },
  "pickup-date": function (value) {
    return checkPickupDate(value, document.getElementById("request-type").value);
  },
  "item-details": function (value) {
    if (!value) return "Please tell us what you'd like to order or ask about.";
    if (value.length < 10) return "Please add a little more detail (at least 10 characters).";
    if (value.length > 500) return "Please keep item details under 500 characters.";
    return "";
  }
};

function showError(field, message) {
  const errorBox = document.getElementById(field.id + "-error");
  errorBox.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
  field.classList.toggle("field-invalid", Boolean(message));
}

function validateField(id) {
  const field = document.getElementById(id);
  const message = VALIDATORS[id](field.value.trim());
  showError(field, message);
  return message === "";
}

function validateForm() {
  let firstInvalid = null;
  Object.keys(VALIDATORS).forEach(function (id) {
    if (!validateField(id) && !firstInvalid) {
      firstInvalid = document.getElementById(id);
    }
  });
  if (firstInvalid) {
    firstInvalid.focus();
  }
  return firstInvalid === null;
}

function handleSubmit(event) {
  event.preventDefault(); // this demo site has no server, so we never leave the page
  const status = document.getElementById("form-status");

  if (!validateForm()) {
    status.textContent = "Please fix the highlighted fields and try again.";
    status.className = "form-status form-status-error";
    return;
  }

  const name = document.getElementById("name").value.trim();
  saveToStorage(STORAGE_KEYS.customer, {
    name: name,
    email: document.getElementById("email").value.trim()
  });

  status.textContent = "Thank you, " + name + "! Your request is ready. We'll reply by email to confirm your pickup.";
  status.className = "form-status form-status-success";
}

function handleReset() {
  Object.keys(VALIDATORS).forEach(function (id) {
    showError(document.getElementById(id), "");
  });
  document.getElementById("form-status").textContent = "";
}

function initContactForm() {
  const form = document.getElementById("preorder-form");
  if (!form) {
    return; // not on the Contact page
  }

  form.setAttribute("novalidate", ""); // JavaScript shows its own messages instead of the browser's
  prefillCustomer();
  initFavoritesHelper();

  // Re-check a field as soon as the user leaves it or fixes it.
  Object.keys(VALIDATORS).forEach(function (id) {
    const field = document.getElementById(id);
    field.addEventListener("blur", function () {
      validateField(id);
    });
    field.addEventListener("input", function () {
      if (field.getAttribute("aria-invalid") === "true") {
        validateField(id);
      }
    });
  });

  // Changing the request type changes whether a pickup date is required.
  document.getElementById("request-type").addEventListener("change", function () {
    validateField("pickup-date");
  });

  form.addEventListener("submit", handleSubmit);
  form.addEventListener("reset", handleReset);
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", function () {
  initFavorites();
  initContactForm();
});
