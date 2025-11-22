// =========================
// PRODUCT DATA
// =========================
const PRODUCTS = [
  {id: 'p1', title: 'Wedding 4x6 Album', price: 80, img: 'assets/port1.jpg', desc: 'Premium wedding album'},
  {id: 'p2', title: 'Portrait Session (1 hour)', price: 120, img: 'assets/port2.jpg', desc: 'Studio or on-location portrait'},
  {id: 'p3', title: 'Event Coverage (4 hrs)', price: 300, img: 'assets/port3.jpg', desc: 'Corporate or social events'},
  {id: 'p4', title: 'Print - City Nights 12x18', price: 150, img: 'assets/port4.webp', desc: 'Limited edition print'}
];

// =========================
// USER SYSTEM
// =========================
function getLoggedUser() {
  return localStorage.getItem("kd_logged_in");
}

function getUsers() {
  return JSON.parse(localStorage.getItem("kd_users") || "{}");
}


// =========================
// CART SYSTEM
// =========================
function getCart() {
  return JSON.parse(localStorage.getItem('kd_cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('kd_cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('#cart-count').forEach(el => el.textContent = count);
}


// =========================
// ADD-TO-CART (BLOCK IF NOT LOGGED IN)
// =========================
document.addEventListener('click', function (e) {
  const id = e.target.getAttribute('data-id');
  if (!id) return;

  const user = getLoggedUser();
  if (!user) {
    alert("You must login before adding items to your cart.");
    window.location.href = "login.html";
    return;
  }

  const product = PRODUCTS.find(p => p.id === id);
  const cart = getCart();

  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id: product.id, title: product.title, price: product.price, qty: 1 });

  saveCart(cart);
  alert("Item added to cart!");
});


// =========================
// FEATURED & PRODUCT GRID
// =========================
function renderFeatured() {
  const featured = document.getElementById('featured');
  if (!featured) return;

  featured.innerHTML = '';
  PRODUCTS.slice(0,3).forEach(p => {
    featured.innerHTML += `
      <div class="card">
        <img src="${p.img}">
        <div style="padding:.7rem">
          <h3>${p.title}</h3>
          <p class="muted">$${p.price}</p>
          <button class="btn" data-id="${p.id}">Add to cart</button>
        </div>
      </div>`;
  });
}

function renderProductsGrid() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  grid.innerHTML = '';
  PRODUCTS.forEach(p => {
    grid.innerHTML += `
      <div class="card">
        <img src="${p.img}">
        <div style="padding:1rem">
          <h3>${p.title}</h3>
          <p class="muted">${p.desc}</p>
          <p><strong>$${p.price}</strong></p>
          <button class="btn" data-id="${p.id}">Add to cart</button>
        </div>
      </div>`;
  });
}


// =========================
// CART PAGE
// =========================
function renderCartPage() {
  const area = document.getElementById('cart-contents');
  if (!area) return;

  const cart = getCart();
  if (cart.length === 0) {
    area.innerHTML = '<p>Your cart is empty.</p>';
    return;
  }

  area.innerHTML = '';
  cart.forEach(item => {
    area.innerHTML += `
      <div class="cart-row">
        <div>${item.title}</div>
        <div>$${item.price.toFixed(2)}</div>
        <div><input type="number" min="1" value="${item.qty}" class="qty-input" data-id="${item.id}"></div>
        <div>$${(item.price * item.qty).toFixed(2)}</div>
      </div>`;
  });

  // SUMMARY
  const subtotal = cart.reduce((s,i) => s + i.price*i.qty, 0);
  const discount = subtotal > 200 ? subtotal * 0.05 : 0;
  const tax = (subtotal - discount) * 0.1;
  const total = subtotal - discount + tax;

  area.innerHTML += `
    <div style="margin-top:1rem">
      <p>Subtotal: $${subtotal.toFixed(2)}</p>
      <p>Discount: $${discount.toFixed(2)}</p>
      <p>Tax (10%): $${tax.toFixed(2)}</p>
      <h3>Total: $${total.toFixed(2)}</h3>
    </div>
  `;

  // Update qty
  document.querySelectorAll('.qty-input').forEach(input => {
    input.addEventListener('change', e => {
      const id = e.target.dataset.id;
      const cart = getCart();
      const item = cart.find(i => i.id === id);
      item.qty = parseInt(e.target.value) || 1;
      saveCart(cart);
      renderCartPage();
    });
  });
}


// =========================
// CLEAR CART
// =========================
const clearBtn = document.getElementById("clear-cart");
if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    localStorage.removeItem("kd_cart");
    updateCartCount();
    renderCartPage();
  });
}


// =========================
// CHECKOUT ACCESS BLOCKER
// =========================
if (window.location.pathname.includes("checkout.html")) {
  if (!getLoggedUser()) {
    alert("Please login before checking out.");
    window.location.href = "login.html";
  }
}


// =========================
// CHECKOUT SUMMARY
// =========================
function renderCheckout() {
  const area = document.getElementById('checkout-summary');
  if (!area) return;

  const cart = getCart();

  if (cart.length === 0) {
    area.innerHTML = `<p>Your cart is empty.</p>`;
    return;
  }

  const subtotal = cart.reduce((s,i)=>s+i.price*i.qty,0);
  const discount = subtotal > 200 ? subtotal*0.05 : 0;
  const tax = (subtotal-discount)*0.1;
  const total = subtotal-discount+tax;

  area.innerHTML = `
    <h2>Order Summary</h2>
    <p>Items: ${cart.length}</p>
    <p>Subtotal: $${subtotal.toFixed(2)}</p>
    <p>Discount: $${discount.toFixed(2)}</p>
    <p>Tax: $${tax.toFixed(2)}</p>
    <h3>Total: $${total.toFixed(2)}</h3>
  `;

  document.getElementById('ship-amount').value = total.toFixed(2);
}


// =========================
// INVOICE GENERATOR
// =========================
const confirmbtn = document.getElementById('confirm-btn');
if (confirmbtn) {
  confirmbtn.addEventListener('click', () => {

    const name = document.getElementById('ship-name').value;
    const address = document.getElementById('ship-address').value;

    const cart = getCart();
    const subtotal = cart.reduce((s,i)=>s+i.price*i.qty,0);
    const discount = subtotal>200 ? subtotal*0.05 : 0;
    const tax = (subtotal-discount)*0.1;
    const total = subtotal-discount+tax;

    const invoice = {
      number: "INV-" + Math.floor(Math.random()*90000+10000),
      date: new Date().toLocaleDateString(),
      name, address,
      total: total.toFixed(2),
      items: cart
    };

    // Save invoice history
    let hist = JSON.parse(localStorage.getItem("kd_invoice_hist") || "[]");
    hist.push(invoice);
    localStorage.setItem("kd_invoice_hist", JSON.stringify(hist));

    localStorage.setItem("kd_invoice", JSON.stringify(invoice));
    localStorage.removeItem("kd_cart");

    window.location.href = "invoice.html";
  });
}


// =========================
// ACCOUNT PAGE
// =========================
function loadAccountPage() {
  const user = getLoggedUser();
  const users = getUsers();

  const uBox = document.getElementById("acc-username");
  if (!uBox) return;

  if (!user || !users[user]) {
    alert("You must be logged in to view your account.");
    window.location.href = "login.html";
    return;
  }

  document.getElementById("acc-username").textContent = user;
  document.getElementById("acc-fullname").textContent = users[user].fullname;
  document.getElementById("acc-email").textContent = users[user].email;

  // Load invoices
  const hist = JSON.parse(localStorage.getItem("kd_invoice_hist") || "[]");
  const box = document.getElementById("acc-orders");

  if (hist.length === 0) {
    box.innerHTML = `<p class="muted">No past invoices found.</p>`;
    return;
  }

  box.innerHTML = "";
  hist.reverse().forEach(inv => {
    box.innerHTML += `
      <div class="invoice-item">
        <strong>${inv.number}</strong><br>
        Date: ${inv.date}<br>
        Total: $${inv.total}
      </div>
    `;
  });
}


// =========================
// LOGOUT BUTTON
// =========================
const logoutBtn = document.getElementById("logout-btn");
const logout2 = document.getElementById("logout2");

function doLogout() {
  localStorage.removeItem("kd_logged_in");
  alert("You have been logged out.");
  window.location.href = "index.html";
}

if (logoutBtn) logoutBtn.addEventListener("click", doLogout);
if (logout2) logout2.addEventListener("click", doLogout);


// =========================
// UPDATE NAV WHEN LOGGED IN
// =========================
function updateNavLoginState() {
  const user = getLoggedUser();

  const loginLink = document.getElementById("nav-login");
  const regLink = document.getElementById("nav-register");
  const acc = document.getElementById("nav-account");
  const logout = document.getElementById("logout-btn");

  if (user) {
    if (loginLink) loginLink.style.display = "none";
    if (regLink) regLink.style.display = "none";

    acc.style.display = "inline-block";
    logout.style.display = "inline-block";
  }
}


// =========================
// LOGIN PAGE
// =========================
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", e => {
    e.preventDefault();

    const users = getUsers();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (users[username] && users[username].password === password) {
      localStorage.setItem("kd_logged_in", username);
      window.location.href = "index.html";
    } else {
      document.getElementById("login-msg").textContent = "Invalid credentials.";
    }
  });
}


// =========================
// REGISTER PAGE
// =========================
const regForm = document.getElementById("register-form");
if (regForm) {
  regForm.addEventListener("submit", e => {
    e.preventDefault();

    const username = document.getElementById("username-r").value;
    const fullname = document.getElementById("fullname").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password-r").value;

    const users = getUsers();

    if (users[username]) {
      document.getElementById("reg-msg").textContent = "Username already exists.";
      return;
    }

    users[username] = { fullname, email, password };
    localStorage.setItem("kd_users", JSON.stringify(users));

    document.getElementById("reg-msg").textContent = "Registration successful.";
    regForm.reset();
  });
}


// =========================
// INIT
// =========================
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  renderFeatured();
  renderProductsGrid();
  renderCartPage();
  renderCheckout();
  updateNavLoginState();
  loadAccountPage();

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
