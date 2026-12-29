const STORAGE_KEY = 'exp09_techsavvy_v1';

const defaultState = {
  categories: [
    { name: 'Smartphones', popular: true, subs: ['5G Phones', 'Flagships'] },
    { name: 'Laptops', popular: true, subs: ['Ultrabooks', 'Gaming'] },
    { name: 'Tablets', popular: false, subs: ['Pro Tablets', 'E-Readers'] },
    { name: 'Accessories', popular: false, subs: ['Audio', 'Chargers'] }
  ],
  products: [
    { id: 'T1', name: 'PixelPro 15 5G', category: 'Smartphones', sub: 'Flagships', price: 64999, stock: 12, icon: 'Smartphone', desc: '6.7" OLED 120Hz, 256GB, Triple AI Camera. 10% Online Discount applied.' },
    { id: 'T2', name: 'AeroBook Ultra 14', category: 'Laptops', sub: 'Ultrabooks', price: 89500, stock: 6, icon: 'Laptop', desc: 'Core Ultra 7, 16GB RAM, 1TB NVMe SSD, 14h battery life.' },
    { id: 'T3', name: 'TabSlate Air M2', category: 'Tablets', sub: 'Pro Tablets', price: 48000, stock: 8, icon: 'Tablet', desc: '11-inch Liquid display with stylus support.' },
    { id: 'T4', name: 'SonicBuds ANC Pro', category: 'Accessories', sub: 'Audio', price: 7999, stock: 20, icon: 'Audio', desc: 'Active Noise Cancellation, 36h playback, USB-C fast charge.' }
  ],
  users: [
    { id: 'U1', username: 'admin', password: 'password', role: 'admin', name: 'TechSavvy Admin', email: 'admin@techsavvy.com' },
    { id: 'U2', username: 'buyer', password: 'password', role: 'user', name: 'Karan Mehta', email: 'karan@example.com' }
  ],
  cart: [],
  wishlist: ['T2'],
  orders: [
    { id: 'TS901', userId: 'U2', customerName: 'Karan Mehta', customerEmail: 'karan@example.com', items: [{ id: 'T4', qty: 1, price: 7999 }], total: 7999, status: 'Shipped', date: new Date().toISOString().slice(0, 10) }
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
  const tabs = [{ id: 'shop', label: 'Catalog' }, { id: 'wishlist', label: `Wish List (${state.wishlist.length})` }];
  if (user?.role === 'user') {
    tabs.push({ id: 'cart', label: `Cart (${state.cart.reduce((s,i)=>s+i.qty,0)})` });
    tabs.push({ id: 'orders', label: 'Order History & Status' });
  }
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin-items', label: 'Manage Items' });
    tabs.push({ id: 'admin-checkouts', label: 'Customer Checkouts' });
  }
  document.getElementById('mainNav').innerHTML = tabs.map(t => `<button class="${currentTab===t.id?'active':''}" onclick="switchTab('${t.id}')">${t.label}</button>`).join('');
  document.getElementById('authStatus').innerHTML = user
    ? `<span class="badge badge-indigo">${user.role.toUpperCase()}</span><span>${user.name}</span><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`
    : `<button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button><button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Register</button>`;
}

window.switchTab = (t) => { currentTab = t; render(); };
window.logout = () => { state.session = null; saveState(); currentTab = 'shop'; toast('Logged out.'); render(); };

window.showAuthModal = (mode = 'login') => {
  openModal(`
    <div class="modal-header"><h2>${mode==='login'?'Login':'Register'}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="lUser" required placeholder="buyer or admin" /></div>
        <div class="form-group"><label>Password</label><input id="lPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div style="margin-top:0.8rem; display:flex; gap:0.5rem;">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('buyer')">Demo Customer</button>
        <button class="btn btn-outline btn-sm" onclick="quickLogin('admin')">Demo Admin</button>
      </div>
    ` : `
      <form onsubmit="handleRegister(event)">
        <div class="form-group"><label>Full Name</label><input id="rName" required /></div>
        <div class="form-group"><label>Username</label><input id="rUser" required /></div>
        <div class="form-group"><label>Email</label><input id="rEmail" type="email" required /></div>
        <div class="form-group"><label>Password</label><input id="rPass" type="password" required /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Create Account</button>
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
      <h1>TechSavvy Electronic Gadgets</h1>
      <p>Popular categories listed first. Exclusive online discounts, live availability check, wish list, and personalized recommendations.</p>
    </div>
    <div class="cat-pills">
      <button class="pill ${filter.cat==='All'?'active':''}" onclick="filter.cat='All'; render()">All Categories</button>
      ${sortedCats.map(c => `<button class="pill ${filter.cat===c.name?'active':''}" onclick="filter.cat='${c.name}'; render()">${c.name} (${c.subs.join(', ')})</button>`).join('')}
    </div>
    <div class="toolbar">
      <input id="tsQ" value="${filter.q}" placeholder="Search smartphones, laptops, accessories..." oninput="filter.q=this.value.toLowerCase(); render()" />
    </div>
    <div class="grid">
      ${list.map(p => `
        <div class="card">
          <div class="prod-img">${p.icon}</div>
          <div class="flex-between"><span class="badge badge-indigo">${p.category} • ${p.sub}</span><span class="badge ${p.stock>0?'badge-green':'badge-red'}">${p.stock>0?`${p.stock} In Stock`:'Out of Stock'}</span></div>
          <h3 style="margin-top:0.5rem">${p.name}</h3>
          <p class="muted">${p.desc}</p>
          <div class="flex-between" style="margin-top:0.8rem">
            <strong>₹${p.price}</strong>
            <div style="display:flex; gap:0.35rem">
              <button class="btn btn-outline btn-sm" onclick="toggleWish('${p.id}')">${state.wishlist.includes(p.id)?'Saved':'Wish'}</button>
              <button class="btn btn-outline btn-sm" onclick="showItemDetails('${p.id}')">Details</button>
              <button class="btn btn-primary btn-sm" ${p.stock<=0?'disabled':''} onclick="addTechCart('${p.id}')">Add</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="card" style="margin-top:1rem">
      <h3>Recommended For You</h3>
      <p class="muted">Based on your browsing & order history: <strong>AeroBook Ultra 14</strong> & <strong>PixelPro 15 5G</strong></p>
    </div>
  `;
}

window.toggleWish = (id) => {
  if (state.wishlist.includes(id)) state.wishlist = state.wishlist.filter(x => x !== id);
  else state.wishlist.push(id);
  saveState(); toast('Wish list updated!'); render();
};
window.showItemDetails = (id) => {
  const p = state.products.find(x => x.id === id);
  openModal(`
    <div class="modal-header"><h2>${p.name}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <p><strong>Category:</strong> ${p.category} / ${p.sub}</p>
    <p><strong>Availability:</strong> ${p.stock} units available</p>
    <p><strong>Price:</strong> ₹${p.price}</p>
    <p class="muted" style="margin-top:0.75rem">${p.desc}</p>
    <button class="btn btn-primary" style="margin-top:1rem" onclick="addTechCart('${p.id}'); closeModal()">Add to Shopping Cart</button>
  `);
};
window.addTechCart = (id) => {
  if (!currentUser()) { toast('Please login to add to cart.'); return showAuthModal('login'); }
  const existing = state.cart.find(c => c.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ id, qty: 1 });
  saveState(); toast('Added to shopping cart!'); render();
};

function renderWishlist() {
  const items = state.products.filter(p => state.wishlist.includes(p.id));
  return `
    <div class="card"><h2>My Wish List</h2>
      ${items.length ? `<div class="grid" style="margin-top:1rem">${items.map(p => `<div class="card"><strong>${p.name}</strong><p class="muted">₹${p.price}</p><button class="btn btn-primary btn-sm" style="margin-top:0.5rem" onclick="addTechCart('${p.id}')">Move to Cart</button></div>`).join('')}</div>` : '<p class="muted" style="margin-top:0.8rem">No items in wish list.</p>'}
    </div>
  `;
}

function renderCart() {
  let total = 0;
  return `
    <div class="card">
      <h2>Shopping Cart</h2>
      ${state.cart.length ? `
        <div class="table-wrap" style="margin-top:1rem">
          <table>
            <thead><tr><th>Item</th><th>Price</th><th>Qty</th><th>Subtotal</th><th>Action</th></tr></thead>
            <tbody>
              ${state.cart.map(c => {
                const p = state.products.find(x => x.id === c.id);
                const sub = p.price * c.qty; total += sub;
                return `<tr>
                  <td>${p.name}</td><td>₹${p.price}</td>
                  <td><input type="number" min="1" max="${p.stock}" value="${c.qty}" style="width:70px" onchange="editCartQty('${c.id}', this.value)" /></td>
                  <td>₹${sub}</td>
                  <td><button class="btn btn-danger btn-sm" onclick="removeTechCart('${c.id}')">Remove</button></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="flex-between" style="margin-top:1rem">
          <h3>Total: ₹${total}</h3>
          <button class="btn btn-primary" onclick="checkoutTech(${total})">Checkout Shopping Cart</button>
        </div>
      ` : '<p class="muted" style="margin-top:0.8rem">Your cart is empty.</p>'}
    </div>
  `;
}
window.editCartQty = (id, q) => { state.cart.find(c=>c.id===id).qty = Math.max(1, Number(q)); saveState(); render(); };
window.removeTechCart = (id) => { state.cart = state.cart.filter(c=>c.id!==id); saveState(); render(); };
window.checkoutTech = (total) => {
  const u = currentUser();
  const items = state.cart.map(c => { const p = state.products.find(x=>x.id===c.id); p.stock = Math.max(0, p.stock - c.qty); return { id: c.id, qty: c.qty, price: p.price }; });
  state.orders.unshift({ id: 'TS' + Math.floor(100 + Math.random()*900), userId: u.id, customerName: u.name, customerEmail: u.email, items, total, status: 'Order Placed', date: new Date().toISOString().slice(0,10) });
  state.cart = []; saveState(); toast('Order placed! Confirmation sent.'); currentTab = 'orders'; render();
};

function renderOrders() {
  const list = state.orders.filter(o => o.userId === currentUser().id);
  return `
    <div class="card">
      <h2>Order History & Status</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Order ID</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>${list.map(o=>`<tr><td><strong>${o.id}</strong></td><td>${o.date}</td><td>₹${o.total}</td><td><span class="badge badge-green">${o.status}</span></td></tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminItems() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Add New Item</h3>
        <form onsubmit="addTechItem(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Name</label><input id="tiName" required /></div>
          <div class="form-group"><label>Category</label><select id="tiCat">${state.categories.map(c=>`<option>${c.name}</option>`).join('')}</select></div>
          <div class="form-group"><label>Subcategory</label><input id="tiSub" required value="Featured" /></div>
          <div class="form-group"><label>Price (₹)</label><input id="tiPrice" type="number" required value="12000" /></div>
          <div class="form-group"><label>Stock</label><input id="tiStock" type="number" required value="10" /></div>
          <div class="form-group"><label>Description</label><textarea id="tiDesc" rows="2"></textarea></div>
          <button class="btn btn-primary" type="submit">Add Item</button>
        </form>
      </div>
      <div class="card">
        <h3>Modify Price / Description / Remove</h3>
        ${state.products.map(p => `
          <div class="card" style="margin-top:0.7rem">
            <div class="flex-between"><strong>${p.name}</strong><button class="btn btn-danger btn-sm" onclick="removeTechItem('${p.id}')">Remove</button></div>
            <div class="form-group" style="margin-top:0.5rem"><label>Price (₹)</label><input id="tp_${p.id}" type="number" value="${p.price}" /></div>
            <div class="form-group"><label>Description</label><input id="td_${p.id}" value="${p.desc}" /></div>
            <button class="btn btn-outline btn-sm" onclick="updateTechItem('${p.id}')">Save</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
window.addTechItem = (e) => {
  e.preventDefault();
  state.products.unshift({ id: 'T' + Date.now(), name: document.getElementById('tiName').value, category: document.getElementById('tiCat').value, sub: document.getElementById('tiSub').value, price: Number(document.getElementById('tiPrice').value), stock: Number(document.getElementById('tiStock').value), icon: 'Gadget', desc: document.getElementById('tiDesc').value || 'Latest tech gadget.' });
  saveState(); toast('Item added!'); render();
};
window.updateTechItem = (id) => {
  const p = state.products.find(x => x.id === id);
  p.price = Number(document.getElementById('tp_' + id).value);
  p.desc = document.getElementById('td_' + id).value;
  saveState(); toast('Item updated!'); render();
};
window.removeTechItem = (id) => { state.products = state.products.filter(x => x.id !== id); saveState(); toast('Item removed.'); render(); };

function renderAdminCheckouts() {
  return `
    <div class="card">
      <h2>Customer Checkout Information</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Email</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            ${state.orders.map(o => `<tr>
              <td>${o.id}</td><td>${o.customerName}</td><td>${o.customerEmail}</td><td>₹${o.total}</td>
              <td><select onchange="state.orders.find(x=>x.id==='${o.id}').status=this.value; saveState(); toast('Updated')"><option ${o.status==='Order Placed'?'selected':''}>Order Placed</option><option ${o.status==='Shipped'?'selected':''}>Shipped</option><option ${o.status==='Delivered'?'selected':''}>Delivered</option></select></td>
            </tr>`).join('')}
          </tbody>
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
