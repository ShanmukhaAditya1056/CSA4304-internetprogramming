const STORAGE_KEY = 'exp03_bus_v1';
const today = new Date().toISOString().slice(0, 10);

const defaultState = {
  categories: ['Volvo AC', 'Sleeper Coach', 'Semi-Sleeper Coach', 'Luxury Express'],
  buses: [
    { id: 'BUS1', name: 'Swift Volvo 9400', category: 'Volvo AC', from: 'Chennai', to: 'Bangalore', date: today, time: '22:00', price: 850, totalSeats: 20, bookedSeats: [2, 5, 6], location: 'Koyambedu Terminal -> Majestic', desc: 'Multi-axle AC Volvo with Wi-Fi and charging ports.', photo: '' },
    { id: 'BUS2', name: 'NightRider Sleeper', category: 'Sleeper Coach', from: 'Bangalore', to: 'Hyderabad', date: today, time: '21:30', price: 1100, totalSeats: 20, bookedSeats: [1, 4], location: 'Madiwala -> MGBS', desc: 'Full-flat sleeper berths with blankets and water.', photo: '' },
    { id: 'BUS3', name: 'Coastal Express', category: 'Semi-Sleeper Coach', from: 'Chennai', to: 'Pondicherry', date: today, time: '07:30', price: 420, totalSeats: 20, bookedSeats: [3], location: 'Guindy -> ECR Bus Stand', desc: 'Scenic coastal morning express via East Coast Road.', photo: '' }
  ],
  users: [
    { id: 'U1', username: 'admin', password: 'password', role: 'admin', name: 'Fleet Admin', email: 'admin@swiftbus.com' },
    { id: 'U2', username: 'rider', password: 'password', role: 'user', name: 'Rohan Verma', email: 'rohan@example.com' }
  ],
  bookings: [
    { id: 'BT101', userId: 'U2', busId: 'BUS1', seats: [2], passengerName: 'Rohan Verma', phone: '9876501234', total: 850, status: 'Confirmed', date: today }
  ],
  comments: [
    { id: 'C1', busId: 'BUS1', userName: 'Rohan Verma', text: 'Very punctual departure and clean AC cabin!' }
  ],
  news: [
    { id: 'N1', title: 'New Midnight Volvo Service', body: 'Daily Volvo AC added between Chennai and Bangalore.', date: today },
    { id: 'N2', title: 'Festival Discount', body: 'Zero convenience fee on weekend bookings.', date: today }
  ],
  session: null
};

let state = loadState();
let currentTab = 'search';
let filter = { from: '', to: '', date: '' };
let selectedSeats = [];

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
  const tabs = [{ id: 'search', label: 'Search Buses' }, { id: 'news', label: 'Travel News' }];
  if (user?.role === 'user') {
    tabs.push({ id: 'my-tickets', label: 'My Bookings' });
    tabs.push({ id: 'account', label: 'Change Password' });
  }
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin-buses', label: 'Buses & Categories' });
    tabs.push({ id: 'admin-users', label: 'Users & News' });
    tabs.push({ id: 'admin-reports', label: 'Reports' });
  }
  document.getElementById('mainNav').innerHTML = tabs.map(t => `<button class="${currentTab===t.id?'active':''}" onclick="switchTab('${t.id}')">${t.label}</button>`).join('');
  document.getElementById('authStatus').innerHTML = user
    ? `<span class="badge badge-red">${user.role.toUpperCase()}</span><span>${user.name}</span><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`
    : `<button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button><button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Register</button>`;
}

window.switchTab = (t) => { currentTab = t; render(); };
window.logout = () => { state.session = null; saveState(); currentTab = 'search'; toast('Logged out.'); render(); };

window.showAuthModal = (mode = 'login') => {
  openModal(`
    <div class="modal-header"><h2>${mode==='login'?'Login':mode==='register'?'User Registration':'Forgot Password'}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="lUser" required placeholder="rider or admin" /></div>
        <div class="form-group"><label>Password</label><input id="lPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div class="flex-between" style="margin-top:0.8rem">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('rider')">Demo User</button>
        <button class="btn btn-outline btn-sm" onclick="quickLogin('admin')">Demo Admin</button>
        <button class="btn btn-outline btn-sm" onclick="showAuthModal('forgot')">Forgot Password?</button>
      </div>
    ` : mode === 'register' ? `
      <form onsubmit="handleRegister(event)">
        <div class="form-group"><label>Full Name</label><input id="rName" required /></div>
        <div class="form-group"><label>Username</label><input id="rUser" required /></div>
        <div class="form-group"><label>Email</label><input id="rEmail" type="email" required /></div>
        <div class="form-group"><label>Password</label><input id="rPass" type="password" required /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Register</button>
      </form>
    ` : `
      <form onsubmit="handleForgot(event)">
        <div class="form-group"><label>Registered Username</label><input id="fUser" required /></div>
        <div class="form-group"><label>New Password</label><input id="fPass" type="password" required /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Reset Password</button>
      </form>
    `}
  `);
};

window.quickLogin = (u) => { const user = state.users.find(x => x.username === u); state.session = { userId: user.id }; saveState(); closeModal(); toast(`Welcome ${user.name}`); render(); };
window.handleLogin = (e) => {
  e.preventDefault();
  const user = state.users.find(x => x.username === document.getElementById('lUser').value.trim() && x.password === document.getElementById('lPass').value);
  if (!user) return toast('Invalid login.');
  state.session = { userId: user.id }; saveState(); closeModal(); toast(`Welcome ${user.name}`); render();
};
window.handleRegister = (e) => {
  e.preventDefault();
  const username = document.getElementById('rUser').value.trim();
  if (state.users.some(u => u.username === username)) return toast('Username exists.');
  const u = { id: 'U' + Date.now(), username, password: document.getElementById('rPass').value, role: 'user', name: document.getElementById('rName').value, email: document.getElementById('rEmail').value };
  state.users.push(u); state.session = { userId: u.id }; saveState(); closeModal(); toast('Registered!'); render();
};
window.handleForgot = (e) => {
  e.preventDefault();
  const u = state.users.find(x => x.username === document.getElementById('fUser').value.trim());
  if (!u) return toast('Username not found.');
  u.password = document.getElementById('fPass').value; saveState(); closeModal(); toast('Password reset! Please login.'); showAuthModal('login');
};

function renderSearch() {
  const list = state.buses.filter(b =>
    (!filter.from || b.from.toLowerCase().includes(filter.from.toLowerCase())) &&
    (!filter.to || b.to.toLowerCase().includes(filter.to.toLowerCase())) &&
    (!filter.date || b.date === filter.date)
  );
  return `
    <div class="hero">
      <h1>Book Bus Tickets Online</h1>
      <p>Search by route, date, and time. Select your seats and get instant e-ticket confirmation.</p>
      <div class="search-bar">
        <input id="fFrom" value="${filter.from}" placeholder="From City (e.g. Chennai)" />
        <input id="fTo" value="${filter.to}" placeholder="To City (e.g. Bangalore)" />
        <input id="fDate" type="date" value="${filter.date}" />
        <button class="btn btn-primary" onclick="applySearch()">Search Buses</button>
      </div>
    </div>
    <div class="grid">
      ${list.map(b => {
        const avail = b.totalSeats - b.bookedSeats.length;
        const busComments = state.comments.filter(c => c.busId === b.id);
        return `
          <div class="card">
            <div class="flex-between">
              <span class="badge badge-blue">${b.category}</span>
              <span class="badge ${avail>0?'badge-green':'badge-red'}">${avail} Seats Left</span>
            </div>
            <h3 style="margin-top:0.5rem">${b.name}</h3>
            <p><strong>${b.from} → ${b.to}</strong> • ${b.date} at ${b.time}</p>
            <p class="muted">${b.location}</p>
            <p style="font-size:0.85rem; margin:0.4rem 0">${b.desc}</p>
            <div class="flex-between" style="margin-top:0.75rem">
              <strong style="color:var(--primary); font-size:1.1rem">₹${b.price}</strong>
              <div style="display:flex; gap:0.4rem">
                <button class="btn btn-outline btn-sm" onclick="openComments('${b.id}')">Comments (${busComments.length})</button>
                <button class="btn btn-primary btn-sm" onclick="openSeatPicker('${b.id}')">Select Seats</button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

window.applySearch = () => {
  filter.from = document.getElementById('fFrom').value.trim();
  filter.to = document.getElementById('fTo').value.trim();
  filter.date = document.getElementById('fDate').value;
  render();
};

window.openSeatPicker = (busId) => {
  const user = currentUser();
  if (!user) { toast('Please login to book seats.'); return showAuthModal('login'); }
  selectedSeats = [];
  renderSeatModal(busId);
};

function renderSeatModal(busId) {
  const b = state.buses.find(x => x.id === busId);
  let seatsHtml = '';
  for (let i = 1; i <= b.totalSeats; i++) {
    const isBooked = b.bookedSeats.includes(i);
    const isSel = selectedSeats.includes(i);
    seatsHtml += `<div class="seat ${isBooked?'booked':isSel?'selected':'avail'}" onclick="${isBooked?'':`toggleSeat('${busId}', ${i})`}">S${i}</div>`;
  }
  openModal(`
    <div class="modal-header"><h2>Select Seats — ${b.name}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <p class="muted" style="text-align:center">${b.from} → ${b.to} | ₹${b.price}/seat</p>
    <div class="seat-grid">${seatsHtml}</div>
    <form onsubmit="confirmBusBooking(event, '${busId}')">
      <div class="form-group"><label>Passenger Name</label><input id="pName" value="${currentUser().name}" required /></div>
      <div class="form-group"><label>Phone Number</label><input id="pPhone" required placeholder="9876543210" /></div>
      <div class="form-group"><label>Payment Method</label><select id="pPay"><option>UPI</option><option>Credit Card</option><option>Net Banking</option></select></div>
      <p style="margin-bottom:0.8rem"><strong>Selected:</strong> ${selectedSeats.length ? selectedSeats.map(s=>'S'+s).join(', ') : 'None'} • <strong>Total: ₹${selectedSeats.length * b.price}</strong></p>
      <button class="btn btn-primary" style="width:100%" type="submit" ${selectedSeats.length===0?'disabled':''}>Pay & Book Ticket</button>
    </form>
  `);
}

window.toggleSeat = (busId, num) => {
  if (selectedSeats.includes(num)) selectedSeats = selectedSeats.filter(x => x !== num);
  else selectedSeats.push(num);
  renderSeatModal(busId);
};

window.confirmBusBooking = (e, busId) => {
  e.preventDefault();
  const b = state.buses.find(x => x.id === busId);
  b.bookedSeats.push(...selectedSeats);
  state.bookings.unshift({
    id: 'BT' + Math.floor(1000 + Math.random() * 9000),
    userId: currentUser().id,
    busId,
    seats: [...selectedSeats],
    passengerName: document.getElementById('pName').value,
    phone: document.getElementById('pPhone').value,
    total: selectedSeats.length * b.price,
    status: 'Confirmed',
    date: b.date
  });
  saveState(); closeModal(); toast('Ticket booked! Confirmation email sent.'); currentTab = 'my-tickets'; render();
};

window.openComments = (busId) => {
  const b = state.buses.find(x => x.id === busId);
  const list = state.comments.filter(c => c.busId === busId);
  openModal(`
    <div class="modal-header"><h2>Comments — ${b.name}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <div style="margin-bottom:1rem">
      ${list.length ? list.map(c => `<div class="card" style="padding:0.75rem; margin-bottom:0.5rem"><strong>${c.userName}</strong><p class="muted">${c.text}</p></div>`).join('') : '<p class="muted">No comments yet.</p>'}
    </div>
    ${currentUser() ? `
      <form onsubmit="postComment(event, '${busId}')">
        <div class="form-group"><label>Post a Comment</label><textarea id="cmText" rows="2" required></textarea></div>
        <button class="btn btn-primary btn-sm" type="submit">Post Comment</button>
      </form>
    ` : '<p class="muted">Login to post a comment.</p>'}
  `);
};

window.postComment = (e, busId) => {
  e.preventDefault();
  state.comments.unshift({ id: 'C' + Date.now(), busId, userName: currentUser().name, text: document.getElementById('cmText').value });
  saveState(); openComments(busId); toast('Comment posted!');
};

function renderNews() {
  return `
    <div class="card"><h2>Latest Bus & Route News</h2>
      ${state.news.map(n => `<div class="card" style="margin-top:0.8rem"><h4>${n.title}</h4><p class="muted">${n.date}</p><p style="margin-top:0.3rem">${n.body}</p></div>`).join('')}
    </div>
  `;
}

function renderMyTickets() {
  const list = state.bookings.filter(b => b.userId === currentUser().id);
  return `
    <div class="card">
      <h2>My Booking History</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Ticket ID</th><th>Bus</th><th>Seats</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${list.length ? list.map(bk => {
              const bus = state.buses.find(x => x.id === bk.busId);
              return `<tr>
                <td><strong>${bk.id}</strong></td>
                <td>${bus ? bus.name : bk.busId}<br><span class="muted">${bus ? `${bus.from}→${bus.to} (${bus.date})` : ''}</span></td>
                <td>${bk.seats.map(s=>'S'+s).join(', ')}</td>
                <td>₹${bk.total}</td>
                <td><span class="badge ${bk.status==='Confirmed'?'badge-green':'badge-red'}">${bk.status}</span></td>
                <td>${bk.status==='Confirmed' ? `<button class="btn btn-danger btn-sm" onclick="cancelTicket('${bk.id}')">Cancel Ticket</button>` : 'Cancelled'}</td>
              </tr>`;
            }).join('') : '<tr><td colspan="6" class="muted">No bookings found.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

window.cancelTicket = (id) => {
  const bk = state.bookings.find(x => x.id === id);
  if (!bk || bk.status === 'Cancelled') return;
  bk.status = 'Cancelled';
  const bus = state.buses.find(x => x.id === bk.busId);
  if (bus) bus.bookedSeats = bus.bookedSeats.filter(s => !bk.seats.includes(s));
  saveState(); toast('Booking cancelled & seats released.'); render();
};

function renderAccount() {
  return `
    <div class="card" style="max-width:460px">
      <h2>Change Password</h2>
      <form onsubmit="changePass(event)" style="margin-top:1rem">
        <div class="form-group"><label>New Password</label><input id="newPass" type="password" required /></div>
        <button class="btn btn-primary" type="submit">Update Password</button>
      </form>
    </div>
  `;
}
window.changePass = (e) => {
  e.preventDefault();
  currentUser().password = document.getElementById('newPass').value;
  saveState(); toast('Password changed!'); render();
};

function renderAdminBuses() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Add Bus Category</h3>
        <form onsubmit="addCat(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Category Name</label><input id="catName" required placeholder="e.g. AC Sleeper" /></div>
          <button class="btn btn-primary btn-sm" type="submit">Add Category</button>
        </form>
        <p class="muted" style="margin-top:0.75rem">Categories: ${state.categories.join(', ')}</p>
        <hr style="margin:1rem 0; border-color:var(--border)">
        <h3>Add / Update Bus</h3>
        <form onsubmit="addBus(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Bus Name</label><input id="bName" required /></div>
          <div class="form-group"><label>Category</label><select id="bCat">${state.categories.map(c=>`<option>${c}</option>`).join('')}</select></div>
          <div class="form-group"><label>From</label><input id="bFrom" required /></div>
          <div class="form-group"><label>To</label><input id="bTo" required /></div>
          <div class="form-group"><label>Time</label><input id="bTime" value="20:00" required /></div>
          <div class="form-group"><label>Fare (₹)</label><input id="bPrice" type="number" value="750" required /></div>
          <div class="form-group"><label>Location of Tour</label><input id="bLoc" required /></div>
          <div class="form-group"><label>Description</label><textarea id="bDesc" rows="2"></textarea></div>
          <button class="btn btn-primary" type="submit">Save Bus</button>
        </form>
      </div>
      <div class="card">
        <h3>Fleet List (${state.buses.length})</h3>
        ${state.buses.map(b => `
          <div class="card" style="margin-top:0.75rem">
            <div class="flex-between"><strong>${b.name} (${b.category})</strong><span>₹${b.price}</span></div>
            <p class="muted">${b.from} → ${b.to} | ${b.totalSeats - b.bookedSeats.length}/${b.totalSeats} avail</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

window.addCat = (e) => {
  e.preventDefault();
  state.categories.push(document.getElementById('catName').value.trim());
  saveState(); toast('Category added!'); render();
};
window.addBus = (e) => {
  e.preventDefault();
  state.buses.unshift({
    id: 'BUS' + Date.now(),
    name: document.getElementById('bName').value,
    category: document.getElementById('bCat').value,
    from: document.getElementById('bFrom').value,
    to: document.getElementById('bTo').value,
    date: today,
    time: document.getElementById('bTime').value,
    price: Number(document.getElementById('bPrice').value),
    totalSeats: 20,
    bookedSeats: [],
    location: document.getElementById('bLoc').value,
    desc: document.getElementById('bDesc').value || 'Comfortable intercity coach.',
    photo: ''
  });
  saveState(); toast('Bus added!'); render();
};

function renderAdminUsers() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Registered Users</h3>
        <table><thead><tr><th>Name</th><th>Username</th><th>Role</th></tr></thead>
        <tbody>${state.users.map(u=>`<tr><td>${u.name}</td><td>${u.username}</td><td>${u.role}</td></tr>`).join('')}</tbody></table>
      </div>
      <div class="card">
        <h3>Post Travel News</h3>
        <form onsubmit="addNews(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Title</label><input id="nTitle" required /></div>
          <div class="form-group"><label>Body</label><textarea id="nBody" rows="3" required></textarea></div>
          <button class="btn btn-primary" type="submit">Publish News</button>
        </form>
      </div>
    </div>
  `;
}
window.addNews = (e) => {
  e.preventDefault();
  state.news.unshift({ id: 'N' + Date.now(), title: document.getElementById('nTitle').value, body: document.getElementById('nBody').value, date: today });
  saveState(); toast('News published!'); render();
};

function renderAdminReports() {
  const confirmed = state.bookings.filter(b => b.status === 'Confirmed');
  const revenue = confirmed.reduce((s, b) => s + b.total, 0);
  return `
    <div class="card">
      <h2>System Report</h2>
      <p style="margin-top:0.6rem"><strong>Total Buses:</strong> ${state.buses.length}</p>
      <p><strong>Total Confirmed Bookings:</strong> ${confirmed.length}</p>
      <p><strong>Total Revenue:</strong> ₹${revenue}</p>
      <p><strong>Cancelled Bookings:</strong> ${state.bookings.filter(b=>b.status==='Cancelled').length}</p>
      <button class="btn btn-outline btn-sm" style="margin-top:1rem" onclick="window.print()">Print Report</button>
    </div>
  `;
}

function render() {
  renderNav();
  const views = {
    'search': renderSearch, 'news': renderNews, 'my-tickets': renderMyTickets, 'account': renderAccount,
    'admin-buses': renderAdminBuses, 'admin-users': renderAdminUsers, 'admin-reports': renderAdminReports
  };
  document.getElementById('app').innerHTML = (views[currentTab] || renderSearch)();
}
render();
