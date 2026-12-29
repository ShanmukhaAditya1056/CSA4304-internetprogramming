const STORAGE_KEY = 'exp02_hotel_v1';

const futureDate = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

const defaultState = {
  rooms: [
    { id: 'R1', type: 'Standard Single', destination: 'Goa', price: 2500, quantity: 8, maxGuests: 1, amenities: 'Free Wi-Fi, AC, Breakfast, Work Desk', icon: 'Room', desc: 'Cozy single room ideal for solo travelers with garden view.' },
    { id: 'R2', type: 'Deluxe Double', destination: 'Goa', price: 4200, quantity: 6, maxGuests: 2, amenities: 'King Bed, Balcony, Pool Access, Mini Bar', icon: 'Deluxe', desc: 'Spacious double room overlooking the palm courtyard.' },
    { id: 'R3', type: 'Executive Suite', destination: 'Jaipur', price: 7500, quantity: 4, maxGuests: 4, amenities: 'Living Area, Bathtub, Airport Pickup, Lounge', icon: 'Suite', desc: 'Luxury suite with separate lounge and heritage palace view.' },
    { id: 'R4', type: 'Presidential Penthouse', destination: 'Mumbai', price: 14500, quantity: 2, maxGuests: 6, amenities: 'Private Terrace, Butler Service, Jacuzzi, All Meals', icon: 'Penthouse', desc: 'Top-floor panoramic penthouse with bespoke concierge.' }
  ],
  users: [
    { id: 'U1', username: 'admin', password: 'password', role: 'admin', name: 'Hotel Administrator', email: 'admin@grandstay.com', phone: '9800011122' },
    { id: 'U2', username: 'guest', password: 'password', role: 'user', name: 'Priya Nair', email: 'priya@example.com', phone: '9811122233' }
  ],
  bookings: [
    { id: 'BK1001', userId: 'U2', roomId: 'R2', checkIn: futureDate(6), checkOut: futureDate(8), guests: 2, total: 8400, status: 'Confirmed', paymentMethod: 'Credit Card' },
    { id: 'BK1002', userId: 'U2', roomId: 'R1', checkIn: futureDate(1), checkOut: futureDate(2), guests: 1, total: 2500, status: 'Confirmed', paymentMethod: 'UPI' }
  ],
  reviews: [
    { id: 'RV1', roomId: 'R2', userName: 'Priya Nair', rating: 5, comment: 'Spotless rooms and wonderful poolside breakfast!' }
  ],
  pages: {
    roomInfo: 'GrandStay offers 4 signature room categories across Goa, Jaipur, and Mumbai. All rooms include complimentary breakfast, 24/7 room service, and high-speed Wi-Fi.',
    aboutUs: 'Founded in 2018, GrandStay Hotels blends warm Indian hospitality with modern digital convenience.',
    contactUs: 'Email: reservations@grandstay.com | Toll-Free: 1800-102-STAY | Head Office: Marine Drive, Mumbai.',
    qa: 'Q: Can I modify or cancel my booking? A: Yes, up to 3 days before your arrival date.\nQ: Is early check-in available? A: Subject to room availability.',
    travelGuide: 'Local Travel & Shipping Guide: Airport shuttle runs every 30 mins. Luggage shipping & courier desk is open 9 AM – 7 PM.',
    privacyPolicy: 'We encrypt all guest booking and payment records and never share personal data with third parties.'
  },
  session: null
};

let state = loadState();
let currentTab = 'rooms';
let searchFilter = { destination: 'All', checkIn: futureDate(5), guests: 1 };

function loadState() {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? JSON.parse(s) : structuredClone(defaultState);
  } catch { return structuredClone(defaultState); }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
function openModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modalBackdrop').classList.remove('hidden');
}
function closeModal() { document.getElementById('modalBackdrop').classList.add('hidden'); }
document.getElementById('modalBackdrop').addEventListener('click', (e) => { if (e.target.id === 'modalBackdrop') closeModal(); });

function currentUser() { return state.users.find(u => u.id === state.session?.userId) || null; }

function daysUntil(dateStr) {
  const diff = new Date(dateStr) - new Date(new Date().toISOString().slice(0, 10));
  return Math.ceil(diff / 86400000);
}

function availableCount(roomId, dateStr) {
  const room = state.rooms.find(r => r.id === roomId);
  if (!room) return 0;
  const booked = state.bookings.filter(b =>
    b.roomId === roomId && b.status !== 'Cancelled' &&
    dateStr >= b.checkIn && dateStr < b.checkOut
  ).length;
  return Math.max(0, room.quantity - booked);
}

function renderNav() {
  const user = currentUser();
  const tabs = [
    { id: 'rooms', label: 'Search Rooms' },
    { id: 'info', label: 'Hotel Info & Policies' }
  ];
  if (user?.role === 'user') {
    tabs.push({ id: 'history', label: 'My Bookings' });
    tabs.push({ id: 'profile', label: 'My Profile' });
  }
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin-rooms', label: 'Manage 4 Room Types' });
    tabs.push({ id: 'admin-bookings', label: 'Manage Bookings' });
    tabs.push({ id: 'admin-pages', label: 'Edit Static Pages' });
  }
  document.getElementById('mainNav').innerHTML = tabs.map(t =>
    `<button class="${currentTab===t.id?'active':''}" onclick="switchTab('${t.id}')">${t.label}</button>`
  ).join('');

  const auth = document.getElementById('authStatus');
  auth.innerHTML = user
    ? `<span class="badge ${user.role==='admin'?'badge-amber':'badge-teal'}">${user.role.toUpperCase()}</span><span>${user.name}</span><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`
    : `<button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button><button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Register</button>`;
}

window.switchTab = (t) => { currentTab = t; render(); };
window.logout = () => { state.session = null; saveState(); currentTab = 'rooms'; toast('Logged out.'); render(); };

window.showAuthModal = (mode = 'login') => {
  openModal(`
    <div class="modal-header"><h2>${mode==='login'?'Guest / Admin Login':'Guest Registration'}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="lUser" required placeholder="guest or admin" /></div>
        <div class="form-group"><label>Password</label><input id="lPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div style="margin-top:0.85rem; display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('guest')">Demo Guest</button>
        <button class="btn btn-outline btn-sm" onclick="quickLogin('admin')">Demo Admin</button>
      </div>
    ` : `
      <form onsubmit="handleRegister(event)">
        <div class="form-group"><label>Full Name</label><input id="rName" required /></div>
        <div class="form-group"><label>Username</label><input id="rUser" required /></div>
        <div class="form-group"><label>Email</label><input id="rEmail" type="email" required /></div>
        <div class="form-group"><label>Phone</label><input id="rPhone" required /></div>
        <div class="form-group"><label>Password</label><input id="rPass" type="password" required /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Register</button>
      </form>
    `}
  `);
};

window.quickLogin = (u) => {
  const user = state.users.find(x => x.username === u);
  state.session = { userId: user.id };
  saveState(); closeModal(); toast(`Welcome, ${user.name}`); render();
};
window.handleLogin = (e) => {
  e.preventDefault();
  const user = state.users.find(x => x.username === document.getElementById('lUser').value.trim() && x.password === document.getElementById('lPass').value);
  if (!user) return toast('Invalid credentials.');
  state.session = { userId: user.id }; saveState(); closeModal(); toast(`Logged in as ${user.name}`); render();
};
window.handleRegister = (e) => {
  e.preventDefault();
  const username = document.getElementById('rUser').value.trim();
  if (state.users.some(u => u.username === username)) return toast('Username taken.');
  const u = { id: 'U' + Date.now(), username, password: document.getElementById('rPass').value, role: 'user', name: document.getElementById('rName').value, email: document.getElementById('rEmail').value, phone: document.getElementById('rPhone').value };
  state.users.push(u); state.session = { userId: u.id }; saveState(); closeModal(); toast('Registered!'); render();
};

function renderRooms() {
  const dests = ['All', ...new Set(state.rooms.map(r => r.destination))];
  const filtered = state.rooms.filter(r =>
    (searchFilter.destination === 'All' || r.destination === searchFilter.destination) &&
    r.maxGuests >= searchFilter.guests
  );
  return `
    <div class="hero">
      <h1>Find Your Perfect Room</h1>
      <p>Check live room availability, compare all 4 room categories, and book securely with instant confirmation.</p>
      <div class="search-bar">
        <div>
          <select id="sDest" onchange="updateSearch()">
            ${dests.map(d => `<option ${d===searchFilter.destination?'selected':''}>${d}</option>`).join('')}
          </select>
        </div>
        <div><input id="sDate" type="date" value="${searchFilter.checkIn}" onchange="updateSearch()" /></div>
        <div><input id="sGuests" type="number" min="1" max="6" value="${searchFilter.guests}" onchange="updateSearch()" placeholder="Guests" /></div>
        <button class="btn btn-primary" onclick="updateSearch()">Check Availability</button>
      </div>
    </div>

    <div class="grid">
      ${filtered.map(r => {
        const avail = availableCount(r.id, searchFilter.checkIn);
        const roomReviews = state.reviews.filter(rv => rv.roomId === r.id);
        return `
          <div class="card">
            <div class="room-banner">${r.type}</div>
            <div class="flex-between">
              <span class="badge badge-teal">${r.destination}</span>
              <span class="badge ${avail > 0 ? 'badge-green' : 'badge-red'}">${avail} / ${r.quantity} Available</span>
            </div>
            <h3 style="margin-top:0.5rem">${r.type}</h3>
            <p class="muted">${r.desc}</p>
            <p style="font-size:0.84rem; margin:0.4rem 0"><strong>Amenities:</strong> ${r.amenities}</p>
            <p style="font-size:0.84rem"><strong>Max Guests:</strong> ${r.maxGuests} • <strong>Reviews:</strong> ${roomReviews.length}</p>
            <div class="flex-between" style="margin-top:0.8rem">
              <strong style="font-size:1.15rem; color:var(--primary)">₹${r.price}/night</strong>
              <button class="btn btn-primary btn-sm" ${avail===0?'disabled':''} onclick="openBookModal('${r.id}')">Book Room</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

window.updateSearch = () => {
  searchFilter.destination = document.getElementById('sDest').value;
  searchFilter.checkIn = document.getElementById('sDate').value;
  searchFilter.guests = Number(document.getElementById('sGuests').value) || 1;
  render();
};

window.openBookModal = (roomId) => {
  const user = currentUser();
  if (!user) { toast('Please login or register to book a room.'); return showAuthModal('login'); }
  const r = state.rooms.find(x => x.id === roomId);
  const checkIn = searchFilter.checkIn;
  const checkOut = new Date(new Date(checkIn).getTime() + 2 * 86400000).toISOString().slice(0, 10);
  openModal(`
    <div class="modal-header"><h2>Book ${r.type}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <form onsubmit="confirmBooking(event, '${roomId}')">
      <div class="form-group"><label>Check-in Date</label><input id="bkIn" type="date" value="${checkIn}" required /></div>
      <div class="form-group"><label>Check-out Date</label><input id="bkOut" type="date" value="${checkOut}" required /></div>
      <div class="form-group"><label>Number of Guests (max ${r.maxGuests})</label><input id="bkGuests" type="number" min="1" max="${r.maxGuests}" value="${searchFilter.guests}" required /></div>
      <div class="form-group"><label>Payment Gateway</label>
        <select id="bkPay"><option>Credit / Debit Card</option><option>UPI / NetBanking</option><option>PayPal</option></select>
      </div>
      <button class="btn btn-primary" style="width:100%" type="submit">Pay & Confirm Booking</button>
    </form>
  `);
};

window.confirmBooking = (e, roomId) => {
  e.preventDefault();
  const r = state.rooms.find(x => x.id === roomId);
  const checkIn = document.getElementById('bkIn').value;
  const checkOut = document.getElementById('bkOut').value;
  const nights = Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000));
  if (availableCount(roomId, checkIn) <= 0) return toast('No rooms available for that date.');
  const bk = {
    id: 'BK' + Math.floor(1000 + Math.random() * 9000),
    userId: currentUser().id,
    roomId,
    checkIn,
    checkOut,
    guests: Number(document.getElementById('bkGuests').value),
    total: nights * r.price,
    status: 'Confirmed',
    paymentMethod: document.getElementById('bkPay').value
  };
  state.bookings.unshift(bk);
  saveState();
  closeModal();
  toast(`Booking ${bk.id} confirmed! Confirmation email sent to ${currentUser().email}.`);
  currentTab = 'history';
  render();
};

function renderHistory() {
  const user = currentUser();
  const list = state.bookings.filter(b => b.userId === user.id);
  return `
    <div class="card">
      <h2>My Booking History</h2>
      <p class="muted" style="margin-bottom:1rem">Note: Bookings can only be changed or cancelled at least 3 days before the arrival date.</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Room</th><th>Dates</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${list.length ? list.map(b => {
              const r = state.rooms.find(x => x.id === b.roomId);
              const d = daysUntil(b.checkIn);
              const canModify = b.status === 'Confirmed' && d >= 3;
              return `<tr>
                <td><strong>${b.id}</strong></td>
                <td>${r ? r.type : b.roomId}</td>
                <td>${b.checkIn} → ${b.checkOut} <br><span class="muted">(${d} days away)</span></td>
                <td>₹${b.total}</td>
                <td><span class="badge ${b.status==='Confirmed'?'badge-green':'badge-red'}">${b.status}</span></td>
                <td>
                  ${canModify ? `
                    <button class="btn btn-outline btn-sm" onclick="changeBookingPrompt('${b.id}')">Change</button>
                    <button class="btn btn-danger btn-sm" onclick="cancelBooking('${b.id}')">Cancel</button>
                  ` : (b.status==='Confirmed' ? '<span class="muted">Locked (&lt;3 days)</span>' : '—')}
                  ${b.status==='Confirmed' ? `<button class="btn btn-outline btn-sm" onclick="reviewPrompt('${b.roomId}')">Review</button>` : ''}
                </td>
              </tr>`;
            }).join('') : '<tr><td colspan="6" class="muted">No bookings yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

window.changeBookingPrompt = (id) => {
  const b = state.bookings.find(x => x.id === id);
  if (daysUntil(b.checkIn) < 3) return toast('Changes allowed only 3+ days before arrival.');
  openModal(`
    <div class="modal-header"><h2>Change Booking ${b.id}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <form onsubmit="saveBookingChange(event, '${id}')">
      <div class="form-group"><label>New Check-in Date</label><input id="cbIn" type="date" value="${b.checkIn}" required /></div>
      <div class="form-group"><label>New Check-out Date</label><input id="cbOut" type="date" value="${b.checkOut}" required /></div>
      <div class="form-group"><label>Guests</label><input id="cbGuests" type="number" min="1" value="${b.guests}" required /></div>
      <button class="btn btn-primary" type="submit">Update Booking</button>
    </form>
  `);
};

window.saveBookingChange = (e, id) => {
  e.preventDefault();
  const b = state.bookings.find(x => x.id === id);
  b.checkIn = document.getElementById('cbIn').value;
  b.checkOut = document.getElementById('cbOut').value;
  b.guests = Number(document.getElementById('cbGuests').value);
  const r = state.rooms.find(x => x.id === b.roomId);
  const nights = Math.max(1, Math.ceil((new Date(b.checkOut) - new Date(b.checkIn)) / 86400000));
  b.total = nights * (r ? r.price : 2500);
  saveState(); closeModal(); toast('Booking updated!'); render();
};

window.cancelBooking = (id) => {
  const b = state.bookings.find(x => x.id === id);
  if (daysUntil(b.checkIn) < 3) return toast('Cancellation allowed only 3+ days before arrival.');
  b.status = 'Cancelled';
  saveState(); toast('Booking cancelled.'); render();
};

window.reviewPrompt = (roomId) => {
  openModal(`
    <div class="modal-header"><h2>Leave a Review</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <form onsubmit="submitReview(event, '${roomId}')">
      <div class="form-group"><label>Rating (1-5)</label><select id="rvRate"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></div>
      <div class="form-group"><label>Comment</label><textarea id="rvText" rows="3" required></textarea></div>
      <button class="btn btn-primary" type="submit">Submit Review</button>
    </form>
  `);
};

window.submitReview = (e, roomId) => {
  e.preventDefault();
  state.reviews.unshift({ id: 'RV' + Date.now(), roomId, userName: currentUser().name, rating: Number(document.getElementById('rvRate').value), comment: document.getElementById('rvText').value });
  saveState(); closeModal(); toast('Review submitted!'); render();
};

function renderProfile() {
  const u = currentUser();
  return `
    <div class="card" style="max-width:520px">
      <h2>My Profile</h2>
      <form onsubmit="saveProfile(event)" style="margin-top:1rem">
        <div class="form-group"><label>Name</label><input id="prName" value="${u.name}" required /></div>
        <div class="form-group"><label>Email</label><input id="prEmail" value="${u.email}" required /></div>
        <div class="form-group"><label>Phone</label><input id="prPhone" value="${u.phone}" required /></div>
        <button class="btn btn-primary" type="submit">Save Profile</button>
      </form>
    </div>
  `;
}
window.saveProfile = (e) => {
  e.preventDefault();
  const u = currentUser();
  u.name = document.getElementById('prName').value;
  u.email = document.getElementById('prEmail').value;
  u.phone = document.getElementById('prPhone').value;
  saveState(); toast('Profile updated!'); render();
};

function renderInfo() {
  const p = state.pages;
  return `
    <div class="grid-2">
      <div class="card"><h3>Room Information</h3><p class="muted" style="margin-top:0.5rem">${p.roomInfo}</p></div>
      <div class="card"><h3>About Us</h3><p class="muted" style="margin-top:0.5rem">${p.aboutUs}</p></div>
      <div class="card"><h3>Contact Information</h3><p class="muted" style="margin-top:0.5rem">${p.contactUs}</p></div>
      <div class="card"><h3>Customer Service Q&A</h3><p class="muted" style="margin-top:0.5rem; white-space:pre-line">${p.qa}</p></div>
      <div class="card"><h3>Local Travel & Shipping Guide</h3><p class="muted" style="margin-top:0.5rem">${p.travelGuide}</p></div>
      <div class="card"><h3>Privacy Policy</h3><p class="muted" style="margin-top:0.5rem">${p.privacyPolicy}</p></div>
    </div>
  `;
}

function renderAdminRooms() {
  return `
    <div class="card">
      <h2>Manage All 4 Room Types (Quantity & Price)</h2>
      <div class="grid" style="margin-top:1rem">
        ${state.rooms.map(r => `
          <div class="card">
            <h3>${r.type}</h3>
            <p class="muted">${r.destination}</p>
            <div class="form-group" style="margin-top:0.75rem"><label>Price per Night (₹)</label><input id="rp_${r.id}" type="number" value="${r.price}" /></div>
            <div class="form-group"><label>Total Quantity</label><input id="rq_${r.id}" type="number" value="${r.quantity}" /></div>
            <button class="btn btn-primary btn-sm" onclick="updateRoomAdmin('${r.id}')">Save</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
window.updateRoomAdmin = (id) => {
  const r = state.rooms.find(x => x.id === id);
  r.price = Number(document.getElementById('rp_' + id).value);
  r.quantity = Number(document.getElementById('rq_' + id).value);
  saveState(); toast(`${r.type} updated!`); render();
};

function renderAdminBookings() {
  return `
    <div class="card">
      <h2>All Guest Bookings (Admin Control)</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>ID</th><th>Guest</th><th>Room</th><th>Dates</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${state.bookings.map(b => {
              const u = state.users.find(x => x.id === b.userId);
              const r = state.rooms.find(x => x.id === b.roomId);
              return `<tr>
                <td>${b.id}</td>
                <td>${u ? u.name : b.userId}</td>
                <td>${r ? r.type : b.roomId}</td>
                <td>${b.checkIn} → ${b.checkOut}</td>
                <td>₹${b.total}</td>
                <td><span class="badge ${b.status==='Confirmed'?'badge-green':'badge-red'}">${b.status}</span></td>
                <td>
                  <button class="btn btn-outline btn-sm" onclick="changeBookingPrompt('${b.id}')">Edit</button>
                  ${b.status!=='Cancelled'?`<button class="btn btn-danger btn-sm" onclick="adminCancelBooking('${b.id}')">Cancel</button>`:''}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
window.adminCancelBooking = (id) => {
  const b = state.bookings.find(x => x.id === id);
  if (b) { b.status = 'Cancelled'; saveState(); toast('Booking cancelled by Admin.'); render(); }
};

function renderAdminPages() {
  const p = state.pages;
  return `
    <div class="card">
      <h2>Modify Static Pages Content</h2>
      <form onsubmit="savePages(event)" style="margin-top:1rem">
        <div class="form-group"><label>Room Information</label><textarea id="pgRoom" rows="2">${p.roomInfo}</textarea></div>
        <div class="form-group"><label>About Us</label><textarea id="pgAbout" rows="2">${p.aboutUs}</textarea></div>
        <div class="form-group"><label>Contact Us</label><textarea id="pgContact" rows="2">${p.contactUs}</textarea></div>
        <div class="form-group"><label>Customer Service Q&A</label><textarea id="pgQa" rows="3">${p.qa}</textarea></div>
        <div class="form-group"><label>Local Travel & Shipping Guide</label><textarea id="pgTravel" rows="2">${p.travelGuide}</textarea></div>
        <div class="form-group"><label>Privacy Policy</label><textarea id="pgPrivacy" rows="2">${p.privacyPolicy}</textarea></div>
        <button class="btn btn-primary" type="submit">Save All Pages</button>
      </form>
    </div>
  `;
}
window.savePages = (e) => {
  e.preventDefault();
  state.pages = {
    roomInfo: document.getElementById('pgRoom').value,
    aboutUs: document.getElementById('pgAbout').value,
    contactUs: document.getElementById('pgContact').value,
    qa: document.getElementById('pgQa').value,
    travelGuide: document.getElementById('pgTravel').value,
    privacyPolicy: document.getElementById('pgPrivacy').value
  };
  saveState(); toast('Static pages updated!'); render();
};

function render() {
  renderNav();
  const views = {
    'rooms': renderRooms,
    'info': renderInfo,
    'history': renderHistory,
    'profile': renderProfile,
    'admin-rooms': renderAdminRooms,
    'admin-bookings': renderAdminBookings,
    'admin-pages': renderAdminPages
  };
  document.getElementById('app').innerHTML = (views[currentTab] || renderRooms)();
}
render();
