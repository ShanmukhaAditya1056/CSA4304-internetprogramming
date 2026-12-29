const STORAGE_KEY = 'exp04_train_v1';
const future = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

const defaultState = {
  trains: [
    { id: '12627', name: 'Karnataka Express', zone: 'SWR', origin: 'Bangalore', destination: 'New Delhi', via: 'Secunderabad, Bhopal, Agra', time: '19:20', date: future(3), seats: { SL: 18, '3A': 10, '2A': 6, '1A': 2 }, fares: { SL: 750, '3A': 1950, '2A': 2850, '1A': 4750 } },
    { id: '12007', name: 'Shatabdi Express', zone: 'SR', origin: 'Chennai', destination: 'Bangalore', via: 'Katpadi, Jolarpettai', time: '06:00', date: future(3), seats: { SL: 25, '3A': 12, '2A': 8, '1A': 4 }, fares: { SL: 420, '3A': 980, '2A': 1450, '1A': 2200 } },
    { id: '12951', name: 'Mumbai Rajdhani', zone: 'WR', origin: 'Mumbai', destination: 'New Delhi', via: 'Surat, Vadodara, Kota', time: '17:00', date: future(4), seats: { SL: 0, '3A': 5, '2A': 4, '1A': 2 }, fares: { SL: 850, '3A': 2100, '2A': 3100, '1A': 5200 } }
  ],
  users: [
    { id: 'U1', username: 'admin', password: 'password', role: 'admin', name: 'Railway Admin' },
    { id: 'U2', username: 'passenger', password: 'password', role: 'user', name: 'Ananya Iyer' }
  ],
  reservations: [
    { pnr: '4829103847', userId: 'U2', trainId: '12007', date: future(3), classType: '3A', passengers: [{ name: 'Ananya Iyer', age: 22, gender: 'F' }], fare: 980, payMode: 'Online (UPI)', pnrStatus: 'Confirmed', refundStatus: 'None', refundAmount: 0, bookedOn: future(0) },
    { pnr: '7391048291', userId: 'U2', trainId: '12627', date: future(3), classType: 'SL', passengers: [{ name: 'Ananya Iyer', age: 22, gender: 'F' }], fare: 750, payMode: 'Offline Counter', pnrStatus: 'RAC', refundStatus: 'None', refundAmount: 0, bookedOn: future(0) }
  ],
  refundRules: [
    { label: '48+ hours before departure', percent: 90 },
    { label: '12 to 48 hours before departure', percent: 75 },
    { label: 'Less than 12 hours', percent: 50 }
  ],
  session: null
};

let state = loadState();
let currentTab = 'search';
let search = { origin: '', dest: '', date: '', cls: 'All' };

function loadState() {
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : structuredClone(defaultState); }
  catch { return structuredClone(defaultState); }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function toast(m) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = m;
  document.getElementById('toasts').appendChild(el); setTimeout(() => el.remove(), 3200);
}
function openModal(html) { document.getElementById('modalContent').innerHTML = html; document.getElementById('modalBackdrop').classList.remove('hidden'); }
function closeModal() { document.getElementById('modalBackdrop').classList.add('hidden'); }
document.getElementById('modalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'modalBackdrop') closeModal(); });
function currentUser() { return state.users.find(u => u.id === state.session?.userId) || null; }

function renderNav() {
  const user = currentUser();
  const tabs = [
    { id: 'search', label: 'Search Trains' },
    { id: 'pnr', label: 'PNR Status & Cancel' }
  ];
  if (user?.role === 'user') tabs.push({ id: 'my-bookings', label: 'My Tickets' });
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin-trains', label: 'Trains & Fares' });
    tabs.push({ id: 'admin-refunds', label: 'Payments & Refunds' });
  }
  document.getElementById('mainNav').innerHTML = tabs.map(t => `<button class="${currentTab===t.id?'active':''}" onclick="switchTab('${t.id}')">${t.label}</button>`).join('');
  document.getElementById('authStatus').innerHTML = user
    ? `<span class="badge badge-blue">${user.role.toUpperCase()}</span><span>${user.name}</span><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`
    : `<button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button><button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Register</button>`;
}

window.switchTab = (t) => { currentTab = t; render(); };
window.logout = () => { state.session = null; saveState(); currentTab = 'search'; toast('Logged out.'); render(); };

window.showAuthModal = (mode = 'login') => {
  openModal(`
    <div class="modal-header"><h2>${mode==='login'?'Railway Login':'Passenger Registration'}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="lUser" required placeholder="passenger or admin" /></div>
        <div class="form-group"><label>Password</label><input id="lPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div style="margin-top:0.8rem; display:flex; gap:0.5rem;">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('passenger')">Demo Passenger</button>
        <button class="btn btn-outline btn-sm" onclick="quickLogin('admin')">Demo Admin</button>
      </div>
    ` : `
      <form onsubmit="handleRegister(event)">
        <div class="form-group"><label>Full Name</label><input id="rName" required /></div>
        <div class="form-group"><label>Username</label><input id="rUser" required /></div>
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
  if (!x) return toast('Invalid credentials.');
  state.session = { userId: x.id }; saveState(); closeModal(); toast(`Welcome ${x.name}`); render();
};
window.handleRegister = (e) => {
  e.preventDefault();
  const username = document.getElementById('rUser').value.trim();
  if (state.users.some(i => i.username === username)) return toast('Username taken.');
  const u = { id: 'U' + Date.now(), username, password: document.getElementById('rPass').value, role: 'user', name: document.getElementById('rName').value };
  state.users.push(u); state.session = { userId: u.id }; saveState(); closeModal(); toast('Registered!'); render();
};

function renderSearch() {
  const list = state.trains.filter(t =>
    (!search.origin || t.origin.toLowerCase().includes(search.origin.toLowerCase())) &&
    (!search.dest || t.destination.toLowerCase().includes(search.dest.toLowerCase())) &&
    (!search.date || t.date === search.date)
  );
  return `
    <div class="hero">
      <h1>Online Railway Reservation</h1>
      <p>Search trains, check real-time seat availability across SL, 3A, 2A, and 1A classes, pay online/offline, and get instant PNR.</p>
      <div class="search-bar">
        <input id="tOrig" value="${search.origin}" placeholder="Origin Station" />
        <input id="tDest" value="${search.dest}" placeholder="Destination Station" />
        <input id="tDate" type="date" value="${search.date}" />
        <select id="tCls"><option value="All">All Classes</option><option>SL</option><option>3A</option><option>2A</option><option>1A</option></select>
        <button class="btn btn-primary" onclick="applySearch()">Find Trains</button>
      </div>
    </div>

    ${list.map(t => `
      <div class="card">
        <div class="flex-between">
          <div>
            <h3>${t.id} — ${t.name} <span class="badge badge-blue">Zone: ${t.zone}</span></h3>
            <p><strong>${t.origin} → ${t.destination}</strong> • Departure: ${t.date} at ${t.time}</p>
            <p class="muted">Via: ${t.via}</p>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap">
            ${Object.keys(t.seats).filter(c => search.cls === 'All' || search.cls === c).map(c => `
              <button class="btn btn-outline btn-sm" onclick="bookTrainModal('${t.id}', '${c}')">
                ${c}: ₹${t.fares[c]} (${t.seats[c] > 0 ? t.seats[c] + ' Avail' : 'WL'})
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `).join('')}
  `;
}

window.applySearch = () => {
  search = {
    origin: document.getElementById('tOrig').value.trim(),
    dest: document.getElementById('tDest').value.trim(),
    date: document.getElementById('tDate').value,
    cls: document.getElementById('tCls').value
  };
  render();
};

window.bookTrainModal = (trainId, cls) => {
  if (!currentUser()) { toast('Please login first.'); return showAuthModal('login'); }
  const t = state.trains.find(x => x.id === trainId);
  openModal(`
    <div class="modal-header"><h2>Reserve Ticket — ${t.name} (${cls})</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <p class="muted">${t.origin} → ${t.destination} on ${t.date} | Fare: ₹${t.fares[cls]}/passenger</p>
    <form onsubmit="confirmTrainBooking(event, '${trainId}', '${cls}')" style="margin-top:0.8rem">
      <div class="form-group"><label>Passenger Name</label><input id="pName" value="${currentUser().name}" required /></div>
      <div class="form-group"><label>Age</label><input id="pAge" type="number" min="1" value="25" required /></div>
      <div class="form-group"><label>Gender</label><select id="pGen"><option>M</option><option>F</option><option>Other</option></select></div>
      <div class="form-group"><label>Payment Mode</label><select id="pPay"><option>Online (UPI / Card)</option><option>Offline Counter</option></select></div>
      <button class="btn btn-primary" style="width:100%" type="submit">Pay ₹${t.fares[cls]} & Generate PNR</button>
    </form>
  `);
};

window.confirmTrainBooking = (e, trainId, cls) => {
  e.preventDefault();
  const t = state.trains.find(x => x.id === trainId);
  let pnrStatus = 'Confirmed';
  if (t.seats[cls] > 0) t.seats[cls] -= 1;
  else pnrStatus = 'Waiting List';

  const pnr = String(Math.floor(1000000000 + Math.random() * 9000000000));
  state.reservations.unshift({
    pnr,
    userId: currentUser().id,
    trainId,
    date: t.date,
    classType: cls,
    passengers: [{ name: document.getElementById('pName').value, age: Number(document.getElementById('pAge').value), gender: document.getElementById('pGen').value }],
    fare: t.fares[cls],
    payMode: document.getElementById('pPay').value,
    pnrStatus,
    refundStatus: 'None',
    refundAmount: 0,
    bookedOn: future(0)
  });
  saveState(); closeModal(); toast(`Ticket Generated! PNR: ${pnr}`); currentTab = 'my-bookings'; render();
};

function renderPNR() {
  return `
    <div class="grid-2">
      <div class="card">
        <h2>Check PNR Status & Cancel Ticket</h2>
        <div class="form-group" style="margin-top:0.8rem">
          <label>Enter 10-digit PNR Number</label>
          <input id="pnrInput" placeholder="e.g. 4829103847" />
        </div>
        <button class="btn btn-primary" onclick="lookupPNR()">Check PNR Status</button>
        <div id="pnrResult" style="margin-top:1rem"></div>
      </div>
      <div class="card">
        <h3>Refund Rules</h3>
        <ul style="margin-top:0.8rem; padding-left:1.2rem">
          ${state.refundRules.map(r => `<li style="margin-bottom:0.4rem"><strong>${r.label}:</strong> ${r.percent}% refundable</li>`).join('')}
        </ul>
        <p class="muted" style="margin-top:0.8rem">After cancellation request, Admin approves and passes the refundable amount to your account.</p>
      </div>
    </div>
  `;
}

window.lookupPNR = () => {
  const pnr = document.getElementById('pnrInput').value.trim();
  const r = state.reservations.find(x => x.pnr === pnr);
  const el = document.getElementById('pnrResult');
  if (!r) { el.innerHTML = `<p class="muted">PNR not found.</p>`; return; }
  const t = state.trains.find(x => x.id === r.trainId);
  el.innerHTML = `
    <div class="card">
      <p><strong>PNR:</strong> ${r.pnr} <span class="badge ${r.pnrStatus==='Confirmed'?'badge-green':r.pnrStatus==='Cancelled'?'badge-red':'badge-amber'}">${r.pnrStatus}</span></p>
      <p><strong>Train:</strong> ${t ? `${t.id} ${t.name}` : r.trainId} (${r.classType})</p>
      <p><strong>Passenger:</strong> ${r.passengers.map(p=>`${p.name} (${p.age}/${p.gender})`).join(', ')}</p>
      <p><strong>Fare:</strong> ₹${r.fare} (${r.payMode})</p>
      ${r.refundStatus !== 'None' ? `<p><strong>Refund:</strong> ${r.refundStatus} (₹${r.refundAmount})</p>` : ''}
      ${r.pnrStatus !== 'Cancelled' ? `<button class="btn btn-danger btn-sm" style="margin-top:0.6rem" onclick="requestCancelPNR('${r.pnr}')">Request Ticket Cancellation</button>` : ''}
    </div>
  `;
};

window.requestCancelPNR = (pnr) => {
  const r = state.reservations.find(x => x.pnr === pnr);
  if (!r || r.pnrStatus === 'Cancelled') return;
  r.pnrStatus = 'Cancelled';
  r.refundStatus = 'Pending Admin Approval';
  r.refundAmount = Math.round(r.fare * 0.75);
  saveState(); toast('Cancellation requested. Pending Admin refund approval.'); lookupPNR();
};

function renderMyBookings() {
  const list = state.reservations.filter(r => r.userId === currentUser().id);
  return `
    <div class="card">
      <h2>My Train Reservations</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>PNR</th><th>Train</th><th>Date / Class</th><th>Status</th><th>Refund</th><th>Action</th></tr></thead>
          <tbody>
            ${list.map(r => {
              const t = state.trains.find(x => x.id === r.trainId);
              return `<tr>
                <td><strong>${r.pnr}</strong></td>
                <td>${t ? t.name : r.trainId}</td>
                <td>${r.date} • ${r.classType}</td>
                <td><span class="badge ${r.pnrStatus==='Confirmed'?'badge-green':r.pnrStatus==='Cancelled'?'badge-red':'badge-amber'}">${r.pnrStatus}</span></td>
                <td>${r.refundStatus === 'None' ? '—' : `${r.refundStatus} (₹${r.refundAmount})`}</td>
                <td><button class="btn btn-outline btn-sm" onclick="printTicket('${r.pnr}')">Print</button></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

window.printTicket = (pnr) => {
  const r = state.reservations.find(x => x.pnr === pnr);
  const t = state.trains.find(x => x.id === r.trainId);
  openModal(`
    <div class="modal-header"><h2>E-Ticket / PNR: ${r.pnr}</h2><button class="btn btn-outline btn-sm no-print" onclick="closeModal()">✕</button></div>
    <p><strong>Train:</strong> ${t.id} ${t.name}</p>
    <p><strong>Route:</strong> ${t.origin} → ${t.destination} (Via ${t.via})</p>
    <p><strong>Date & Time:</strong> ${r.date} at ${t.time} | <strong>Class:</strong> ${r.classType}</p>
    <p><strong>Passenger:</strong> ${r.passengers.map(p=>`${p.name} (${p.age}/${p.gender})`).join(', ')}</p>
    <p><strong>Status:</strong> ${r.pnrStatus} | <strong>Fare Paid:</strong> ₹${r.fare}</p>
    <button class="btn btn-primary no-print" style="margin-top:1rem" onclick="window.print()">Print Ticket</button>
  `);
};

function renderAdminTrains() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Add New Train & Zone Fare</h3>
        <form onsubmit="addTrain(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Train No</label><input id="trId" required /></div>
          <div class="form-group"><label>Train Name</label><input id="trName" required /></div>
          <div class="form-group"><label>Zone</label><input id="trZone" value="SR" required /></div>
          <div class="form-group"><label>Origin</label><input id="trOrig" required /></div>
          <div class="form-group"><label>Destination</label><input id="trDest" required /></div>
          <div class="form-group"><label>Via Stations</label><input id="trVia" required /></div>
          <div class="form-group"><label>Date</label><input id="trDate" type="date" value="${future(3)}" required /></div>
          <div class="form-group"><label>Time</label><input id="trTime" value="08:00" required /></div>
          <div class="form-group"><label>SL Fare (₹)</label><input id="trSl" type="number" value="500" required /></div>
          <button class="btn btn-primary" type="submit">Save Train</button>
        </form>
      </div>
      <div class="card">
        <h3>Scheduled Trains (${state.trains.length})</h3>
        ${state.trains.map(t => `
          <div class="card" style="margin-top:0.7rem">
            <strong>${t.id} ${t.name}</strong> (${t.zone})<br>
            <span class="muted">${t.origin} → ${t.destination} | ${t.date} ${t.time}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

window.addTrain = (e) => {
  e.preventDefault();
  const sl = Number(document.getElementById('trSl').value);
  state.trains.unshift({
    id: document.getElementById('trId').value,
    name: document.getElementById('trName').value,
    zone: document.getElementById('trZone').value,
    origin: document.getElementById('trOrig').value,
    destination: document.getElementById('trDest').value,
    via: document.getElementById('trVia').value,
    date: document.getElementById('trDate').value,
    time: document.getElementById('trTime').value,
    seats: { SL: 20, '3A': 10, '2A': 5, '1A': 2 },
    fares: { SL: sl, '3A': sl * 2, '2A': sl * 3, '1A': sl * 5 }
  });
  saveState(); toast('Train added!'); render();
};

function renderAdminRefunds() {
  return `
    <div class="card">
      <h2>Payment Details & Refund Approvals</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>PNR</th><th>Fare</th><th>Payment Mode</th><th>Status</th><th>Refund Status</th><th>Action</th></tr></thead>
          <tbody>
            ${state.reservations.map(r => `<tr>
              <td>${r.pnr}</td>
              <td>₹${r.fare}</td>
              <td>${r.payMode}</td>
              <td>${r.pnrStatus}</td>
              <td>${r.refundStatus} (₹${r.refundAmount})</td>
              <td>${r.refundStatus === 'Pending Admin Approval' ? `<button class="btn btn-success btn-sm" onclick="approveRefund('${r.pnr}')">Pass Refund ₹${r.refundAmount}</button>` : '—'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
window.approveRefund = (pnr) => {
  const r = state.reservations.find(x => x.pnr === pnr);
  if (r) { r.refundStatus = 'Refunded to Passenger'; saveState(); toast(`Refund ₹${r.refundAmount} passed to passenger.`); render(); }
};

function render() {
  renderNav();
  const views = {
    'search': renderSearch, 'pnr': renderPNR, 'my-bookings': renderMyBookings,
    'admin-trains': renderAdminTrains, 'admin-refunds': renderAdminRefunds
  };
  document.getElementById('app').innerHTML = (views[currentTab] || renderSearch)();
}
render();
