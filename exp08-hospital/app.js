const STORAGE_KEY = 'exp08_hospital_v1';
const today = new Date().toISOString().slice(0, 10);

const defaultState = {
  hospitals: [
    { id: 'H1', name: 'MedCare Multi-Specialty Hospital', location: 'Chennai', address: '24 Greams Road, Chennai', coords: '13.0627,80.2512' },
    { id: 'H2', name: 'Apollo Care Center', location: 'Bangalore', address: '154 Bannerghatta Road, Bangalore', coords: '12.8958,77.5983' }
  ],
  doctors: [
    { id: 'D1', name: 'Dr. Arjun Reddy', specialty: 'Cardiology', hospitalId: 'H1', timing: '09:00 AM - 01:00 PM', fee: 700, rating: 4.8 },
    { id: 'D2', name: 'Dr. Sneha Gupta', specialty: 'Dermatology', hospitalId: 'H1', timing: '02:00 PM - 06:00 PM', fee: 550, rating: 4.7 },
    { id: 'D3', name: 'Dr. Karthik Rao', specialty: 'Orthopedics', hospitalId: 'H2', timing: '10:00 AM - 03:00 PM', fee: 650, rating: 4.9 }
  ],
  users: [
    { id: 'U1', username: 'hospital', password: 'password', role: 'admin', name: 'MedCare Admin', phone: '9800012345' },
    { id: 'U2', username: 'patient', password: 'password', role: 'user', name: 'Siddharth Nair', phone: '9844455667' }
  ],
  appointments: [
    { id: 'APT101', userId: 'U2', doctorId: 'D1', date: today, time: '10:30', status: 'Confirmed', checkedIn: false, symptoms: 'Routine BP checkup' }
  ],
  reviews: [
    { id: 'RV1', doctorId: 'D1', userName: 'Siddharth Nair', rating: 5, comment: 'Very attentive and explained ECG clearly.' }
  ],
  session: null
};

let state = loadState();
let currentTab = 'search';
let filter = { loc: 'All', spec: 'All', q: '' };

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
  const tabs = [{ id: 'search', label: 'Find Doctors & Hospitals' }, { id: 'hospitals', label: 'Hospital Map' }];
  if (user?.role === 'user') tabs.push({ id: 'my-appts', label: 'My Appointments & Check-In' });
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin-manage', label: 'Manage Doctors & Hospitals' });
    tabs.push({ id: 'admin-stats', label: 'Appointments & Stats' });
  }
  document.getElementById('mainNav').innerHTML = tabs.map(t => `<button class="${currentTab===t.id?'active':''}" onclick="switchTab('${t.id}')">${t.label}</button>`).join('');
  document.getElementById('authStatus').innerHTML = user
    ? `<span class="badge badge-teal">${user.role.toUpperCase()}</span><span>${user.name}</span><button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>`
    : `<button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button><button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Signup</button>`;
}

window.switchTab = (t) => { currentTab = t; render(); };
window.logout = () => { state.session = null; saveState(); currentTab = 'search'; toast('Logged out.'); render(); };

window.showAuthModal = (mode = 'login') => {
  openModal(`
    <div class="modal-header"><h2>${mode==='login'?'Patient / Hospital Login':'Registration'}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="lUser" required placeholder="patient or hospital" /></div>
        <div class="form-group"><label>Password</label><input id="lPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div style="margin-top:0.8rem; display:flex; gap:0.5rem;">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('patient')">Demo Patient</button>
        <button class="btn btn-outline btn-sm" onclick="quickLogin('hospital')">Demo Hospital Admin</button>
      </div>
    ` : `
      <form onsubmit="handleRegister(event)">
        <div class="form-group"><label>Role</label><select id="rRole"><option value="user">Patient</option><option value="admin">Hospital</option></select></div>
        <div class="form-group"><label>Full Name</label><input id="rName" required /></div>
        <div class="form-group"><label>Username</label><input id="rUser" required /></div>
        <div class="form-group"><label>Phone</label><input id="rPhone" required /></div>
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
  const u = { id: 'U' + Date.now(), username, password: document.getElementById('rPass').value, role: document.getElementById('rRole').value, name: document.getElementById('rName').value, phone: document.getElementById('rPhone').value };
  state.users.push(u); state.session = { userId: u.id }; saveState(); closeModal(); toast('Account created!'); render();
};

function renderSearch() {
  const locs = ['All', ...new Set(state.hospitals.map(h => h.location))];
  const specs = ['All', ...new Set(state.doctors.map(d => d.specialty))];
  const list = state.doctors.filter(d => {
    const h = state.hospitals.find(x => x.id === d.hospitalId);
    return (filter.loc === 'All' || h?.location === filter.loc) &&
      (filter.spec === 'All' || d.specialty === filter.spec) &&
      (d.name.toLowerCase().includes(filter.q) || d.specialty.toLowerCase().includes(filter.q));
  });
  return `
    <div class="hero">
      <h1>MedCare Online Doctor Appointments</h1>
      <p>Search hospitals and specialists by location, read verified patient ratings, book flexible slots, and submit digital check-in forms.</p>
    </div>
    <div class="toolbar">
      <input id="docQ" value="${filter.q}" placeholder="Search doctor or specialty..." oninput="applyDocFilter()" />
      <select id="docLoc" onchange="applyDocFilter()">${locs.map(l=>`<option ${l===filter.loc?'selected':''}>${l}</option>`).join('')}</select>
      <select id="docSpec" onchange="applyDocFilter()">${specs.map(s=>`<option ${s===filter.spec?'selected':''}>${s}</option>`).join('')}</select>
    </div>
    <div class="grid">
      ${list.map(d => {
        const h = state.hospitals.find(x => x.id === d.hospitalId);
        return `
          <div class="card">
            <div class="flex-between"><span class="badge badge-teal">${d.specialty}</span><span class="badge badge-amber">Rating ${d.rating}</span></div>
            <h3 style="margin-top:0.5rem">${d.name}</h3>
            <p class="muted">${h?.name} (${h?.location})</p>
            <p style="font-size:0.85rem; margin:0.4rem 0">${d.timing} • Fee: ₹${d.fee}</p>
            <div class="flex-between" style="margin-top:0.75rem">
              <button class="btn btn-outline btn-sm" onclick="viewDocReviews('${d.id}')">Reviews</button>
              <button class="btn btn-primary btn-sm" onclick="bookDocModal('${d.id}')">Book Appointment</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

window.applyDocFilter = () => {
  filter = { q: document.getElementById('docQ').value.toLowerCase(), loc: document.getElementById('docLoc').value, spec: document.getElementById('docSpec').value };
  render();
};

window.bookDocModal = (docId) => {
  if (!currentUser()) { toast('Please login to book.'); return showAuthModal('login'); }
  const d = state.doctors.find(x => x.id === docId);
  openModal(`
    <div class="modal-header"><h2>Book ${d.name}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <form onsubmit="confirmAppt(event, '${docId}')">
      <div class="form-group"><label>Preferred Date</label><input id="apDate" type="date" value="${today}" required /></div>
      <div class="form-group"><label>Preferred Time</label><input id="apTime" type="time" value="10:30" required /></div>
      <div class="form-group"><label>Reason / Symptoms</label><textarea id="apSym" rows="2" required></textarea></div>
      <button class="btn btn-primary" style="width:100%" type="submit">Confirm Appointment (₹${d.fee})</button>
    </form>
  `);
};

window.confirmAppt = (e, docId) => {
  e.preventDefault();
  const date = document.getElementById('apDate').value;
  const time = document.getElementById('apTime').value;
  const conflict = state.appointments.some(a =>
    a.doctorId === docId && a.date === date && a.time === time && a.status !== 'Cancelled'
  );
  if (conflict) {
    return toast('This slot is already booked for this doctor. Please choose another time.');
  }
  state.appointments.unshift({
    id: 'APT' + Math.floor(100 + Math.random() * 900),
    userId: currentUser().id, doctorId: docId,
    date, time,
    status: 'Confirmed', checkedIn: false, symptoms: document.getElementById('apSym').value
  });
  saveState(); closeModal(); toast('Appointment booked! Reminder scheduled.'); currentTab = 'my-appts'; render();
};

window.viewDocReviews = (docId) => {
  const d = state.doctors.find(x => x.id === docId);
  const revs = state.reviews.filter(r => r.doctorId === docId);
  openModal(`
    <div class="modal-header"><h2>Reviews — ${d.name}</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    ${revs.map(r => `<div class="card" style="padding:0.75rem; margin-bottom:0.5rem"><strong>${r.userName} (${'★'.repeat(r.rating)})</strong><p class="muted">${r.comment}</p></div>`).join('') || '<p class="muted">No reviews yet.</p>'}
    ${currentUser() ? `
      <form onsubmit="addDocReview(event, '${docId}')" style="margin-top:0.8rem">
        <div class="form-group"><label>Rating</label><select id="drRate"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></div>
        <div class="form-group"><label>Review</label><textarea id="drText" rows="2" required></textarea></div>
        <button class="btn btn-primary btn-sm" type="submit">Submit Review</button>
      </form>
    ` : ''}
  `);
};

window.addDocReview = (e, docId) => {
  e.preventDefault();
  state.reviews.unshift({ id: 'RV' + Date.now(), doctorId: docId, userName: currentUser().name, rating: Number(document.getElementById('drRate').value), comment: document.getElementById('drText').value });
  saveState(); viewDocReviews(docId); toast('Review added!');
};

function renderHospitals() {
  return `
    <div class="grid-2">
      ${state.hospitals.map(h => `
        <div class="card">
          <h3>${h.name}</h3>
          <p class="muted">${h.address} (${h.location})</p>
          <p style="margin:0.5rem 0; font-size:0.85rem"><strong>GPS Coordinates:</strong> ${h.coords}</p>
          <iframe title="${h.name}" width="100%" height="200" style="border:1px solid var(--border); border-radius:8px" src="https://maps.google.com/maps?q=${encodeURIComponent(h.coords)}&z=13&output=embed"></iframe>
        </div>
      `).join('')}
    </div>
  `;
}

function renderMyAppts() {
  const list = state.appointments.filter(a => a.userId === currentUser().id);
  return `
    <div class="card">
      <h2>My Appointments & Check-In</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>ID</th><th>Doctor</th><th>Date/Time</th><th>Status</th><th>Check-In</th><th>Action</th></tr></thead>
          <tbody>
            ${list.map(a => {
              const d = state.doctors.find(x => x.id === a.doctorId);
              return `<tr>
                <td>${a.id}</td>
                <td>${d?.name || a.doctorId}</td>
                <td>${a.date} ${a.time}</td>
                <td><span class="badge ${a.status==='Confirmed'?'badge-green':'badge-red'}">${a.status}</span></td>
                <td>${a.checkedIn ? '<span class="badge badge-teal">Checked-In</span>' : (a.status==='Confirmed' ? `<button class="btn btn-primary btn-sm" onclick="submitCheckIn('${a.id}')">Submit Check-In</button>` : '—')}</td>
                <td>${a.status==='Confirmed'?`<button class="btn btn-danger btn-sm" onclick="cancelAppt('${a.id}')">Cancel</button>`:'—'}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
window.submitCheckIn = (id) => { state.appointments.find(a=>a.id===id).checkedIn = true; saveState(); toast('Check-in form submitted!'); render(); };
window.cancelAppt = (id) => { state.appointments.find(a=>a.id===id).status = 'Cancelled'; saveState(); toast('Appointment cancelled.'); render(); };

function renderAdminManage() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Add / Update Hospital</h3>
        <form onsubmit="addHospital(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Hospital Name</label><input id="hName" required /></div>
          <div class="form-group"><label>City / Location</label><input id="hLoc" required /></div>
          <div class="form-group"><label>Address</label><input id="hAddr" required /></div>
          <button class="btn btn-primary btn-sm" type="submit">Save Hospital</button>
        </form>
      </div>
      <div class="card">
        <h3>Add Doctor & Schedule</h3>
        <form onsubmit="addDoctor(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Doctor Name</label><input id="dName" required /></div>
          <div class="form-group"><label>Specialty</label><input id="dSpec" required /></div>
          <div class="form-group"><label>Hospital</label><select id="dHosp">${state.hospitals.map(h=>`<option value="${h.id}">${h.name}</option>`).join('')}</select></div>
          <div class="form-group"><label>Timing</label><input id="dTime" value="09:00 AM - 01:00 PM" required /></div>
          <div class="form-group"><label>Fee (₹)</label><input id="dFee" type="number" value="600" required /></div>
          <button class="btn btn-primary btn-sm" type="submit">Add Doctor</button>
        </form>
      </div>
    </div>
  `;
}
window.addHospital = (e) => {
  e.preventDefault();
  state.hospitals.push({ id: 'H' + Date.now(), name: document.getElementById('hName').value, location: document.getElementById('hLoc').value, address: document.getElementById('hAddr').value, coords: '13.0827,80.2707' });
  saveState(); toast('Hospital added!'); render();
};
window.addDoctor = (e) => {
  e.preventDefault();
  state.doctors.push({ id: 'D' + Date.now(), name: document.getElementById('dName').value, specialty: document.getElementById('dSpec').value, hospitalId: document.getElementById('dHosp').value, timing: document.getElementById('dTime').value, fee: Number(document.getElementById('dFee').value), rating: 4.9 });
  saveState(); toast('Doctor added!'); render();
};

function renderAdminStats() {
  const confirmed = state.appointments.filter(a => a.status === 'Confirmed').length;
  return `
    <div class="card">
      <h2>Appointment Statistics & Ratings</h2>
      <p style="margin-top:0.6rem"><strong>Total Hospitals:</strong> ${state.hospitals.length} • <strong>Total Doctors:</strong> ${state.doctors.length}</p>
      <p><strong>Confirmed Appointments:</strong> ${confirmed} • <strong>Checked-In:</strong> ${state.appointments.filter(a=>a.checkedIn).length}</p>
      <p><strong>Total Patient Reviews:</strong> ${state.reviews.length}</p>
    </div>
  `;
}

function render() {
  renderNav();
  const views = { 'search': renderSearch, 'hospitals': renderHospitals, 'my-appts': renderMyAppts, 'admin-manage': renderAdminManage, 'admin-stats': renderAdminStats };
  document.getElementById('app').innerHTML = (views[currentTab] || renderSearch)();
}
render();
