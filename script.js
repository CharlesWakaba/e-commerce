const PRODUCTS = [
  { id: 'p1', title: 'Skyline Sneakers', price: 89, category: 'Fashion', popularity: 85, img: 'assets/Skyline Sneakers.jpg', desc: 'Lightweight sneakers for city life.' },
  { id: 'p2', title: 'Aurora Watch', price: 249, category: 'Accessories', popularity: 92, img: 'assets/Aurora Watch.jpg', desc: 'Minimal smartwatch with long battery.' },
  { id: 'p3', title: 'Commuter Backpack', price: 59, category: 'Bags', popularity: 78, img: 'assets/Commuter Backpack.jpg', desc: 'Water-resistant backpack, 20L.' },
  { id: 'p4', title: 'Studio Headphones', price: 149, category: 'Electronics', popularity: 88, img: 'assets/Studio Headphones.jpg', desc: 'Over-ear, studio-quality sound.' },
  { id: 'p5', title: 'Travel Thermos', price: 24, category: 'Home', popularity: 60, img: 'assets/Travel Thermos.jpg', desc: 'Keeps drinks hot for 12h.' },
  { id: 'p6', title: 'Compact Drone', price: 399, category: 'Electronics', popularity: 95, img: 'assets/Compact Drone.jpg', desc: '4k camera, foldable, pro features.' },
  { id: 'p7', title: 'Classic Sunglasses', price: 69, category: 'Accessories', popularity: 79, img: 'assets/Classic Sunglasses.jpg', desc: 'UV400 protection, timeless style.' },
  { id: 'p8', title: 'Weekend Duffel', price: 99, category: 'Bags', popularity: 72, img: 'assets/Weekend Duffel.jpg', desc: 'Spacious weekender bag.' }
];



// -------------------- Utilities --------------------
const qs = sel => document.querySelector(sel);
const qsa = sel => Array.from(document.querySelectorAll(sel));
const format = v => `$${Number(v).toFixed(2)}`;

// -------------------- Cart (localStorage) --------------------
const CART_KEY = 'globex_cart_v1';
function loadCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
  catch(e){ return {}; }
}
function saveCart(cart) { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
function addToCart(id, qty=1) {
  const cart = loadCart();
  cart[id] = (cart[id] || 0) + qty;
  saveCart(cart);
  updateCartCount();
}
function setCartQty(id, qty) {
  const cart = loadCart();
  if (qty <= 0) delete cart[id]; else cart[id] = qty;
  saveCart(cart); updateCartUI(); updateCartCount();
}
function clearCart() { localStorage.removeItem(CART_KEY); updateCartUI(); updateCartCount(); }

// -------------------- Cart UI --------------------
function cartItemData() {
  const cart = loadCart();
  const entries = Object.entries(cart);
  return entries.map(([id,qty]) => {
    const p = PRODUCTS.find(x=>x.id===id);
    return { ...p, qty, subtotal: p.price * qty };
  });
}

function updateCartCount() {
  const cart = loadCart();
  const count = Object.values(cart).reduce((s,n)=>s+n,0);
  qsa('#cartCount, #cartCountTop').forEach(n => n.textContent = count);
  qs('#miniTotal') && (qs('#miniTotal').textContent = format(cartItemData().reduce((s,i)=>s+i.subtotal,0)));
}

// render mini cart items (used on multiple pages)
function updateCartUI(){
  const container = qs('#miniCartItems');
  if (!container) return;
  container.innerHTML = '';
  const items = cartItemData();
  if (items.length === 0) { container.innerHTML = '<div class="muted">Your cart is empty.</div>'; qs('#miniTotal').textContent = '$0.00'; return; }
  items.forEach(it => {
    const div = document.createElement('div');
    div.className = 'mini-cart-item';
    div.innerHTML = `
      <img src="${it.img}" alt="${it.title}">
      <div style="flex:1">
        <div style="font-weight:700">${it.title}</div>
        <div class="muted">${format(it.price)} × ${it.qty}</div>
      </div>
      <div style="text-align:right">
        <div style="font-weight:700">${format(it.subtotal)}</div>
        <button data-remove="${it.id}" class="btn btn-ghost" style="margin-top:6px">Remove</button>
      </div>
    `;
    container.appendChild(div);
  });
  qs('#miniTotal').textContent = format(items.reduce((s,i)=>s+i.subtotal,0));
  // attach remove buttons:
  container.querySelectorAll('[data-remove]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.getAttribute('data-remove');
      const cart = loadCart(); delete cart[id]; saveCart(cart); updateCartUI(); updateCartCount();
    });
  });
}

// -------------------- Product list (index) --------------------
function populateCategories() {
  const cats = ['all', ...new Set(PRODUCTS.map(p => p.category))];
  const sel = qs('#categoryFilter');
  if (!sel) return;
  sel.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

function renderProducts(products) {
  const grid = qs('#productsGrid');
  if (!grid) return;
  grid.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card fade-in';
    card.innerHTML = `
      <div class="product-media"><img src="${p.img}" alt="${p.title}"></div>
      <div class="product-title">${p.title}</div>
      <div class="product-price">${format(p.price)}</div>
      <div class="product-actions">
        <a href="product.html?id=${p.id}" class="btn btn-ghost btn-small">Details</a>
        <button class="btn btn-primary btn-small add-cart" data-id="${p.id}">Add</button>
      </div>
    `;
    grid.appendChild(card);
  });
  qs('#resultsCount') && (qs('#resultsCount').textContent = products.length);
  // attach add handlers
  qsa('.add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.getAttribute('data-id');
      // fly animation
      const img = btn.closest('.product-card').querySelector('img');
      doFlyToCart(img);
      addToCart(id, 1);
      updateCartUI();
      updateCartCount();
      // tiny success feedback
      btn.textContent = 'Added ✓';
      setTimeout(()=> btn.textContent = 'Add', 900);
    });
  });
}

// filter & sort
function applyFiltersAndRender() {
  let items = PRODUCTS.slice();
  const q = (qs('#searchInput') || {value:''}).value.trim().toLowerCase();
  const cat = (qs('#categoryFilter') || {value:'all'}).value;
  const maxPrice = Number((qs('#priceRange') || {value:1000}).value);
  if (q) items = items.filter(p => p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
  if (cat && cat !== 'all') items = items.filter(p => p.category === cat);
  items = items.filter(p => p.price <= maxPrice);
  const sort = (qs('#sortSelect') || {value:'featured'}).value;
  if (sort === 'price-asc') items.sort((a,b)=>a.price-b.price);
  else if (sort === 'price-desc') items.sort((a,b)=>b.price-a.price);
  else if (sort === 'popularity') items.sort((a,b)=>b.popularity-a.popularity);
  renderProducts(items);
}

// -------------------- Product detail page --------------------
function renderProductDetail() {
  const el = qs('#productDetail');
  if (!el) return;
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (!id) { el.innerHTML = '<p class="muted">Product not found.</p>'; return; }
  const p = PRODUCTS.find(x=>x.id===id);
  if (!p) { el.innerHTML = '<p class="muted">Product not found.</p>'; return; }
  el.innerHTML = `
    <div class="product-gallery"><img src="${p.img}" alt="${p.title}"></div>
    <div>
      <h2>${p.title}</h2>
      <p class="muted">${p.category}</p>
      <div class="product-price" style="font-size:1.4rem">${format(p.price)}</div>
      <p style="margin:12px 0">${p.desc}</p>
      <div class="qty-control">
        <label for="qty">Qty</label>
        <input id="qty" type="number" min="1" value="1" style="width:80px;margin-left:8px;padding:8px;border-radius:8px;border:1px solid #eef4ff">
      </div>
      <div style="margin-top:12px">
        <button id="addToCartBtn" class="btn btn-primary">Add to cart</button>
        <a href="checkout.html" class="btn btn-ghost" style="margin-left:8px">Buy now</a>
      </div>
    </div>
  `;
  qs('#addToCartBtn').addEventListener('click', () => {
    const qty = Math.max(1, Number(qs('#qty').value || 1));
    doFlyToCart(qs('.product-gallery img'));
    addToCart(p.id, qty);
    updateCartUI(); updateCartCount();
    // microinteraction
    qs('#addToCartBtn').textContent = 'Added ✓';
    setTimeout(()=> qs('#addToCartBtn').textContent = 'Add to cart', 900);
  });
}

// -------------------- Checkout page rendering --------------------
function renderCheckout() {
  const el = qs('#checkoutItems');
  if (!el) return;
  const items = cartItemData();
  el.innerHTML = '';
  if (items.length === 0) {
    el.innerHTML = '<div class="muted">Cart is empty. <a href="index.html">Return to store</a></div>';
    qs('#checkoutSubtotal') && (qs('#checkoutSubtotal').textContent = '$0.00');
    return;
  }
  items.forEach(it => {
    const row = document.createElement('div');
    row.className = 'checkout-row';
    row.style.display = 'flex'; row.style.alignItems = 'center'; row.style.justifyContent = 'space-between'; row.style.gap='8px'; row.style.marginBottom='12px';
    row.innerHTML = `
      <div style="display:flex;gap:10px;align-items:center">
        <img src="${it.img}" alt="${it.title}" style="width:64px;height:64px;object-fit:cover;border-radius:8px">
        <div>
          <div style="font-weight:700">${it.title}</div>
          <div class="muted">${format(it.price)}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <input type="number" min="0" value="${it.qty}" data-id="${it.id}" style="width:70px;padding:8px;border-radius:8px;border:1px solid #eef4ff">
        <div style="width:90px;text-align:right;font-weight:700">${format(it.subtotal)}</div>
      </div>
    `;
    el.appendChild(row);
  });
  // attach quantity handlers
  el.querySelectorAll('input[type="number"]').forEach(inp => {
    inp.addEventListener('change', () => {
      const id = inp.getAttribute('data-id');
      const val = Math.max(0, Number(inp.value || 0));
      setCartQty(id, val);
      renderCheckout(); // re-render
    });
  });
  qs('#checkoutSubtotal') && (qs('#checkoutSubtotal').textContent = format(items.reduce((s,i)=>s+i.subtotal,0)));
}

// -------------------- Add-to-cart fly animation --------------------
function doFlyToCart(imgEl) {
  if (!imgEl) return;
  const rect = imgEl.getBoundingClientRect();
  const fly = imgEl.cloneNode(true);
  fly.className = 'fly-img';
  fly.style.left = rect.left + 'px';
  fly.style.top = rect.top + 'px';
  fly.style.width = rect.width + 'px';
  fly.style.height = rect.height + 'px';
  fly.style.opacity = 1;
  document.body.appendChild(fly);
  const cartBtn = qs('#openMiniCart') || qs('.cart-btn');
  const targetRect = cartBtn ? cartBtn.getBoundingClientRect() : {left: window.innerWidth - 40, top: 40};
  requestAnimationFrame(()=> {
    fly.style.transform = `translate(${targetRect.left - rect.left}px, ${targetRect.top - rect.top}px) scale(.12)`;
    fly.style.opacity = 0.6;
  });
  setTimeout(()=> fly.style.opacity = 0, 650);
  setTimeout(()=> fly.remove(), 900);
}

// -------------------- Forms & checkout (mock) --------------------
function setupCheckoutForm() {
  const f = qs('#checkoutForm');
  if (!f) return;
  f.addEventListener('submit', (e)=> {
    e.preventDefault();
    // fake processing
    qs('#checkoutStatus').textContent = 'Processing order...';
    setTimeout(()=> {
      clearCart();
      updateCartUI(); updateCartCount();
      qs('#checkoutStatus').textContent = '✅ Order placed! (Demo) — check your email for receipt.';
      f.reset();
    }, 900);
  });
  qs('#clearCartCheckout') && qs('#clearCartCheckout').addEventListener('click', () => { clearCart(); updateCartUI(); updateCartCount(); renderCheckout(); });
}

// -------------------- Init on pages --------------------
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  updateCartUI();

  // Index: populate categories, wire filters
  if (qs('#productsGrid')) {
    populateCategories();
    applyFiltersAndRender();
    // wire filters
    qs('#searchInput')?.addEventListener('input', () => applyFiltersAndRender());
    qs('#categoryFilter')?.addEventListener('change', () => applyFiltersAndRender());
    qs('#sortSelect')?.addEventListener('change', () => applyFiltersAndRender());
    qs('#priceRange')?.addEventListener('input', () => { qs('#priceLabel').textContent = '$' + qs('#priceRange').value; applyFiltersAndRender(); });
    // mini cart open/close
    qs('#openMiniCart')?.addEventListener('click', ()=> { qs('#miniCart') && qs('#miniCart').setAttribute('aria-hidden','false'); });
    qs('#closeMiniCart')?.addEventListener('click', ()=> { qs('#miniCart') && qs('#miniCart').setAttribute('aria-hidden','true'); });
    qs('#clearCartBtn')?.addEventListener('click', clearCart);
  }

  // Product detail
  if (qs('#productDetail')) {
    renderProductDetail();
    // cart UI hooks
    qs('#openMiniCartTop')?.addEventListener('click', ()=> { qs('#miniCart') && qs('#miniCart').setAttribute('aria-hidden','false'); });
  }

  // Checkout page
  if (qs('#checkoutItems')) {
    renderCheckout();
    setupCheckoutForm();
  }

  // About page may render doctors etc (reusing)
  if (qs('#doctorsGrid') || qs('#aboutDoctors')) {
    // render doctors on any container ids (if present)
    ['doctorsGrid','aboutDoctors'].forEach(cid => {
      if (qs('#'+cid)) {
        // simple reuse of PRODUCTS for demo (pick top 4)
        const el = qs('#'+cid);
        el.innerHTML = '';
        PRODUCTS.slice(0,4).forEach(p => {
          const c = document.createElement('div');
          c.className = 'doctor-card';
          c.innerHTML = `<div class="avatar"><img src="${p.img}" alt="${p.title}" style="width:100%;height:100%;object-fit:cover;border-radius:8px"></div><div style="padding:8px"><h4>${p.title}</h4><div class="muted">${p.category}</div></div>`;
          el.appendChild(c);
        });
      }
    });
  }

  // global mini cart remove bindings (delegated)
  document.body.addEventListener('click', (e) => {
    if (e.target.matches('#miniCartItems button')) {
      // handled earlier via updateCartUI
    }
  });
// Contact form submission using Formspree
const contactForm = document.getElementById("contact-form");
if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const formData = {
            name: contactForm.name.value,
            email: contactForm.email.value,
            message: contactForm.message.value
        };

        try {
            const response = await fetch("https://formspree.io/f/xkgqwqvp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                alert("Message sent! Thank you for contacting us.");
                contactForm.reset();
            } else {
                alert("Oops! Something went wrong.");
            }
        } catch (error) {
            console.error("Form error:", error);
            alert("Error sending message.");
        }
    });
}

});
