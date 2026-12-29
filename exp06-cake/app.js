const STORAGE_KEY = 'exp06_cake_v1';

const defaultState = {
  cakes: [
    { id: 'CK1', name: 'Belgian Chocolate Truffle', category: 'Birthday', subCategory: 'Chocolate', flavor: 'Dark Chocolate', price: 650, icon: 'Chocolate', desc: 'Rich layered chocolate sponge with silky dark chocolate ganache.' },
    { id: 'CK2', name: 'Red Velvet Cream Cheese', category: 'Anniversary', subCategory: 'Classic', flavor: 'Red Velvet', price: 800, icon: 'Red Velvet', desc: 'Velvety crimson sponge frosted with whipped cream cheese.' },
    { id: 'CK3', name: 'Fresh Mango Delight', category: 'Seasonal', subCategory: 'Fruit', flavor: 'Mango', price: 580, icon: 'Mango', desc: 'Light vanilla sponge layered with Alphonso mango mousse.' },
    { id: 'CK4', name: 'Eggless Butterscotch Crunch', category: 'Birthday', subCategory: 'Eggless', flavor: 'Butterscotch', price: 520, icon: 'Butterscotch', desc: 'Caramelized praline crunch with whipped butterscotch cream.' }
  ],
  users: [
    { id: 'U1', username: 'admin', password: 'password', role: 'admin', name: 'Bakery Admin', address: 'Main Bakery Hub' },
    { id: 'U2', username: 'student', password: 'password', role: 'user', name: 'Meera Krishnan', address: 'Hostel Block B, Room 204, Chennai' }
  ],
  cart: [],
  orders: [
    { id: 'ORD501', userId: 'U2', items: [{ cakeId: 'CK1', size: '1kg', message: 'Happy Birthday!', qty: 1, price: 1200 }], address: 'Hostel Block B, Room 204, Chennai', total: 1200, status: 'Baking', shippingStatus: 'Preparing Dispatch', date: new Date().toISOString().slice(0, 10) }
  ],
  session: null
};

let state = loadState();
let currentTab = 'shop';
let filter = { q: '', cat: 'All', sub: 'All', maxPrice: 2000 };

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
  const tabs = [{ id: 'shop', label: 'Browse Cakes' }];
  if (user?.role === 'user') {
    tabs.push({ id: 'cart', label: `Cart (${state.cart.length})` });
    tabs.push({ id: 'orders', label: 'My Orders' });
    tabs.push({ id: 'shipping', label: 'Shipping Address' });
  }
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin-products', label: 'Manage Cakes' });
    tabs.push({ id: 'admin-orders', label: 'Manage Orders' });
  }
  document.getElementById('mainNav').innerHTML = tabs.map(t => `<button class="${currentTab===t.id?'active':''}" onclick="switchTab('${t.id}')">${t.label}</button>`).join('');
  document.getElementById('authStatus').innerHTML = user
    ? `<span class="badge badge-pink">${user.role.toUpperCase()}</span><span>${user.name}</span><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`
    : `<button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button><button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Register</button>`;
}

window.switchTab = (t) => { currentTab = t; render(); };
window.logout = () => { state.session = null; saveState(); currentTab = 'shop'; toast('Logged out.'); render(); };

window.showAuthModal = (mode = 'login') => {
  openModal(`
    <div class="modal-header"><h2>${mode==='login'?'Login':'Customer Registration'}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="lUser" required placeholder="student or admin" /></div>
        <div class="form-group"><label>Password</label><input id="lPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div style="margin-top:0.8rem; display:flex; gap:0.5rem;">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('student')">Demo Customer</button>
        <button class="btn btn-outline btn-sm" onclick="quickLogin('admin')">Demo Bakery Admin</button>
      </div>
    ` : `
      <form onsubmit="handleRegister(event)">
        <div class="form-group"><label>Full Name</label><input id="rName" required /></div>
        <div class="form-group"><label>Username</label><input id="rUser" required /></div>
        <div class="form-group"><label>Shipping Address</label><input id="rAddr" required /></div>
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
  const u = { id: 'U' + Date.now(), username, password: document.getElementById('rPass').value, role: 'user', name: document.getElementById('rName').value, address: document.getElementById('rAddr').value };
  state.users.push(u); state.session = { userId: u.id }; saveState(); closeModal(); toast('Registered!'); render();
};

function renderShop() {
  const cats = ['All', ...new Set(state.cakes.map(c => c.category))];
  const subs = ['All', ...new Set(state.cakes.map(c => c.subCategory))];
  const list = state.cakes.filter(c =>
    (filter.cat === 'All' || c.category === filter.cat) &&
    (filter.sub === 'All' || c.subCategory === filter.sub) &&
    c.price <= filter.maxPrice &&
    (c.name.toLowerCase().includes(filter.q) || c.flavor.toLowerCase().includes(filter.q))
  );
  return `
    <div class="hero">
      <h1>Fresh Artisan Cakes Delivered</h1>
      <p>Empowering local & rural bakers. Filter by category, sub-category, or price range, customize your message, and track delivery.</p>
    </div>
    <div class="toolbar">
      <input id="ckQ" value="${filter.q}" placeholder="Search cake or flavor..." oninput="applyCakeFilter()" />
      <select id="ckCat" onchange="applyCakeFilter()">${cats.map(c=>`<option ${c===filter.cat?'selected':''}>${c}</option>`).join('')}</select>
      <select id="ckSub" onchange="applyCakeFilter()">${subs.map(s=>`<option ${s===filter.sub?'selected':''}>${s}</option>`).join('')}</select>
      <select id="ckPrice" onchange="applyCakeFilter()">
        <option value="2000" ${filter.maxPrice===2000?'selected':''}>All Prices</option>
        <option value="600" ${filter.maxPrice===600?'selected':''}>Under ₹600</option>
        <option value="800" ${filter.maxPrice===800?'selected':''}>Under ₹800</option>
      </select>
    </div>
    <div class="grid" id="cakeGrid">${renderCakeCards(list)}</div>
  `;
}

function renderCakeCards(list) {
  return list.map(c => `
    <div class="card">
      <div class="cake-img">${c.flavor}</div>
      <div class="flex-between"><span class="badge badge-pink">${c.category}</span><span class="badge badge-amber">${c.subCategory}</span></div>
      <h3 style="margin-top:0.5rem">${c.name}</h3>
      <p class="muted">${c.desc}</p>
      <div class="flex-between" style="margin-top:0.8rem">
        <strong style="color:var(--primary); font-size:1.1rem">₹${c.price} (0.5kg)</strong>
        <button class="btn btn-primary btn-sm" onclick="viewCakeModal('${c.id}')">Customize & Buy</button>
      </div>
    </div>
  `).join('');
}

window.applyCakeFilter = () => {
  filter = {
    q: document.getElementById('ckQ').value.toLowerCase(),
    cat: document.getElementById('ckCat').value,
    sub: document.getElementById('ckSub').value,
    maxPrice: Number(document.getElementById('ckPrice').value)
  };
  const list = state.cakes.filter(c =>
    (filter.cat === 'All' || c.category === filter.cat) &&
    (filter.sub === 'All' || c.subCategory === filter.sub) &&
    c.price <= filter.maxPrice &&
    (c.name.toLowerCase().includes(filter.q) || c.flavor.toLowerCase().includes(filter.q))
  );
  document.getElementById('cakeGrid').innerHTML = renderCakeCards(list);
};

window.viewCakeModal = (cakeId) => {
  const c = state.cakes.find(x => x.id === cakeId);
  openModal(`
    <div class="modal-header"><h2>${c.name}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <p class="muted">${c.desc}</p>
    <form onsubmit="addToCart(event, '${cakeId}')" style="margin-top:0.9rem">
      <div class="form-group"><label>Size</label>
        <select id="szSelect"><option value="0.5kg:1">0.5 kg (₹${c.price})</option><option value="1kg:1.8">1 kg (₹${Math.round(c.price*1.8)})</option><option value="2kg:3.4">2 kg (₹${Math.round(c.price*3.4)})</option></select>
      </div>
      <div class="form-group"><label>Message on Cake</label><input id="ckMsg" placeholder="e.g. Happy Birthday!" /></div>
      <div class="form-group"><label>Quantity</label><input id="ckQty" type="number" min="1" value="1" required /></div>
      <button class="btn btn-primary" style="width:100%" type="submit">Add to Cart</button>
    </form>
  `);
};

window.addToCart = (e, cakeId) => {
  e.preventDefault();
  if (!currentUser()) { closeModal(); toast('Please login first.'); return showAuthModal('login'); }
  const c = state.cakes.find(x => x.id === cakeId);
  const [size, mult] = document.getElementById('szSelect').value.split(':');
  state.cart.push({
    id: 'CI' + Date.now(), cakeId, size,
    message: document.getElementById('ckMsg').value || 'None',
    qty: Number(document.getElementById('ckQty').value),
    price: Math.round(c.price * Number(mult))
  });
  saveState(); closeModal(); toast('Added to cart!'); render();
};

function renderCart() {
  const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  return `
    <div class="card">
      <h2>My Shopping Cart</h2>
      ${state.cart.length ? `
        <div class="table-wrap" style="margin-top:1rem">
          <table>
            <thead><tr><th>Cake</th><th>Size & Message</th><th>Qty</th><th>Subtotal</th><th>Action</th></tr></thead>
            <tbody>
              ${state.cart.map(i => {
                const c = state.cakes.find(x => x.id === i.cakeId);
                return `<tr>
                  <td>${c ? c.name : i.cakeId}</td>
                  <td>${i.size} • "${i.message}"</td>
                  <td>${i.qty}</td>
                  <td>₹${i.price * i.qty}</td>
                  <td><button class="btn btn-danger btn-sm" onclick="removeCartItem('${i.id}')">Remove</button></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="flex-between" style="margin-top:1rem">
          <h3>Total: ₹${total}</h3>
          <button class="btn btn-primary" onclick="placeOrder()">Place Order & Pay</button>
        </div>
      ` : '<p class="muted" style="margin-top:0.8rem">Your cart is empty.</p>'}
    </div>
  `;
}

window.removeCartItem = (id) => { state.cart = state.cart.filter(i => i.id !== id); saveState(); render(); };
window.placeOrder = () => {
  const u = currentUser();
  const total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  state.orders.unshift({
    id: 'ORD' + Math.floor(100 + Math.random() * 900),
    userId: u.id, items: [...state.cart], address: u.address || 'Standard Pickup',
    total, status: 'Order Placed', shippingStatus: 'Confirmed', date: new Date().toISOString().slice(0, 10)
  });
  state.cart = []; saveState(); toast('Order placed! Confirmation email sent.'); currentTab = 'orders'; render();
};

function renderOrders() {
  const list = state.orders.filter(o => o.userId === currentUser().id);
  return `
    <div class="card">
      <h2>My Orders & Shipping Status</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Order ID</th><th>Date</th><th>Total</th><th>Order Status</th><th>Shipping Status</th></tr></thead>
          <tbody>
            ${list.map(o => `<tr>
              <td><strong>${o.id}</strong></td>
              <td>${o.date}</td>
              <td>₹${o.total}</td>
              <td><span class="badge badge-pink">${o.status}</span></td>
              <td><span class="badge badge-green">${o.shippingStatus}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderShipping() {
  const u = currentUser();
  return `
    <div class="card" style="max-width:520px">
      <h2>Add / Update Shipping Address</h2>
      <form onsubmit="saveAddr(event)" style="margin-top:1rem">
        <div class="form-group"><label>Delivery Address</label><textarea id="shAddr" rows="3" required>${u.address || ''}</textarea></div>
        <button class="btn btn-primary" type="submit">Update Shipping Address</button>
      </form>
    </div>
  `;
}
window.saveAddr = (e) => { e.preventDefault(); currentUser().address = document.getElementById('shAddr').value; saveState(); toast('Shipping address updated!'); render(); };

function renderAdminProducts() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Post New Cake Product</h3>
        <form onsubmit="addCake(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Cake Name</label><input id="acName" required /></div>
          <div class="form-group"><label>Category</label><input id="acCat" required placeholder="Birthday / Anniversary" /></div>
          <div class="form-group"><label>Sub-Category</label><input id="acSub" required placeholder="Chocolate / Eggless" /></div>
          <div class="form-group"><label>Flavor</label><input id="acFlav" required /></div>
          <div class="form-group"><label>Base Price (0.5kg ₹)</label><input id="acPrice" type="number" required value="600" /></div>
          <div class="form-group"><label>Description</label><textarea id="acDesc" rows="2"></textarea></div>
          <button class="btn btn-primary" type="submit">Post Cake</button>
        </form>
      </div>
      <div class="card">
        <h3>Cake Inventory (${state.cakes.length})</h3>
        ${state.cakes.map(c => `<div class="card" style="margin-top:0.6rem"><div class="flex-between"><strong>${c.name}</strong><span>₹${c.price}</span></div><p class="muted">${c.category} • ${c.subCategory}</p></div>`).join('')}
      </div>
    </div>
  `;
}
window.addCake = (e) => {
  e.preventDefault();
  state.cakes.unshift({
    id: 'CK' + Date.now(), name: document.getElementById('acName').value,
    category: document.getElementById('acCat').value, subCategory: document.getElementById('acSub').value,
    flavor: document.getElementById('acFlav').value, price: Number(document.getElementById('acPrice').value),
    icon: 'Cake', desc: document.getElementById('acDesc').value || 'Freshly baked artisan cake.'
  });
  saveState(); toast('Cake posted!'); render();
};

function renderAdminOrders() {
  return `
    <div class="card">
      <h2>Manage Customer Orders & Shipping Status</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Order</th><th>Address</th><th>Total</th><th>Order Status</th><th>Shipping Status</th></tr></thead>
          <tbody>
            ${state.orders.map(o => `<tr>
              <td><strong>${o.id}</strong></td>
              <td>${o.address}</td>
              <td>₹${o.total}</td>
              <td>
                <select onchange="updateOrdStatus('${o.id}', this.value)">
                  ${['Order Placed','Baking','Packed','Delivered'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}
                </select>
              </td>
              <td>
                <select onchange="updateShipStatus('${o.id}', this.value)">
                  ${['Confirmed','Preparing Dispatch','Out for Delivery','Delivered'].map(s=>`<option ${o.shippingStatus===s?'selected':''}>${s}</option>`).join('')}
                </select>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
window.updateOrdStatus = (id, val) => { state.orders.find(o=>o.id===id).status = val; saveState(); toast('Order status updated.'); };
window.updateShipStatus = (id, val) => { state.orders.find(o=>o.id===id).shippingStatus = val; saveState(); toast('Shipping status updated.'); };

function render() {
  renderNav();
  const views = {
    'shop': renderShop, 'cart': renderCart, 'orders': renderOrders, 'shipping': renderShipping,
    'admin-products': renderAdminProducts, 'admin-orders': renderAdminOrders
  };
  document.getElementById('app').innerHTML = (views[currentTab] || renderShop)();
}
render();
