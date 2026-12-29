const STORAGE_KEY = 'exp07_parlour_v1';
const today = new Date().toISOString().slice(0, 10);
const ALL_SLOTS = ['10:00', '11:30', '13:00', '15:00', '16:30', '18:00'];

const defaultState = {
  services: [
    { id: 'S1', name: 'Bridal Hair & Makeup', duration: '120 min', price: 4500, icon: 'Bridal', desc: 'Complete bridal styling, HD makeup, and hair setting.' },
    { id: 'S2', name: 'Keratin Hair Spa', duration: '60 min', price: 1800, icon: 'Hair Care', desc: 'Deep nourishing keratin mask and relaxing scalp massage.' },
    { id: 'S3', name: 'Signature Facial & Glow', duration: '45 min', price: 1200, icon: 'Skin Care', desc: 'Organic vitamin-C facial for radiant skin.' },
    { id: 'S4', name: 'Classic Manicure & Pedicure', duration: '50 min', price: 950, icon: 'Nails', desc: 'Cuticle care, exfoliation, and gel polish.' }
  ],
  stylists: [
    { id: 'ST1', name: 'Riya Kapoor', specialty: 'Bridal & Makeup Artist', exp: '8 yrs' },
    { id: 'ST2', name: 'Zoya Khan', specialty: 'Hair & Keratin Specialist', exp: '6 yrs' },
    { id: 'ST3', name: 'Neha Das', specialty: 'Skin & Nail Care', exp: '5 yrs' }
  ],
  users: [
    { id: 'U1', username: 'manager', password: 'password', role: 'admin', name: 'Salon Manager', phone: '9800099111' },
    { id: 'U2', username: 'client', password: 'password', role: 'user', name: 'Divya Nair', phone: '9822233445' }
  ],
  reservations: [
    { id: 'RES101', userId: 'U2', serviceId: 'S2', stylistId: 'ST2', date: today, slot: '11:30', payType: 'Full Payment (Stripe)', paidAmount: 1800, total: 1800, payStatus: 'Paid', status: 'Confirmed' },
    { id: 'RES102', userId: 'U2', serviceId: 'S3', stylistId: 'ST3', date: today, slot: '15:00', payType: 'Unpaid Hold', paidAmount: 0, total: 1200, payStatus: 'Unpaid', status: 'Pending Payment' }
  ],
  lockedHours: [
    { date: today, slot: '13:00', reason: 'Staff Lunch Break' }
  ],
  feedback: [
    { id: 'F1', user: 'Divya Nair', text: 'Zoya did an amazing job with my keratin spa!' }
  ],
  session: null
};

let state = loadState();
let currentTab = 'services';
let selectedDate = today;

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
    { id: 'services', label: 'Services & Stylists' },
    { id: 'calendar', label: 'Reservations Calendar' },
    { id: 'feedback', label: 'Client Feedback' }
  ];
  if (user?.role === 'user') tabs.push({ id: 'account', label: 'My Account' });
  if (user?.role === 'admin') tabs.push({ id: 'manager', label: 'Salon Manager Desk' });

  document.getElementById('mainNav').innerHTML = tabs.map(t => `<button class="${currentTab===t.id?'active':''}" onclick="switchTab('${t.id}')">${t.label}</button>`).join('');
  document.getElementById('authStatus').innerHTML = user
    ? `<span class="badge badge-rose">${user.role.toUpperCase()}</span><span>${user.name}</span><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`
    : `<button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button><button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Register</button>`;
}

window.switchTab = (t) => { currentTab = t; render(); };
window.logout = () => { state.session = null; saveState(); currentTab = 'services'; toast('Logged out.'); render(); };

window.showAuthModal = (mode = 'login') => {
  openModal(`
    <div class="modal-header"><h2>${mode==='login'?'Login':'Client Registration'}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="lUser" required placeholder="client or manager" /></div>
        <div class="form-group"><label>Password</label><input id="lPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div style="margin-top:0.8rem; display:flex; gap:0.5rem;">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('client')">Demo Client</button>
        <button class="btn btn-outline btn-sm" onclick="quickLogin('manager')">Demo Salon Manager</button>
      </div>
    ` : `
      <form onsubmit="handleRegister(event)">
        <div class="form-group"><label>Full Name</label><input id="rName" required /></div>
        <div class="form-group"><label>Username</label><input id="rUser" required /></div>
        <div class="form-group"><label>Phone</label><input id="rPhone" required /></div>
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
  const u = { id: 'U' + Date.now(), username, password: document.getElementById('rPass').value, role: 'user', name: document.getElementById('rName').value, phone: document.getElementById('rPhone').value };
  state.users.push(u); state.session = { userId: u.id }; saveState(); closeModal(); toast('Registered!'); render();
};

function renderServices() {
  return `
    <div class="hero">
      <h1>Book Your Beauty & Wellness Session</h1>
      <p>Browse salon services, choose your favorite stylist, pick a real-time slot on the calendar, and pay full or partial deposit via Stripe or PayPal.</p>
    </div>
    <h2 style="margin-bottom:0.8rem">Our Services</h2>
    <div class="grid">
      ${state.services.map(s => `
        <div class="card">
          <span class="badge badge-rose">${s.icon}</span>
          <h3 style="margin-top:0.4rem">${s.name}</h3>
          <p class="muted">${s.duration} • ${s.desc}</p>
          <div class="flex-between" style="margin-top:0.8rem">
            <strong style="color:var(--primary)">₹${s.price}</strong>
            <button class="btn btn-primary btn-sm" onclick="openBookParlour('${s.id}')">Book Appointment</button>
          </div>
        </div>
      `).join('')}
    </div>
    <h2 style="margin:1.25rem 0 0.8rem">Stylist Profiles</h2>
    <div class="grid">
      ${state.stylists.map(st => `
        <div class="card">
          <h3>${st.name}</h3>
          <p class="muted">${st.specialty}</p>
          <span class="badge badge-rose" style="margin-top:0.5rem">${st.exp} Experience</span>
        </div>
      `).join('')}
    </div>
  `;
}

function isSlotUnavailable(date, slot) {
  const locked = state.lockedHours.some(l => l.date === date && l.slot === slot);
  const booked = state.reservations.some(r => r.date === date && r.slot === slot && r.status !== 'Cancelled');
  return locked || booked;
}

window.updateParlourSlots = (dateStr) => {
  const sel = document.getElementById('bpSlot');
  if (!sel) return;
  const open = ALL_SLOTS.filter(sl => !isSlotUnavailable(dateStr, sl));
  sel.innerHTML = open.length ? open.map(sl => `<option value="${sl}">${sl}</option>`).join('') : '<option value="" disabled selected>No slots free</option>';
};

window.openBookParlour = (serviceId = state.services[0].id, preSlot = '') => {
  if (!currentUser()) { toast('Please login first.'); return showAuthModal('login'); }
  const s = state.services.find(x => x.id === serviceId);
  const open = ALL_SLOTS.filter(sl => !isSlotUnavailable(selectedDate, sl));
  openModal(`
    <div class="modal-header"><h2>Book ${s.name}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <form onsubmit="confirmParlourBooking(event)">
      <div class="form-group"><label>Service</label>
        <select id="bpServ">${state.services.map(sv=>`<option value="${sv.id}" ${sv.id===serviceId?'selected':''}>${sv.name} (₹${sv.price})</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>Stylist</label>
        <select id="bpStyl">${state.stylists.map(st=>`<option value="${st.id}">${st.name} — ${st.specialty}</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>Date</label><input id="bpDate" type="date" value="${selectedDate}" onchange="updateParlourSlots(this.value)" required /></div>
      <div class="form-group"><label>Available Time Slot</label>
        <select id="bpSlot" required>${open.length ? open.map(sl=>`<option value="${sl}" ${sl===preSlot?'selected':''}>${sl}</option>`).join('') : '<option value="" disabled selected>No slots free</option>'}</select>
      </div>
      <div class="form-group"><label>Payment Option</label>
        <select id="bpPay">
          <option value="Full:Stripe">Full Payment — Stripe</option>
          <option value="Full:PayPal">Full Payment — PayPal</option>
          <option value="Deposit:Stripe">30% Partial Deposit — Stripe</option>
          <option value="Unpaid:Hold">Pay Later (Auto-cancels if unpaid)</option>
        </select>
      </div>
      <button class="btn btn-primary" style="width:100%" type="submit">Confirm Reservation</button>
    </form>
  `);
};

window.confirmParlourBooking = (e) => {
  e.preventDefault();
  const date = document.getElementById('bpDate').value;
  const slot = document.getElementById('bpSlot').value;
  if (!slot || isSlotUnavailable(date, slot)) {
    return toast('Selected slot is already booked or locked. Please pick another slot.');
  }
  const s = state.services.find(x => x.id === document.getElementById('bpServ').value);
  const [kind, gw] = document.getElementById('bpPay').value.split(':');
  const paidAmount = kind === 'Full' ? s.price : kind === 'Deposit' ? Math.round(s.price * 0.3) : 0;
  state.reservations.unshift({
    id: 'RES' + Math.floor(100 + Math.random() * 900),
    userId: currentUser().id,
    serviceId: s.id,
    stylistId: document.getElementById('bpStyl').value,
    date,
    slot,
    payType: `${kind} (${gw})`,
    paidAmount,
    total: s.price,
    payStatus: kind === 'Unpaid' ? 'Unpaid' : 'Paid',
    status: kind === 'Unpaid' ? 'Pending Payment' : 'Confirmed'
  });
  saveState(); closeModal(); toast('Reservation saved! Confirmation email sent.'); currentTab = 'calendar'; render();
};

function renderCalendar() {
  const dayRes = state.reservations.filter(r => r.date === selectedDate && r.status !== 'Cancelled');
  const dayLocks = state.lockedHours.filter(l => l.date === selectedDate);
  return `
    <div class="card">
      <div class="flex-between">
        <h2>Reservations Calendar</h2>
        <input type="date" style="width:auto" value="${selectedDate}" onchange="selectedDate=this.value; render()" />
      </div>
      <p class="muted" style="margin-top:0.5rem">Date Summary (${selectedDate}): <strong>${dayRes.length}</strong> active bookings • <strong>${dayLocks.length}</strong> locked hours</p>
      <div class="slots">
        ${ALL_SLOTS.map(sl => {
          const locked = dayLocks.find(l => l.slot === sl);
          const booked = dayRes.find(r => r.slot === sl);
          return `<button class="slot-btn ${locked || booked ? 'locked' : ''}" ${locked || booked ? 'disabled' : `onclick="openBookParlour('${state.services[0].id}', '${sl}')"`}>
            ${sl} ${locked ? `(Locked: ${locked.reason})` : booked ? '(Booked)' : '(Open)'}
          </button>`;
        }).join('')}
      </div>
    </div>
  `;
}

function renderAccount() {
  const u = currentUser();
  const list = state.reservations.filter(r => r.userId === u.id);
  return `
    <div class="grid-2">
      <div class="card">
        <h3>My Personal Data</h3>
        <form onsubmit="saveClientData(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Name</label><input id="cName" value="${u.name}" required /></div>
          <div class="form-group"><label>Phone</label><input id="cPhone" value="${u.phone}" required /></div>
          <button class="btn btn-primary btn-sm" type="submit">Update Data</button>
        </form>
      </div>
      <div class="card">
        <h3>Upcoming & Past Reservations</h3>
        ${list.map(r => {
          const s = state.services.find(x => x.id === r.serviceId);
          return `<div class="card" style="margin-top:0.7rem">
            <div class="flex-between"><strong>${s.name}</strong><span class="badge ${r.status==='Confirmed'?'badge-green':r.status==='Cancelled'?'badge-red':'badge-amber'}">${r.status}</span></div>
            <p class="muted">${r.date} at ${r.slot} • ${r.payType} (₹${r.paidAmount}/₹${r.total})</p>
            ${r.status !== 'Cancelled' ? `<button class="btn btn-danger btn-sm" style="margin-top:0.4rem" onclick="cancelRes('${r.id}')">Cancel</button>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>
  `;
}
window.saveClientData = (e) => { e.preventDefault(); currentUser().name = document.getElementById('cName').value; currentUser().phone = document.getElementById('cPhone').value; saveState(); toast('Updated!'); render(); };
window.cancelRes = (id) => { state.reservations.find(r=>r.id===id).status = 'Cancelled'; saveState(); toast('Reservation cancelled.'); render(); };

function renderFeedback() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Leave Salon Feedback</h3>
        <form onsubmit="addParlourFeedback(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Your Name</label><input id="pfName" value="${currentUser()?.name || ''}" required /></div>
          <div class="form-group"><label>Experience</label><textarea id="pfText" rows="3" required></textarea></div>
          <button class="btn btn-primary" type="submit">Post Feedback</button>
        </form>
      </div>
      <div class="card">
        <h3>Customer Experiences</h3>
        ${state.feedback.map(f => `<div class="card" style="margin-top:0.6rem"><strong>${f.user}</strong><p class="muted">${f.text}</p></div>`).join('')}
      </div>
    </div>
  `;
}
window.addParlourFeedback = (e) => { e.preventDefault(); state.feedback.unshift({ id: 'F' + Date.now(), user: document.getElementById('pfName').value, text: document.getElementById('pfText').value }); saveState(); toast('Feedback posted!'); render(); };

function renderManager() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Lockout Unavailable Hours</h3>
        <form onsubmit="lockHour(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Date</label><input id="lkDate" type="date" value="${selectedDate}" required /></div>
          <div class="form-group"><label>Slot</label><select id="lkSlot">${ALL_SLOTS.map(s=>`<option>${s}</option>`).join('')}</select></div>
          <div class="form-group"><label>Reason</label><input id="lkReason" value="Maintenance / Break" required /></div>
          <button class="btn btn-primary btn-sm" type="submit">Lock Slot</button>
        </form>
        <hr style="margin:1rem 0; border-color:var(--border)">
        <button class="btn btn-danger btn-sm" onclick="autoCancelUnpaid()">Run Auto-Cancel for Unpaid Reservations</button>
      </div>

      <div class="card">
        <h3>Manage All Reservations</h3>
        <div class="table-wrap" style="margin-top:0.8rem">
          <table>
            <thead><tr><th>ID</th><th>Date/Slot</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${state.reservations.map(r => `<tr>
                <td>${r.id}</td>
                <td>${r.date} ${r.slot}</td>
                <td>${r.payStatus} (₹${r.paidAmount})</td>
                <td>${r.status}</td>
                <td><button class="btn btn-outline btn-sm" onclick="toast('SMS reminder sent for ${r.id}!')">Send SMS</button></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}
window.lockHour = (e) => {
  e.preventDefault();
  state.lockedHours.push({ date: document.getElementById('lkDate').value, slot: document.getElementById('lkSlot').value, reason: document.getElementById('lkReason').value });
  saveState(); toast('Slot locked on calendar.'); render();
};
window.autoCancelUnpaid = () => {
  let count = 0;
  state.reservations.forEach(r => { if (r.payStatus === 'Unpaid' && r.status !== 'Cancelled') { r.status = 'Cancelled'; count++; } });
  saveState(); toast(`Auto-cancelled ${count} unpaid reservation(s).`); render();
};

function render() {
  renderNav();
  const views = { 'services': renderServices, 'calendar': renderCalendar, 'feedback': renderFeedback, 'account': renderAccount, 'manager': renderManager };
  document.getElementById('app').innerHTML = (views[currentTab] || renderServices)();
}
render();
