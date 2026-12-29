const STORAGE_KEY = 'exp10_stylehub_v1';

const defaultState = {
  categories: [
    { name: 'Women', popular: true, subs: ['Casual Wear', 'Formal Attire'] },
    { name: 'Men', popular: true, subs: ['Casual Wear', 'Footwear'] },
    { name: 'Children', popular: false, subs: ['Seasonal', 'Casual'] },
    { name: 'Accessories', popular: false, subs: ['Bags', 'Watches'] }
  ],
  products: [
    { id: 'S1', name: 'Silk Wrap Midi Dress', category: 'Women', sub: 'Formal Attire', price: 2499, stock: 14, icon: 'Women', sizes: ['S', 'M', 'L'], desc: 'Breathable satin-finish midi dress. Flash Sale: 20% off!' },
    { id: 'S2', name: 'Slim Linen Oxford Shirt', category: 'Men', sub: 'Casual Wear', price: 1599, stock: 18, icon: 'Men', sizes: ['M', 'L', 'XL'], desc: 'Pure cotton-linen blend tailored for all-day comfort.' },
    { id: 'S3', name: 'CloudStride Sneakers', category: 'Men', sub: 'Footwear', price: 3299, stock: 9, icon: 'Footwear', sizes: ['8', '9', '10'], desc: 'Lightweight mesh running & street sneakers.' },
    { id: 'S4', name: 'Kids Cozy Winter Hoodie', category: 'Children', sub: 'Seasonal', price: 999, stock: 15, icon: 'Children', sizes: ['4Y', '6Y', '8Y'], desc: 'Soft brushed fleece hoodie for chilly evenings.' },
    { id: 'S5', name: 'Minimalist Leather Tote', category: 'Accessories', sub: 'Bags', price: 2199, stock: 7, icon: 'Accessories', sizes: ['One Size'], desc: 'Structured vegan-leather tote with laptop sleeve.' }
  ],
  users: [
    { id: 'U1', username: 'admin', password: 'password', role: 'admin', name: 'StyleHub Admin', email: 'admin@stylehub.com' },
    { id: 'U2', username: 'shopper', password: 'password', role: 'user', name: 'Nisha Kapoor', email: 'nisha@example.com' }
  ],
  cart: [],
  wishlist: ['S1'],
  orders: [
    { id: 'SH401', userId: 'U2', customerName: 'Nisha Kapoor', customerEmail: 'nisha@example.com', items: [{ id: 'S5', size: 'One Size', qty: 1, price: 2199 }], total: 2199, status: 'Delivered', returnStatus: 'None', date: new Date().toISOString().slice(0, 10) }
  ],
  session: null
};

let state = loadState();
let currentTab = 'shop';
let filter = { cat: 'All', q: '' };

function loadState() {
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : structuredClone(defaultState); }
  catch { return structuredClone(defaultState); }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function toast(m) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = m;
  document.getElementById('toasts').appendChild(el); setTimeout(() => el.remove(), 3000);
}
function openModal(html) { document.getElementById('modalContent').innerHTML = html; document.getElementById('modalBackdrop').classList.remove('hidden'); }
function closeModal() { document.getElementById('modalBackdrop').classList.add('hidden'); }
document.getElementById('modalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'modalBackdrop') closeModal(); });
function currentUser() { return state.users.find(u => u.id === state.session?.userId) || null; }

function renderNav() {
  const user = currentUser();
  const tabs = [{ id: 'shop', label: 'Collection' }, { id: 'wishlist', label: `Wish List (${state.wishlist.length})` }];
  if (user?.role === 'user') {
    tabs.push({ id: 'cart', label: `Cart (${state.cart.reduce((s,i)=>s+i.qty,0)})` });
    tabs.push({ id: 'orders', label: 'Orders & Returns' });
  }
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin-items', label: 'Manage Catalog' });
    tabs.push({ id: 'admin-checkouts', label: 'Customer Checkouts' });
  }
  document.getElementById('mainNav').innerHTML = tabs.map(t => `<button class="${currentTab===t.id?'active':''}" onclick="switchTab('${t.id}')">${t.label}</button>`).join('');
  document.getElementById('authStatus').innerHTML = user
    ? `<span class="badge badge-purple">${user.role.toUpperCase()}</span><span>${user.name}</span><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`
    : `<button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button><button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Register</button>`;
}

window.switchTab = (t) => { currentTab = t; render(); };
window.logout = () => { state.session = null; saveState(); currentTab = 'shop'; toast('Logged out.'); render(); };

window.showAuthModal = (mode = 'login') => {
  openModal(`
    <div class="modal-header"><h2>${mode==='login'?'Login':'Register'}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="lUser" required placeholder="shopper or admin" /></div>
        <div class="form-group"><label>Password</label><input id="lPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div style="margin-top:0.8rem; display:flex; gap:0.5rem;">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('shopper')">Demo Shopper</button>
        <button class="btn btn-outline btn-sm" onclick="quickLogin('admin')">Demo Admin</button>
      </div>
    ` : `
      <form onsubmit="handleRegister(event)">
        <div class="form-group"><label>Full Name</label><input id="rName" required /></div>
        <div class="form-group"><label>Username</label><input id="rUser" required /></div>
        <div class="form-group"><label>Email</label><input id="rEmail" type="email" required /></div>
        <div class="form-group"><label>Password</label><input id="rPass" type="password" required /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Register</button>
      </form>
    `}
  `);
};
window.quickLogin = (u) => { const x = state.users.find(i => i.username === u); state.session = { userId: x.id }; saveState(); closeModal(); toast(`Welcome ${x.name}`); render(); };
window.handleLogin = (e) => {
  e.preventDefault();
  const x = state.users.find(i => i.username === document.getElementById('lUser').value.trim() && i.password === document.getElementById('lPass').value);
  if (!x) return toast('Invalid login.');
  state.session = { userId: x.id }; saveState(); closeModal(); toast(`Welcome ${x.name}`); render();
};
window.handleRegister = (e) => {
  e.preventDefault();
  const username = document.getElementById('rUser').value.trim();
  if (state.users.some(i => i.username === username)) return toast('Username taken.');
  const u = { id: 'U' + Date.now(), username, password: document.getElementById('rPass').value, role: 'user', name: document.getElementById('rName').value, email: document.getElementById('rEmail').value };
  state.users.push(u); state.session = { userId: u.id }; saveState(); closeModal(); toast('Registered!'); render();
};

function renderShop() {
  const sortedCats = [...state.categories].sort((a, b) => Number(b.popular) - Number(a.popular));
  const list = state.products.filter(p =>
    (filter.cat === 'All' || p.category === filter.cat) &&
    (p.name.toLowerCase().includes(filter.q) || p.sub.toLowerCase().includes(filter.q))
  );
  return `
    <div class="hero">
      <h1>StyleHub — Curated Fashion & Flash Sales</h1>
      <p>Men, Women & Children's apparel, footwear, and accessories. Includes size guides, wish list, and 15-day easy returns & exchanges.</p>
    </div>
    <div class="cat-pills">
      <button class="pill ${filter.cat==='All'?'active':''}" onclick="filter.cat='All'; render()">All</button>
      ${sortedCats.map(c => `<button class="pill ${filter.cat===c.name?'active':''}" onclick="filter.cat='${c.name}'; render()">${c.name} (${c.subs.join(', ')})</button>`).join('')}
    </div>
    <div class="toolbar">
      <input value="${filter.q}" placeholder="Search clothing, footwear, accessories..." oninput="filter.q=this.value.toLowerCase(); render()" />
      <button class="btn btn-outline btn-sm" onclick="showSizeGuide()">Size Guide</button>
    </div>
    <div class="grid">
      ${list.map(p => `
        <div class="card">
          <div class="prod-img">${p.icon}</div>
          <div class="flex-between"><span class="badge badge-purple">${p.category} • ${p.sub}</span><span class="badge ${p.stock>0?'badge-green':'badge-red'}">${p.stock>0?'In Stock':'Sold Out'}</span></div>
          <h3 style="margin-top:0.5rem">${p.name}</h3>
          <p class="muted">${p.desc}</p>
          <div class="flex-between" style="margin-top:0.8rem">
            <strong>₹${p.price}</strong>
            <div style="display:flex; gap:0.35rem">
              <button class="btn btn-outline btn-sm" onclick="toggleStyleWish('${p.id}')">${state.wishlist.includes(p.id)?'Saved':'Wish'}</button>
              <button class="btn btn-primary btn-sm" onclick="openStyleDetail('${p.id}')">Select Size</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

window.showSizeGuide = () => {
  openModal(`
    <div class="modal-header"><h2>StyleHub Size Guide</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <table><thead><tr><th>Size</th><th>Chest (in)</th><th>Waist (in)</th></tr></thead>
    <tbody><tr><td>S</td><td>36-38</td><td>28-30</td></tr><tr><td>M</td><td>38-40</td><td>30-32</td></tr><tr><td>L</td><td>40-42</td><td>32-34</td></tr><tr><td>XL</td><td>42-44</td><td>34-36</td></tr></tbody></table>
  `);
};

window.toggleStyleWish = (id) => {
  if (state.wishlist.includes(id)) state.wishlist = state.wishlist.filter(x => x !== id);
  else state.wishlist.push(id);
  saveState(); toast('Wish list updated!'); render();
};

window.openStyleDetail = (id) => {
  const p = state.products.find(x => x.id === id);
  openModal(`
    <div class="modal-header"><h2>${p.name}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <p class="muted">${p.desc}</p>
    <p style="margin:0.5rem 0"><strong>Price:</strong> ₹${p.price} | <strong>Available:</strong> ${p.stock}</p>
    <form onsubmit="addStyleCart(event, '${id}')">
      <div class="form-group"><label>Choose Size</label><select id="stSize">${p.sizes.map(s=>`<option>${s}</option>`).join('')}</select></div>
      <button class="btn btn-primary" style="width:100%" type="submit">Add to Shopping Cart</button>
    </form>
  `);
};

window.addStyleCart = (e, id) => {
  e.preventDefault();
  if (!currentUser()) { closeModal(); toast('Please login first.'); return showAuthModal('login'); }
  const size = document.getElementById('stSize').value;
  const ex = state.cart.find(c => c.id === id && c.size === size);
  if (ex) ex.qty += 1;
  else state.cart.push({ id, size, qty: 1 });
  saveState(); closeModal(); toast('Added to cart!'); render();
};

function renderWishlist() {
  const items = state.products.filter(p => state.wishlist.includes(p.id));
  return `<div class="card"><h2>My Fashion Wish List</h2>${items.map(p=>`<div class="card" style="margin-top:0.7rem"><strong>${p.name}</strong> — ₹${p.price} <button class="btn btn-primary btn-sm" onclick="openStyleDetail('${p.id}')">Select Size</button></div>`).join('') || '<p class="muted">Empty wish list.</p>'}</div>`;
}

function renderCart() {
  let total = 0;
  return `
    <div class="card">
      <h2>Shopping Cart</h2>
      ${state.cart.length ? `
        <div class="table-wrap" style="margin-top:1rem">
          <table>
            <thead><tr><th>Item</th><th>Size</th><th>Qty</th><th>Subtotal</th><th>Action</th></tr></thead>
            <tbody>
              ${state.cart.map((c, idx) => {
                const p = state.products.find(x => x.id === c.id);
                const sub = p.price * c.qty; total += sub;
                return `<tr>
                  <td>${p.name}</td><td>${c.size}</td>
                  <td><input type="number" min="1" value="${c.qty}" style="width:70px" onchange="state.cart[${idx}].qty=Math.max(1,Number(this.value)); saveState(); render()" /></td>
                  <td>₹${sub}</td>
                  <td><button class="btn btn-danger btn-sm" onclick="state.cart.splice(${idx},1); saveState(); render()">Remove</button></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="flex-between" style="margin-top:1rem">
          <h3>Total: ₹${total}</h3>
          <button class="btn btn-primary" onclick="checkoutStyle(${total})">Checkout</button>
        </div>
      ` : '<p class="muted" style="margin-top:0.8rem">Cart is empty.</p>'}
    </div>
  `;
}

window.checkoutStyle = (total) => {
  const u = currentUser();
  const items = state.cart.map(c => { const p = state.products.find(x=>x.id===c.id); p.stock = Math.max(0, p.stock - c.qty); return { id: c.id, size: c.size, qty: c.qty, price: p.price }; });
  state.orders.unshift({ id: 'SH' + Math.floor(100 + Math.random()*900), userId: u.id, customerName: u.name, customerEmail: u.email, items, total, status: 'Processing', returnStatus: 'None', date: new Date().toISOString().slice(0,10) });
  state.cart = []; saveState(); toast('Order placed!'); currentTab = 'orders'; render();
};

function renderOrders() {
  const list = state.orders.filter(o => o.userId === currentUser().id);
  return `
    <div class="card">
      <h2>Order History, Status & Easy Return/Exchange</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th><th>Return / Exchange</th></tr></thead>
          <tbody>
            ${list.map(o => `<tr>
              <td><strong>${o.id}</strong></td><td>${o.date}</td><td>₹${o.total}</td>
              <td><span class="badge badge-green">${o.status}</span></td>
              <td>${o.returnStatus === 'None' ? `<button class="btn btn-outline btn-sm" onclick="requestReturn('${o.id}')">Request Return/Exchange</button>` : `<span class="badge badge-purple">${o.returnStatus}</span>`}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
window.requestReturn = (id) => { state.orders.find(o=>o.id===id).returnStatus = 'Exchange Requested'; saveState(); toast('Return/Exchange requested!'); render(); };

function renderAdminItems() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Add Fashion Item</h3>
        <form onsubmit="addStyleItem(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Item Name</label><input id="siName" required /></div>
          <div class="form-group"><label>Category</label><select id="siCat">${state.categories.map(c=>`<option>${c.name}</option>`).join('')}</select></div>
          <div class="form-group"><label>Subcategory</label><input id="siSub" required value="Casual Wear" /></div>
          <div class="form-group"><label>Price (₹)</label><input id="siPrice" type="number" required value="1499" /></div>
          <div class="form-group"><label>Description</label><textarea id="siDesc" rows="2"></textarea></div>
          <button class="btn btn-primary" type="submit">Add Item</button>
        </form>
      </div>
      <div class="card">
        <h3>Modify / Remove Items</h3>
        ${state.products.map(p => `
          <div class="card" style="margin-top:0.7rem">
            <div class="flex-between"><strong>${p.name}</strong><button class="btn btn-danger btn-sm" onclick="state.products=state.products.filter(x=>x.id!=='${p.id}'); saveState(); render()">Remove</button></div>
            <div class="form-group" style="margin-top:0.5rem"><label>Price (₹)</label><input id="sp_${p.id}" type="number" value="${p.price}" /></div>
            <div class="form-group"><label>Description</label><input id="sd_${p.id}" value="${p.desc}" /></div>
            <button class="btn btn-outline btn-sm" onclick="updateStyleItem('${p.id}')">Save</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
window.addStyleItem = (e) => {
  e.preventDefault();
  state.products.unshift({ id: 'S' + Date.now(), name: document.getElementById('siName').value, category: document.getElementById('siCat').value, sub: document.getElementById('siSub').value, price: Number(document.getElementById('siPrice').value), stock: 12, icon: document.getElementById('siCat').value, sizes: ['S', 'M', 'L'], desc: document.getElementById('siDesc').value || 'New seasonal arrival.' });
  saveState(); toast('Item added!'); render();
};
window.updateStyleItem = (id) => {
  const p = state.products.find(x => x.id === id);
  p.price = Number(document.getElementById('sp_' + id).value);
  p.desc = document.getElementById('sd_' + id).value;
  saveState(); toast('Updated!'); render();
};

function renderAdminCheckouts() {
  return `
    <div class="card">
      <h2>Customer Checkout Details</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Email</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>${state.orders.map(o=>`<tr><td>${o.id}</td><td>${o.customerName}</td><td>${o.customerEmail}</td><td>₹${o.total}</td><td>${o.status}</td></tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
  `;
}

function render() {
  renderNav();
  const views = {
    'shop': renderShop, 'wishlist': renderWishlist, 'cart': renderCart, 'orders': renderOrders,
    'admin-items': renderAdminItems, 'admin-checkouts': renderAdminCheckouts
  };
  document.getElementById('app').innerHTML = (views[currentTab] || renderShop)();
}
render();
