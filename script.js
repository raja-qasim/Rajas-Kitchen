"use strict";

// Menu prices are editable examples in Pakistani rupees. Each id matches an image file.
const menu = [
  { id: "chicken-karahi", name: "Chicken Karahi", category: "Mains", price: 1250,
    description: "Chicken cooked in fresh tomatoes with ginger, green chillies and coriander." },
  { id: "seekh-kebab", name: "Beef Seekh Kebab", category: "Grill", price: 890,
    description: "Charcoal-grilled minced beef skewers with red onion and mint chutney." },
  { id: "butter-chicken", name: "Butter Chicken", category: "Mains", price: 1090,
    description: "Boneless chicken in a silky tomato sauce with butter and cream." },
  { id: "dum-biryani", name: "Chicken Dum Biryani", category: "Mains", price: 850,
    description: "Spiced chicken layered with fragrant basmati rice, fried onions and mint." },
  { id: "samosa", name: "Aloo Samosas", category: "Starters", price: 320,
    description: "Crisp pastry filled with spiced potatoes, served with green chutney." },
  { id: "chicken-tikka", name: "Chicken Tikka", category: "Grill", price: 790,
    description: "Yoghurt-marinated chicken with a smoky char and a squeeze of lemon." },
  { id: "gulab-jamun", name: "Gulab Jamun", category: "Desserts", price: 350,
    description: "Warm milk dumplings in cardamom syrup with crushed pistachios." },
  { id: "mango-lassi", name: "Mango Lassi", category: "Drinks", price: 390,
    description: "Sweet mango blended with chilled yoghurt and a touch of cardamom." },
  { id: "garlic-naan", name: "Garlic Naan", category: "Starters", price: 180,
    description: "Tandoor-baked flatbread brushed with garlic butter and fresh coriander." },
  { id: "palak-paneer", name: "Palak Paneer", category: "Mains", price: 790,
    description: "Golden paneer cubes in spiced spinach with ginger and a swirl of cream." },
  { id: "mint-lime", name: "Mint Lime Cooler", category: "Drinks", price: 290,
    description: "Fresh lime, crushed mint and sparkling water poured over ice." },
  { id: "kheer", name: "Pistachio Kheer", category: "Desserts", price: 370,
    description: "Rice slow-cooked in milk and finished with almonds, pistachios and rose petals." },
  { id: "bruschetta", name: "Tomato Bruschetta", category: "Starters", price: 480,
    description: "Toasted bread topped with fresh tomatoes, basil, garlic and olive oil." },
  { id: "salmon", name: "Grilled Salmon", category: "Grill", price: 2190,
    description: "Fresh salmon fillet with lemon butter sauce and seasonal vegetables." },
  { id: "steak", name: "Herb-Crusted Steak", category: "Grill", price: 2490,
    description: "Beef steak with a pepper and herb crust, served with roasted potatoes." },
  { id: "lava-cake", name: "Chocolate Lava Cake", category: "Desserts", price: 540,
    description: "Warm chocolate cake with a molten centre, served with vanilla ice cream." }
];

const photos = [
  ["dining-room", "The dining room"], ["garlic-naan", "Fresh garlic naan"],
  ["chef", "In the kitchen"], ["chicken-tikka", "Chicken tikka"], ["kheer", "Pistachio kheer"]
];

// Sample reviews from the original restaurant page.
const reviews = [
  ["Sarah Johnson", "The food was absolutely incredible! Every dish was full of flavor and beautifully presented. The service was exceptional too. We'll definitely be back!"],
  ["Michael Chen", "Great atmosphere and delicious food. The steak was cooked perfectly. The only reason for 4 stars is the wait time was a bit long, but worth it!"],
  ["Emily Rodriguez", "We celebrated our anniversary here and it was perfect! The staff went above and beyond to make our evening special. The chocolate lava cake is a must-try!"]
];

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const money = amount => "Rs. " + amount.toLocaleString("en-US");
const icon = id => '<svg class="icon" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
const dishById = id => menu.find(dish => dish.id === id);
const picture = id => "images/" + id + ".webp";

let activeFilter = "All";
let expanded = false;
let galleryIndex = 0;
let draftSource;
let toastTimer;

$("#year").textContent = new Date().getFullYear();

// Navigation and keyboard support.
function setNavigation(open) {
  $("#navigation").classList.toggle("open", open);
  const toggle = $("#nav-toggle");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  toggle.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-menu");
}
$("#nav-toggle").addEventListener("click", () => setNavigation(!$("#navigation").classList.contains("open")));
document.addEventListener("click", event => {
  if (!event.composedPath().includes($("#nav-toggle")) && $("#navigation").classList.contains("open")) setNavigation(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && $("#navigation").classList.contains("open")) {
    setNavigation(false);
    $("#nav-toggle").focus();
  }
});
window.matchMedia("(max-width: 55rem)").addEventListener("change", () => setNavigation(false));

const links = $$("#navigation a");
const sections = links.map(link => $(link.hash));
function highlightNavigation() {
  let active = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.32) active = index;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) active = links.length - 1;
  links.forEach((link, index) => {
    if (index === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", highlightNavigation, { passive: true });
window.addEventListener("resize", highlightNavigation);

// Native dialogs close on Escape, on the close button, or outside the panel.
function showPanel(id) {
  const panel = document.getElementById(id);
  if (id === "bag") renderBag();
  if (id === "booking") prepareDate();
  panel.showModal();
  panel.scrollTop = 0;
}
$$("[data-open]").forEach(button => button.addEventListener("click", () => showPanel(button.dataset.open)));
$$("[data-close]").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
$$("dialog").forEach(panel => panel.addEventListener("click", event => {
  if (event.target !== panel) return;
  const area = panel.getBoundingClientRect();
  if (event.clientX < area.left || event.clientX > area.right ||
      event.clientY < area.top || event.clientY > area.bottom) panel.close();
}));

function notify(text) {
  const toast = $("#toast");
  window.clearTimeout(toastTimer);
  toast.textContent = text;
  toast.classList.add("visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 1850);
}

// The bag is stored on this device only. Private browsing may disable localStorage.
const storageKey = "rajas-kitchen-bag-v1";
const bag = new Map();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
  for (const { id } of menu) {
    if (Number.isInteger(saved[id]) && saved[id] > 0 && saved[id] <= 99) bag.set(id, saved[id]);
  }
} catch { /* Keep the bag in memory. */ }

function quantityButtons(item) {
  const qty = bag.get(item.id) || 0;
  if (!qty) {
    return `<button class="icon-btn add-btn" data-change="1" data-id="${item.id}" aria-label="Add ${item.name} to bag">${icon("plus")}</button>`;
  }
  return `<div class="stepper" role="group" aria-label="${item.name} quantity">
    <button class="icon-btn" data-change="-1" data-id="${item.id}" aria-label="Decrease ${item.name}">${icon("minus")}</button>
    <span aria-live="polite">${qty}</span>
    <button class="icon-btn" data-change="1" data-id="${item.id}" aria-label="Increase ${item.name}" ${qty >= 99 ? "disabled" : ""}>${icon("plus")}</button>
  </div>`;
}

function updateCounter() {
  const count = [...bag.values()].reduce((total, value) => total + value, 0);
  $("#count").hidden = count === 0;
  $("#count").textContent = count;
  $(".bag-toggle").setAttribute("aria-label", "Open food bag, " + count + (count === 1 ? " item" : " items"));
}
function changeQuantity(id, change) {
  const item = dishById(id);
  const quantity = (bag.get(id) || 0) + change;
  if (quantity > 99) return notify("Maximum of 99 per dish");
  if (quantity > 0) bag.set(id, quantity);
  else bag.delete(id);
  try { localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(bag))); }
  catch { /* Private storage unavailable. */ }
  const tools = $("#qty-" + id);
  if (tools) tools.innerHTML = quantityButtons(item);
  updateCounter();
  if ($("#bag").open) renderBag();
  else notify(item.name + (quantity > 0 ? " in bag · " + quantity : " removed"));
}

function totalPrice() {
  return [...bag].reduce((total, [id, qty]) => total + dishById(id).price * qty, 0);
}
function renderBag() {
  $("#empty-bag").hidden = bag.size > 0;
  $("#bag-filled").hidden = !bag.size;
  $("#bag-items").innerHTML = [...bag].map(([id, qty]) => {
    const item = dishById(id);
    return `<div class="row-item"><img src="${picture(id)}" alt=""><p>${item.name}<small>${money(qty * item.price)}</small></p>${quantityButtons(item)}</div>`;
  }).join("");
  $("#subtotal").textContent = money(totalPrice());
}
document.addEventListener("click", event => {
  const button = event.target.closest("[data-change]");
  if (!button) return;
  const { id, change } = button.dataset;
  const container = $("#bag").open ? $("#bag") : $("#dishes");
  const focused = document.activeElement === button;
  changeQuantity(id, Number(change));
  if (focused) {
    const replacement = container.querySelector(`[data-id="${id}"][data-change="${change}"]:enabled`)
      || container.querySelector(`[data-id="${id}"]:enabled`) || container.querySelector("[data-change]") || $("#empty-bag a");
    replacement.focus({ preventScroll: true });
  }
});
function downloadText(filename, contents) {
  const url = URL.createObjectURL(new Blob([contents], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}
$("#save-order").addEventListener("click", () => {
  const lines = [...bag].map(([id, qty]) => {
    const item = dishById(id);
    return qty + " × " + item.name + " — " + money(qty * item.price);
  });
  downloadText("Rajas-Kitchen-order.txt", ["Raja’s Kitchen — Order list", "", ...lines, "", "Subtotal " + money(totalPrice()), "Draft only. No order or payment has been submitted."].join("\n"));
});

// Display filters, keyword search and dish details.
function renderMenu() {
  const term = $("#search").value.trim().toLowerCase();
  const matches = menu.filter(item => {
    const categoryMatches = activeFilter === "All" || item.category === activeFilter;
    return categoryMatches && (item.name + " " + item.description).toLowerCase().includes(term);
  });
  const limit = activeFilter === "All" && !term ? 8 : menu.length;
  const shown = expanded ? matches : matches.slice(0, limit);
  $("#dishes").innerHTML = shown.map(item => `
    <article class="card">
      <button class="food-photo" data-dish="${item.id}" aria-label="View ${item.name}">
        <img src="${picture(item.id)}" alt="${item.name}" loading="lazy">
      </button>
      <h3><button data-dish="${item.id}">${item.name}</button></h3>
      <p>${item.description}</p>
      <div class="card-bottom"><strong>${money(item.price)}</strong><div id="qty-${item.id}">${quantityButtons(item)}</div></div>
    </article>`).join("");
  $("#menu-status").textContent = "Showing " + shown.length + " of " + matches.length + " dishes";
  $("#no-results").hidden = matches.length !== 0;
  $("#more").hidden = matches.length <= limit;
  $("#more").textContent = expanded ? "Show fewer dishes" : "View all " + matches.length + " dishes";
  $("#more").setAttribute("aria-expanded", String(expanded));
  $$("#filters button").forEach(btn => btn.setAttribute("aria-pressed", String(activeFilter === btn.dataset.category)));
}
$("#filters").addEventListener("click", event => {
  const choice = event.target.closest("[data-category]");
  if (!choice) return;
  activeFilter = choice.dataset.category;
  expanded = false;
  renderMenu();
});
$("#more").addEventListener("click", () => {
  expanded = !expanded;
  renderMenu();
  if (expanded) {
    const next = $$(".food-photo")[8];
    if (next) {
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: "center" });
    }
  } else $("#menu").scrollIntoView();
});
function toggleSearch(open) {
  $("#search-panel").hidden = !open;
  $("#search-btn").setAttribute("aria-expanded", String(open));
  if (open) $("#search").focus();
  else {
    $("#search").value = "";
    renderMenu();
    $("#search-btn").focus();
  }
}
$("#search-btn").addEventListener("click", () => toggleSearch($("#search-panel").hidden));
$("#search-close").addEventListener("click", () => toggleSearch(false));
$("#search").addEventListener("input", () => { expanded = false; renderMenu(); });
$("#search").addEventListener("keydown", event => {
  if (event.key === "Escape") toggleSearch(false);
});
$("#reset").addEventListener("click", () => {
  activeFilter = "All";
  expanded = false;
  toggleSearch(false);
});
$("#dishes").addEventListener("click", event => {
  const button = event.target.closest("[data-dish]");
  if (!button) return;
  const item = dishById(button.dataset.dish);
  $("#dish-name").textContent = item.name;
  $("#dish-category").textContent = item.category;
  $("#dish-photo").src = picture(item.id);
  $("#dish-photo").alt = item.name;
  $("#dish-detail").textContent = item.description;
  $("#dish-add").textContent = "Add to bag · " + money(item.price);
  $("#dish-add").onclick = () => {
    $("#dish").close();
    changeQuantity(item.id, 1);
  };
  showPanel("dish");
});

// Gallery and original guest quotes.
$("#photos").innerHTML = photos.map(([id, label], i) => `
  <button class="photo" data-photo="${i}" aria-label="Enlarge ${label}">
    <img src="${picture(id)}" alt="${label}" loading="lazy"><span>${icon("zoom")}</span>
  </button>`).join("");
function selectPhoto(index) {
  galleryIndex = (index + photos.length) % photos.length;
  const [id, label] = photos[galleryIndex];
  $("#large-photo").src = picture(id);
  $("#large-photo").alt = label;
  $("#caption").textContent = label;
}
$$("[data-photo]").forEach(button => button.addEventListener("click", () => {
  selectPhoto(Number(button.dataset.photo));
  showPanel("lightbox");
}));
$("#prev").onclick = () => selectPhoto(galleryIndex - 1);
$("#next").onclick = () => selectPhoto(galleryIndex + 1);
$("#lightbox").addEventListener("keydown", event => {
  if (event.key === "ArrowRight") selectPhoto(galleryIndex + 1);
  if (event.key === "ArrowLeft") selectPhoto(galleryIndex - 1);
});
$("#review-tabs").innerHTML = reviews.map(([author]) => `<button aria-label="Review by ${author}"></button>`).join("");
function showReview(index) {
  $("#quote").textContent = "“" + reviews[index][1] + "”";
  $("#author").textContent = reviews[index][0];
  $$("#review-tabs button").forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
}
$$("#review-tabs button").forEach((button, i) => button.addEventListener("click", () => showReview(i)));

// Use local calendar dates. Offer half-hour slots until thirty minutes before closing.
function localDay(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, "0")).join("-");
}
function timeSlots(value) {
  const date = new Date(value + "T00:00:00");
  const weekend = [0, 6].includes(date.getDay());
  const times = [];
  for (let mins = (weekend ? 10 : 11) * 60; mins < (weekend ? 23 : 22) * 60; mins += 30) {
    const slot = new Date(date);
    slot.setMinutes(mins);
    if (slot > new Date()) times.push(slot.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }));
  }
  return times;
}
function refreshTimes() {
  const oldTime = $("#time").value;
  const slots = timeSlots($("#date").value);
  $("#time").replaceChildren(...slots.map(time => new Option(time, time)));
  if (slots.includes(oldTime)) $("#time").value = oldTime;
  else if (slots.includes("7:00 PM")) $("#time").value = "7:00 PM";
  $("#date").setCustomValidity(slots.length ? "" : "Choose a date with remaining service hours.");
  if (!slots.length) $("#time").add(new Option("No times", ""));
}
function prepareDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  $("#date").min = localDay(new Date());
  if (!$("#date").value || $("#date").value < $("#date").min) $("#date").value = localDay(tomorrow);
  refreshTimes();
}
$("#date").addEventListener("change", refreshTimes);
for (let i = 1; i <= 12; i++) $("#guests").add(new Option(i + (i === 1 ? " guest" : " guests"), String(i)));
$("#guests").value = "2";

// Forms prepare a private draft only, with no server or misleading success alert.
function showDraft(source, title, text) {
  draftSource = source;
  $("#" + source).close();
  $("#draft-title").textContent = title;
  $("#draft-body").textContent = text;
  showPanel("draft");
}
$("#reserve").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const day = data.get("date");
  if (!timeSlots(day).includes(data.get("time"))) {
    refreshTimes();
    $("#date").setCustomValidity("Select a future time to continue.");
    $("#date").reportValidity();
    $("#date").setCustomValidity("");
    return;
  }
  const date = new Date(day + "T00:00:00").toLocaleDateString("en-GB", { dateStyle: "full" });
  const guests = data.get("guests");
  const text = "Hello Raja’s Kitchen,\n\nI’d like to request a table for " + guests + (guests === "1" ? " guest" : " guests")
    + " on " + date + " at " + data.get("time") + ".\n\nName: " + data.get("name").trim()
    + (data.get("notes").trim() ? "\nRequest: " + data.get("notes").trim() : "") + "\n\nPlease confirm availability.";
  showDraft("booking", "Table request", text);
});
$("#message").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const body = data.get("body").trim();
  if (!body) {
    event.currentTarget.elements.body.value = "";
    event.currentTarget.reportValidity();
    return;
  }
  showDraft("contact-form", "Your message", data.get("subject").trim() + "\n\n" + body + "\n\n" + data.get("name").trim() + "\n" + data.get("email"));
});
$("#save-draft").addEventListener("click", () => downloadText("Rajas-Kitchen-" + draftSource + ".txt", $("#draft-body").textContent));
$("#edit-draft").addEventListener("click", () => {
  $("#draft").close();
  showPanel(draftSource);
});

updateCounter();
renderMenu();
showReview(0);
highlightNavigation();
