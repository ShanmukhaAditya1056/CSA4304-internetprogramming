const STORAGE_KEY = 'exp05_flight_v1';
const future = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

const defaultState = {
  flights: [
    { id: 'SJ-402', airline: 'SkyJet Airways', origin: 'DEL', destination: 'BOM', date: future(4), dep: '09:15', arr: '11:25', cls: 'Economy', price: 4800, totalSeats: 24, bookedSeats: ['1A', '1B', '2C'] },
    { id: 'SJ-718', airline: 'IndiGo Air', origin: 'BLR', destination: 'DXB', date: future(5), dep: '18:40', arr: '21:15', cls: 'Business', price: 22500, totalSeats: 24, bookedSeats: ['1A', '3D'] },
    { id: 'SJ-905', airline: 'Air India', origin: 'MAA', destination: 'SIN', date: future(6), dep: '23:30', arr: '06:15', cls: 'First', price: 38000, totalSeats: 24, bookedSeats: ['2A'] }
  ],
  users: [
    { id: 'U1', username: 'admin', password: 'password', role: 'admin', name: 'Airline Admin', email: 'admin@skyjet.com' },
    { id: 'U2', username: 'flyer', password: 'password', role: 'user', name: 'Vikram Menon', email: 'vikram@example.com' }
  ],
  tickets: [
    { id: 'ETK8821', userId: 'U2', flightId: 'SJ-402', seat: '2A', passengerName: 'Vikram Menon', passport: 'P982144', price: 4800, payMode: 'Credit Card', status: 'Confirmed' }
  ],
  feedback: [
    { id: 'FB1', user: 'Vikram Menon', rating: 5, text: 'Smooth online check-in and on-time departure!' }
  ],
  session: null
};

let state = loadState();
let currentTab = 'search';
let filter = { dest: '', date: '', cls: 'All' };
let chosenSeat = '';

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
  const tabs = [
    { id: 'search', label: 'Search Flights' },
    { id: 'status', label: 'Booking Status' },
    { id: 'feedback', label: 'Customer Feedback' }
  ];
  if (user?.role === 'user') tabs.push({ id: 'my-tickets', label: 'My Tickets' });
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin-flights', label: 'Manage Flights' });
    tabs.push({ id: 'admin-report', label: 'Admin Report' });
  }
  document.getElementById('mainNav').innerHTML = tabs.map(t => `<button class="${currentTab===t.id?'active':''}" onclick="switchTab('${t.id}')">${t.label}</button>`).join('');
  document.getElementById('authStatus').innerHTML = user
    ? `<span class="badge badge-sky">${user.role.toUpperCase()}</span><span>${user.name}</span><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`
    : `<button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button><button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Register</button>`;
}

window.switchTab = (t) => { currentTab = t; render(); };
window.logout = () => { state.session = null; saveState(); currentTab = 'search'; toast('Logged out.'); render(); };

window.showAuthModal = (mode = 'login') => {
  openModal(`
    <div class="modal-header"><h2>${mode==='login'?'Login':mode==='register'?'Register':'Forgot Password'}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="lUser" required placeholder="flyer or admin" /></div>
        <div class="form-group"><label>Password</label><input id="lPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div class="flex-between" style="margin-top:0.8rem">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('flyer')">Demo Flyer</button>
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
        <div class="form-group"><label>Username</label><input id="fUser" required /></div>
        <div class="form-group"><label>New Password</label><input id="fPass" type="password" required /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Reset Password</button>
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
window.handleForgot = (e) => {
  e.preventDefault();
  const u = state.users.find(i => i.username === document.getElementById('fUser').value.trim());
  if (!u) return toast('User not found.');
  u.password = document.getElementById('fPass').value; saveState(); closeModal(); toast('Password updated!'); showAuthModal('login');
};

function renderSearch() {
  const list = state.flights.filter(f =>
    (!filter.dest || f.destination.toLowerCase().includes(filter.dest.toLowerCase())) &&
    (!filter.date || f.date === filter.date) &&
    (filter.cls === 'All' || f.cls === filter.cls)
  );
  return `
    <div class="hero">
      <h1>Book Flights Worldwide</h1>
      <p>Real-time GDS seat inventory, cabin selection, instant e-tickets, and itinerary management.</p>
      <div class="search-bar">
        <input id="flDest" value="${filter.dest}" placeholder="Destination (e.g. BOM, DXB, SIN)" />
        <input id="flDate" type="date" value="${filter.date}" />
        <select id="flCls"><option value="All">All Classes</option><option>Economy</option><option>Business</option><option>First</option></select>
        <button class="btn btn-primary" onclick="applyFlightFilter()">Search Flights</button>
      </div>
    </div>
    ${list.map(f => {
      const avail = f.totalSeats - f.bookedSeats.length;
      return `
        <div class="card">
          <div class="flex-between">
            <div>
              <h3>${f.id} • ${f.airline} <span class="badge badge-sky">${f.cls}</span></h3>
              <p><strong>${f.origin} (${f.dep}) → ${f.destination} (${f.arr})</strong> • ${f.date}</p>
              <p class="muted">${avail} seats available</p>
            </div>
            <div style="text-align:right">
              <div style="font-size:1.25rem; font-weight:800; color:var(--primary)">₹${f.price}</div>
              <button class="btn btn-primary btn-sm" style="margin-top:0.4rem" onclick="openBookFlight('${f.id}')">Select Seat & Book</button>
            </div>
          </div>
        </div>
      `;
    }).join('')}
  `;
}

window.applyFlightFilter = () => {
  filter = { dest: document.getElementById('flDest').value.trim(), date: document.getElementById('flDate').value, cls: document.getElementById('flCls').value };
  render();
};

window.openBookFlight = (flightId) => {
  if (!currentUser()) { toast('Please login first.'); return showAuthModal('login'); }
  chosenSeat = '';
  renderFlightModal(flightId);
};

function renderFlightModal(flightId) {
  const f = state.flights.find(x => x.id === flightId);
  const cols = ['A', 'B', 'C', 'D', 'E', 'F'];
  let grid = '';
  for (let row = 1; row <= 4; row++) {
    for (const c of cols) {
      const code = `${row}${c}`;
      const isBooked = f.bookedSeats.includes(code);
      grid += `<div class="seat ${isBooked?'booked':chosenSeat===code?'selected':'avail'}" onclick="${isBooked?'':`pickFlightSeat('${flightId}','${code}')`}">${code}</div>`;
    }
  }
  openModal(`
    <div class="modal-header"><h2>Book ${f.id} (${f.origin}→${f.destination})</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <div class="seat-grid">${grid}</div>
    <form onsubmit="confirmFlightTicket(event, '${flightId}')">
      <div class="form-group"><label>Passenger Name</label><input id="fpName" value="${currentUser().name}" required /></div>
      <div class="form-group"><label>Passport / ID No</label><input id="fpPass" required placeholder="P1234567" /></div>
      <div class="form-group"><label>Payment Method</label><select id="fpPay"><option>Credit Card</option><option>UPI</option><option>Net Banking</option></select></div>
      <p style="margin-bottom:0.8rem"><strong>Seat:</strong> ${chosenSeat || 'Select a seat above'} • <strong>Fare:</strong> ₹${f.price}</p>
      <button class="btn btn-primary" style="width:100%" type="submit" ${!chosenSeat?'disabled':''}>Pay & Issue E-Ticket</button>
    </form>
  `);
}

window.pickFlightSeat = (flightId, code) => { chosenSeat = code; renderFlightModal(flightId); };

window.confirmFlightTicket = (e, flightId) => {
  e.preventDefault();
  const f = state.flights.find(x => x.id === flightId);
  f.bookedSeats.push(chosenSeat);
  const id = 'ETK' + Math.floor(1000 + Math.random() * 9000);
  state.tickets.unshift({
    id, userId: currentUser().id, flightId, seat: chosenSeat,
    passengerName: document.getElementById('fpName').value,
    passport: document.getElementById('fpPass').value,
    price: f.price, payMode: document.getElementById('fpPay').value, status: 'Confirmed'
  });
  saveState(); closeModal(); toast(`E-Ticket ${id} emailed to ${currentUser().email}!`); currentTab = 'my-tickets'; render();
};

function renderStatus() {
  return `
    <div class="card" style="max-width:560px">
      <h2>View Booking Status</h2>
      <div class="form-group" style="margin-top:0.8rem"><label>E-Ticket ID</label><input id="chkId" placeholder="e.g. ETK8821" /></div>
      <button class="btn btn-primary" onclick="checkStatus()">Check Status</button>
      <div id="statusOut" style="margin-top:1rem"></div>
    </div>
  `;
}
window.checkStatus = () => {
  const t = state.tickets.find(x => x.id === document.getElementById('chkId').value.trim());
  const out = document.getElementById('statusOut');
  if (!t) { out.innerHTML = `<p class="muted">Ticket not found.</p>`; return; }
  const f = state.flights.find(x => x.id === t.flightId);
  out.innerHTML = `<div class="card"><p><strong>${t.id}</strong> — <span class="badge ${t.status==='Confirmed'?'badge-green':'badge-red'}">${t.status}</span></p><p>${f.origin} → ${f.destination} | Seat ${t.seat} | ${t.passengerName}</p></div>`;
};

function renderMyTickets() {
  const list = state.tickets.filter(t => t.userId === currentUser().id);
  return `
    <div class="card">
      <h2>My E-Tickets & Itineraries</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Ticket ID</th><th>Flight</th><th>Seat</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${list.map(t => {
              const f = state.flights.find(x => x.id === t.flightId);
              return `<tr>
                <td><strong>${t.id}</strong></td>
                <td>${f.id} (${f.origin}→${f.destination}) on ${f.date}</td>
                <td>${t.seat}</td>
                <td><span class="badge ${t.status==='Confirmed'?'badge-green':'badge-red'}">${t.status}</span></td>
                <td>
                  <button class="btn btn-outline btn-sm" onclick="printEticket('${t.id}')">Print</button>
                  ${t.status==='Confirmed'?`<button class="btn btn-danger btn-sm" onclick="cancelEticket('${t.id}')">Cancel</button>`:''}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
window.printEticket = (id) => {
  const t = state.tickets.find(x => x.id === id);
  const f = state.flights.find(x => x.id === t.flightId);
  openModal(`
    <div class="modal-header"><h2>Boarding Pass / E-Ticket</h2><button class="btn btn-outline btn-sm no-print" onclick="closeModal()">✕</button></div>
    <p><strong>Ticket:</strong> ${t.id} | <strong>Status:</strong> ${t.status}</p>
    <p><strong>Passenger:</strong> ${t.passengerName} (Passport: ${t.passport})</p>
    <p><strong>Flight:</strong> ${f.id} ${f.airline} (${f.cls})</p>
    <p><strong>Route:</strong> ${f.origin} ${f.dep} → ${f.destination} ${f.arr} on ${f.date}</p>
    <p><strong>Seat:</strong> ${t.seat} | <strong>Paid:</strong> ₹${t.price}</p>
    <button class="btn btn-primary no-print" style="margin-top:1rem" onclick="window.print()">Print E-Ticket</button>
  `);
};
window.cancelEticket = (id) => {
  const t = state.tickets.find(x => x.id === id);
  t.status = 'Cancelled';
  const f = state.flights.find(x => x.id === t.flightId);
  if (f) f.bookedSeats = f.bookedSeats.filter(s => s !== t.seat);
  saveState(); toast('Ticket cancelled.'); render();
};

function renderFeedback() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Submit Customer Feedback</h3>
        <form onsubmit="addFeedback(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Your Name</label><input id="fbName" value="${currentUser()?.name || ''}" required /></div>
          <div class="form-group"><label>Rating</label><select id="fbRate"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></div>
          <div class="form-group"><label>Comments</label><textarea id="fbText" rows="3" required></textarea></div>
          <button class="btn btn-primary" type="submit">Submit Feedback</button>
        </form>
      </div>
      <div class="card">
        <h3>Recent Flyer Reviews</h3>
        ${state.feedback.map(f => `<div class="card" style="margin-top:0.7rem"><strong>${f.user} (${'★'.repeat(f.rating)})</strong><p class="muted">${f.text}</p></div>`).join('')}
      </div>
    </div>
  `;
}
window.addFeedback = (e) => {
  e.preventDefault();
  state.feedback.unshift({ id: 'FB' + Date.now(), user: document.getElementById('fbName').value, rating: Number(document.getElementById('fbRate').value), text: document.getElementById('fbText').value });
  saveState(); toast('Thank you for your feedback!'); render();
};

function renderAdminFlights() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Add Flight Schedule</h3>
        <form onsubmit="addFlight(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Flight Code</label><input id="afId" required placeholder="SJ-550" /></div>
          <div class="form-group"><label>Airline</label><input id="afAir" value="SkyJet Airways" required /></div>
          <div class="form-group"><label>Origin</label><input id="afOrig" required placeholder="DEL" /></div>
          <div class="form-group"><label>Destination</label><input id="afDest" required placeholder="GOI" /></div>
          <div class="form-group"><label>Date</label><input id="afDate" type="date" value="${future(5)}" required /></div>
          <div class="form-group"><label>Class</label><select id="afCls"><option>Economy</option><option>Business</option><option>First</option></select></div>
          <div class="form-group"><label>Fare (₹)</label><input id="afPrice" type="number" value="5500" required /></div>
          <button class="btn btn-primary" type="submit">Add Flight</button>
        </form>
      </div>
      <div class="card">
        <h3>Flight Inventory</h3>
        ${state.flights.map(f => `<div class="card" style="margin-top:0.7rem"><strong>${f.id}</strong> ${f.origin}→${f.destination} (${f.cls}) • ₹${f.price} • ${f.totalSeats - f.bookedSeats.length} left</div>`).join('')}
      </div>
    </div>
  `;
}
window.addFlight = (e) => {
  e.preventDefault();
  state.flights.unshift({
    id: document.getElementById('afId').value, airline: document.getElementById('afAir').value,
    origin: document.getElementById('afOrig').value, destination: document.getElementById('afDest').value,
    date: document.getElementById('afDate').value, dep: '10:00', arr: '12:30',
    cls: document.getElementById('afCls').value, price: Number(document.getElementById('afPrice').value),
    totalSeats: 24, bookedSeats: []
  });
  saveState(); toast('Flight added!'); render();
};

function renderAdminReport() {
  const active = state.tickets.filter(t => t.status === 'Confirmed');
  return `
    <div class="card">
      <h2>Airline Admin Report</h2>
      <p style="margin-top:0.6rem"><strong>Scheduled Flights:</strong> ${state.flights.length}</p>
      <p><strong>Confirmed Tickets:</strong> ${active.length}</p>
      <p><strong>Total Revenue:</strong> ₹${active.reduce((s,t)=>s+t.price,0)}</p>
      <p><strong>Registered Users:</strong> ${state.users.length}</p>
      <button class="btn btn-outline btn-sm" style="margin-top:1rem" onclick="window.print()">Print Report</button>
    </div>
  `;
}

function render() {
  renderNav();
  const views = {
    'search': renderSearch, 'status': renderStatus, 'feedback': renderFeedback,
    'my-tickets': renderMyTickets, 'admin-flights': renderAdminFlights, 'admin-report': renderAdminReport
  };
  document.getElementById('app').innerHTML = (views[currentTab] || renderSearch)();
}
render();
