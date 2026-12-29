const STORAGE_KEY = 'exp01_library_v1';

const defaultState = {
  books: [
    { id: 'B101', title: 'Internet & World Wide Web: How to Program', author: 'Paul Deitel', isbn: '978-0132151009', category: 'Web Development', copies: 5, available: 4, rack: 'CS-A1', desc: 'Comprehensive guide to HTML5, CSS3, JavaScript, DOM, and server-side programming.' },
    { id: 'B102', title: 'Database System Concepts', author: 'Abraham Silberschatz', isbn: '978-0078022159', category: 'Databases', copies: 4, available: 3, rack: 'CS-B2', desc: 'Core relational database design, SQL, transactions, and distributed data systems.' },
    { id: 'B103', title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Software Engineering', copies: 3, available: 3, rack: 'CS-C1', desc: 'Handbook of agile software craftsmanship, refactoring, and readable code.' },
    { id: 'B104', title: 'Computer Networking: A Top-Down Approach', author: 'James F. Kurose', isbn: '978-0133594140', category: 'Networking', copies: 6, available: 5, rack: 'CS-D4', desc: 'Application-layer protocols, TCP/IP, routing, and network security fundamentals.' },
    { id: 'B105', title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', isbn: '978-1593279509', category: 'Web Development', copies: 4, available: 4, rack: 'CS-A3', desc: 'Modern introduction to programming with JavaScript, asynchronous patterns, and Node.js.' }
  ],
  users: [
    { id: 'U1', username: 'admin', password: 'password', role: 'admin', name: 'Dr. Kavita Rao (Librarian)', email: 'librarian@campus.edu', department: 'Central Library', phone: '9876543210' },
    { id: 'U2', username: 'student', password: 'password', role: 'user', name: 'Aarav Sharma', email: 'aarav@campus.edu', department: 'CSE - 3rd Year', phone: '9123456780' }
  ],
  borrows: [
    { id: 'BR1', bookId: 'B101', userId: 'U2', issueDate: '2026-12-01', expDate: '2026-12-15', returnDate: '', status: 'Issued' },
    { id: 'BR2', bookId: 'B102', userId: 'U2', issueDate: '2026-11-10', expDate: '2026-11-24', returnDate: '2026-11-23', status: 'Returned' }
  ],
  fines: [
    { id: 'F1', userId: 'U2', borrowId: 'BR1', amount: 70, reason: 'Overdue by 14 days (Rs. 5/day)', status: 'Unpaid', date: '2026-12-29' }
  ],
  materials: [
    { id: 'M1', title: 'HTML5, CSS3 & Responsive Layout Notes', year: '2nd Year', semester: 'Sem 4', subject: 'Internet Programming', content: 'Unit 1: Semantic HTML5 tags, Flexbox, CSS Grid, Media Queries, and Accessibility.' },
    { id: 'M2', title: 'JavaScript DOM & AJAX Lab Manual', year: '3rd Year', semester: 'Sem 5', subject: 'Web Technology', content: 'Lab Exercises: Event delegation, Fetch API, Promises, LocalStorage, and JSON.' },
    { id: 'M3', title: 'SQL & Normalization Question Bank', year: '2nd Year', semester: 'Sem 3', subject: 'DBMS', content: '1NF, 2NF, 3NF, BCNF examples with 25 solved SQL queries.' }
  ],
  contacts: [],
  session: null
};

let state = loadState();
let currentTab = 'catalog';

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
function openModal(html) {
  document.getElementById('modalContent').innerHTML = html;
  document.getElementById('modalBackdrop').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modalBackdrop').classList.add('hidden');
}
document.getElementById('modalBackdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modalBackdrop') closeModal();
});

function currentUser() {
  return state.users.find(u => u.id === state.session?.userId) || null;
}

function renderNav() {
  const user = currentUser();
  const nav = document.getElementById('mainNav');
  const tabs = [
    { id: 'catalog', label: 'Book Catalog' },
    { id: 'materials', label: 'Study Materials' },
    { id: 'contact', label: 'Contact Us' }
  ];
  if (user?.role === 'user') {
    tabs.push({ id: 'my-borrows', label: 'My Borrow History' });
    tabs.push({ id: 'my-fines', label: 'Check Fine' });
    tabs.push({ id: 'profile', label: 'My Profile' });
  }
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin-books', label: 'Manage Books' });
    tabs.push({ id: 'admin-issues', label: 'Issue / Return & Fines' });
    tabs.push({ id: 'admin-materials', label: 'Manage Materials' });
  }

  nav.innerHTML = tabs.map(t => `<button class="${currentTab === t.id ? 'active' : ''}" onclick="switchTab('${t.id}')">${t.label}</button>`).join('');

  const auth = document.getElementById('authStatus');
  if (user) {
    auth.innerHTML = `
      <span class="badge ${user.role === 'admin' ? 'badge-amber' : 'badge-blue'}">${user.role.toUpperCase()}</span>
      <span>${user.name}</span>
      <button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>
    `;
  } else {
    auth.innerHTML = `
      <button class="btn btn-outline btn-sm" onclick="showAuthModal('login')">Login</button>
      <button class="btn btn-primary btn-sm" onclick="showAuthModal('register')">Register</button>
    `;
  }
}

window.switchTab = function(tab) {
  currentTab = tab;
  render();
};

window.logout = function() {
  state.session = null;
  saveState();
  currentTab = 'catalog';
  toast('Logged out successfully.');
  render();
};

window.showAuthModal = function(mode = 'login') {
  openModal(`
    <div class="modal-header">
      <h2>${mode === 'login' ? 'Login to CampusLib' : 'Student Registration'}</h2>
      <button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button>
    </div>
    ${mode === 'login' ? `
      <form onsubmit="handleLogin(event)">
        <div class="form-group"><label>Username</label><input id="loginUser" required placeholder="student or admin" /></div>
        <div class="form-group"><label>Password</label><input id="loginPass" type="password" required placeholder="password" /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Login</button>
      </form>
      <div style="margin-top:1rem; display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" onclick="quickLogin('student')">Demo Student</button>
        <button class="btn btn-outline btn-sm" onclick="quickLogin('admin')">Demo Librarian Admin</button>
      </div>
    ` : `
      <form onsubmit="handleRegister(event)">
        <div class="form-group"><label>Full Name</label><input id="regName" required /></div>
        <div class="form-group"><label>Username</label><input id="regUser" required /></div>
        <div class="form-group"><label>Email</label><input id="regEmail" type="email" required /></div>
        <div class="form-group"><label>Department / Year</label><input id="regDept" required placeholder="e.g. CSE - 2nd Year" /></div>
        <div class="form-group"><label>Phone</label><input id="regPhone" required /></div>
        <div class="form-group"><label>Password</label><input id="regPass" type="password" required /></div>
        <button class="btn btn-primary" style="width:100%" type="submit">Create Account</button>
      </form>
    `}
  `);
};

window.quickLogin = function(username) {
  const user = state.users.find(u => u.username === username);
  if (user) {
    state.session = { userId: user.id };
    saveState();
    closeModal();
    toast(`Welcome back, ${user.name}`);
    render();
  }
};

window.handleLogin = function(e) {
  e.preventDefault();
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value;
  const user = state.users.find(x => x.username === u && x.password === p);
  if (!user) return toast('Invalid username or password.');
  state.session = { userId: user.id };
  saveState();
  closeModal();
  toast(`Logged in as ${user.name}`);
  render();
};

window.handleRegister = function(e) {
  e.preventDefault();
  const username = document.getElementById('regUser').value.trim();
  if (state.users.some(u => u.username === username)) return toast('Username already exists.');
  const newUser = {
    id: 'U' + Date.now(),
    username,
    password: document.getElementById('regPass').value,
    role: 'user',
    name: document.getElementById('regName').value.trim(),
    email: document.getElementById('regEmail').value.trim(),
    department: document.getElementById('regDept').value.trim(),
    phone: document.getElementById('regPhone').value.trim()
  };
  state.users.push(newUser);
  state.session = { userId: newUser.id };
  saveState();
  closeModal();
  toast('Registration successful!');
  render();
};

function renderCatalog() {
  const q = (document.getElementById('bookSearch')?.value || '').toLowerCase();
  const cat = document.getElementById('bookCat')?.value || 'All';
  const categories = ['All', ...new Set(state.books.map(b => b.category))];
  const filtered = state.books.filter(b =>
    (cat === 'All' || b.category === cat) &&
    (b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.toLowerCase().includes(q))
  );

  return `
    <div class="hero">
      <div>
        <h1>Local College Library Portal</h1>
        <p>Search books, check real-time availability, track borrow expiry dates, calculate fines, and download year/semester-wise study materials.</p>
      </div>
      <div style="display:flex; gap:0.5rem;">
        <button class="btn btn-outline" onclick="switchTab('materials')">Browse Materials</button>
      </div>
    </div>

    <div class="stats-row">
      <div class="stat-box"><div class="label">Total Titles</div><div class="value">${state.books.length}</div></div>
      <div class="stat-box"><div class="label">Available Copies</div><div class="value">${state.books.reduce((s,b)=>s+b.available,0)}</div></div>
      <div class="stat-box"><div class="label">Active Issues</div><div class="value">${state.borrows.filter(b=>b.status==='Issued').length}</div></div>
      <div class="stat-box"><div class="label">Study Materials</div><div class="value">${state.materials.length}</div></div>
    </div>

    <div class="toolbar">
      <input id="bookSearch" value="${q}" placeholder="Search by title, author, or ISBN..." oninput="renderCatalogGrid()" />
      <select id="bookCat" onchange="renderCatalogGrid()">
        ${categories.map(c => `<option value="${c}" ${c===cat?'selected':''}>${c}</option>`).join('')}
      </select>
    </div>

    <div class="grid" id="catalogGrid">
      ${renderBookCards(filtered)}
    </div>
  `;
}

function renderBookCards(books) {
  if (!books.length) return `<div class="card"><p class="muted">No books matched your search.</p></div>`;
  return books.map(b => `
    <div class="card book-card">
      <div>
        <div class="book-cover">${b.category}</div>
        <div style="margin-top:0.75rem" class="flex-between">
          <span class="badge badge-blue">${b.category}</span>
          <span class="badge ${b.available > 0 ? 'badge-green' : 'badge-red'}">${b.available}/${b.copies} Available</span>
        </div>
        <h3 style="margin-top:0.5rem; font-size:1.02rem">${b.title}</h3>
        <p class="muted">by ${b.author} • Rack ${b.rack}</p>
      </div>
      <button class="btn btn-outline btn-sm" onclick="viewBookDetails('${b.id}')">View Book Details</button>
    </div>
  `).join('');
}

window.renderCatalogGrid = function() {
  const q = document.getElementById('bookSearch').value.toLowerCase();
  const cat = document.getElementById('bookCat').value;
  const filtered = state.books.filter(b =>
    (cat === 'All' || b.category === cat) &&
    (b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.toLowerCase().includes(q))
  );
  document.getElementById('catalogGrid').innerHTML = renderBookCards(filtered);
};

window.viewBookDetails = function(id) {
  const b = state.books.find(x => x.id === id);
  if (!b) return;
  openModal(`
    <div class="modal-header">
      <h2>${b.title}</h2>
      <button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button>
    </div>
    <p><strong>Author:</strong> ${b.author}</p>
    <p><strong>ISBN:</strong> ${b.isbn}</p>
    <p><strong>Category:</strong> ${b.category} | <strong>Rack:</strong> ${b.rack}</p>
    <p><strong>Availability:</strong> ${b.available} of ${b.copies} copies available</p>
    <p style="margin-top:0.8rem" class="muted">${b.desc}</p>
  `);
};

function renderMaterials() {
  const years = ['All', '1st Year', '2nd Year', '3rd Year', '4th Year'];
  const sems = ['All', 'Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'];
  return `
    <div class="card">
      <h2>Year & Semester-Wise Study Materials</h2>
      <p class="muted" style="margin-bottom:1rem">Search and download syllabus notes, lab manuals, and question banks.</p>
      <div class="toolbar">
        <input id="matSearch" placeholder="Search subject or title..." oninput="filterMaterials()" />
        <select id="matYear" onchange="filterMaterials()">${years.map(y=>`<option>${y}</option>`).join('')}</select>
        <select id="matSem" onchange="filterMaterials()">${sems.map(s=>`<option>${s}</option>`).join('')}</select>
      </div>
      <div id="materialsList" class="grid">
        ${renderMaterialCards(state.materials)}
      </div>
    </div>
  `;
}

function renderMaterialCards(list) {
  if (!list.length) return `<p class="muted">No materials found for selected filters.</p>`;
  return list.map(m => `
    <div class="card">
      <div class="flex-between">
        <span class="badge badge-blue">${m.year}</span>
        <span class="badge badge-amber">${m.semester}</span>
      </div>
      <h3 style="margin-top:0.6rem; font-size:1rem">${m.title}</h3>
      <p class="muted">${m.subject}</p>
      <p style="font-size:0.86rem; margin:0.5rem 0">${m.content}</p>
      <button class="btn btn-primary btn-sm" onclick="downloadMaterial('${m.id}')">Download Material</button>
    </div>
  `).join('');
}

window.filterMaterials = function() {
  const q = document.getElementById('matSearch').value.toLowerCase();
  const y = document.getElementById('matYear').value;
  const s = document.getElementById('matSem').value;
  const list = state.materials.filter(m =>
    (y === 'All' || m.year === y) &&
    (s === 'All' || m.semester === s) &&
    (m.title.toLowerCase().includes(q) || m.subject.toLowerCase().includes(q))
  );
  document.getElementById('materialsList').innerHTML = renderMaterialCards(list);
};

window.downloadMaterial = function(id) {
  const m = state.materials.find(x => x.id === id);
  if (!m) return;
  const text = `CAMPUSLIB STUDY MATERIAL\nTitle: ${m.title}\nSubject: ${m.subject}\nYear/Semester: ${m.year} - ${m.semester}\n\n${m.content}\n`;
  const blob = new Blob([text], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${m.title.replace(/[^a-z0-9]+/gi, '_')}.txt`;
  a.click();
  toast('Material downloaded!');
};

function renderContact() {
  return `
    <div class="grid-2">
      <div class="card">
        <h2>Contact Librarian</h2>
        <p class="muted" style="margin-bottom:1rem">Request new books, report damaged copies, or ask about membership.</p>
        <form onsubmit="submitContact(event)">
          <div class="form-group"><label>Your Name</label><input id="cName" required /></div>
          <div class="form-group"><label>Email</label><input id="cEmail" type="email" required /></div>
          <div class="form-group"><label>Message</label><textarea id="cMsg" rows="4" required></textarea></div>
          <button class="btn btn-primary" type="submit">Send Message</button>
        </form>
      </div>
      <div class="card">
        <h3>Library Hours & Location</h3>
        <p style="margin-top:0.6rem"><strong>Address:</strong> Central Academic Block, Ground Floor</p>
        <p><strong>Hours:</strong> Mon–Sat, 8:00 AM – 8:00 PM</p>
        <p><strong>Email:</strong> librarian@campus.edu</p>
        <p><strong>Phone:</strong> +91 98765 43210</p>
        ${state.contacts.length ? `<hr style="margin:1rem 0; border-color:var(--border)"><h4>Recent Inquiries</h4>` + state.contacts.map(c=>`<p class="muted">• ${c.name}: ${c.msg}</p>`).join('') : ''}
      </div>
    </div>
  `;
}

window.submitContact = function(e) {
  e.preventDefault();
  state.contacts.unshift({
    name: document.getElementById('cName').value,
    email: document.getElementById('cEmail').value,
    msg: document.getElementById('cMsg').value
  });
  saveState();
  toast('Inquiry submitted to Librarian.');
  render();
};

function renderMyBorrows() {
  const user = currentUser();
  const list = state.borrows.filter(b => b.userId === user.id);
  return `
    <div class="card">
      <h2>My Borrow History</h2>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Book Title</th><th>Issue Date</th><th>Exp Date</th><th>Return Date</th><th>Status</th></tr></thead>
          <tbody>
            ${list.length ? list.map(br => {
              const book = state.books.find(b => b.id === br.bookId);
              return `<tr>
                <td>${book ? book.title : br.bookId}</td>
                <td>${br.issueDate}</td>
                <td>${br.expDate}</td>
                <td>${br.returnDate || '—'}</td>
                <td><span class="badge ${br.status==='Returned'?'badge-green':'badge-amber'}">${br.status}</span></td>
              </tr>`;
            }).join('') : '<tr><td colspan="5" class="muted">No borrow records yet.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderMyFines() {
  const user = currentUser();
  const list = state.fines.filter(f => f.userId === user.id);
  const totalUnpaid = list.filter(f => f.status === 'Unpaid').reduce((s,f) => s + Number(f.amount), 0);
  return `
    <div class="card">
      <div class="flex-between">
        <h2>My Fines</h2>
        <span class="badge ${totalUnpaid>0?'badge-red':'badge-green'}">Total Unpaid: ₹${totalUnpaid}</span>
      </div>
      <div class="table-wrap" style="margin-top:1rem">
        <table>
          <thead><tr><th>Date</th><th>Reason</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${list.length ? list.map(f => `<tr>
              <td>${f.date}</td>
              <td>${f.reason}</td>
              <td>₹${f.amount}</td>
              <td><span class="badge ${f.status==='Paid'?'badge-green':'badge-red'}">${f.status}</span></td>
              <td>${f.status==='Unpaid' ? `<button class="btn btn-primary btn-sm" onclick="payFine('${f.id}')">Pay Fine</button>` : 'Cleared'}</td>
            </tr>`).join('') : '<tr><td colspan="5" class="muted">No fines on your account.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

window.payFine = function(id) {
  const f = state.fines.find(x => x.id === id);
  if (f) { f.status = 'Paid'; saveState(); toast('Fine paid successfully!'); render(); }
};

function renderProfile() {
  const u = currentUser();
  return `
    <div class="card" style="max-width:560px">
      <h2>My Profile</h2>
      <form onsubmit="updateProfile(event)" style="margin-top:1rem">
        <div class="form-group"><label>Full Name</label><input id="pName" value="${u.name}" required /></div>
        <div class="form-group"><label>Email</label><input id="pEmail" value="${u.email}" required /></div>
        <div class="form-group"><label>Department</label><input id="pDept" value="${u.department}" required /></div>
        <div class="form-group"><label>Phone</label><input id="pPhone" value="${u.phone}" required /></div>
        <button class="btn btn-primary" type="submit">Update Profile</button>
      </form>
    </div>
  `;
}

window.updateProfile = function(e) {
  e.preventDefault();
  const u = currentUser();
  u.name = document.getElementById('pName').value;
  u.email = document.getElementById('pEmail').value;
  u.department = document.getElementById('pDept').value;
  u.phone = document.getElementById('pPhone').value;
  saveState();
  toast('Profile updated!');
  render();
};

function renderAdminBooks() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Add New Book</h3>
        <form onsubmit="addBook(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Title</label><input id="abTitle" required /></div>
          <div class="form-group"><label>Author</label><input id="abAuthor" required /></div>
          <div class="form-group"><label>ISBN</label><input id="abIsbn" required /></div>
          <div class="form-group"><label>Category</label><input id="abCat" required /></div>
          <div class="form-group"><label>Copies</label><input id="abCopies" type="number" min="1" value="3" required /></div>
          <div class="form-group"><label>Rack</label><input id="abRack" required placeholder="CS-A2" /></div>
          <div class="form-group"><label>Description</label><textarea id="abDesc" rows="2"></textarea></div>
          <button class="btn btn-primary" type="submit">Add Book</button>
        </form>
      </div>
      <div class="card">
        <h3>Inventory (${state.books.length} Books)</h3>
        <div class="table-wrap" style="margin-top:0.8rem">
          <table>
            <thead><tr><th>Title</th><th>Avail/Total</th><th>Actions</th></tr></thead>
            <tbody>
              ${state.books.map(b => `<tr>
                <td><strong>${b.title}</strong><br><span class="muted">${b.author}</span></td>
                <td>${b.available}/${b.copies}</td>
                <td>
                  <button class="btn btn-outline btn-sm" onclick="editBookPrompt('${b.id}')">Edit</button>
                  <button class="btn btn-danger btn-sm" onclick="deleteBook('${b.id}')">Delete</button>
                </td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

window.addBook = function(e) {
  e.preventDefault();
  const copies = Number(document.getElementById('abCopies').value);
  state.books.unshift({
    id: 'B' + Date.now(),
    title: document.getElementById('abTitle').value,
    author: document.getElementById('abAuthor').value,
    isbn: document.getElementById('abIsbn').value,
    category: document.getElementById('abCat').value,
    copies,
    available: copies,
    rack: document.getElementById('abRack').value,
    desc: document.getElementById('abDesc').value || 'Library reference book.'
  });
  saveState();
  toast('Book added to catalog!');
  render();
};

window.editBookPrompt = function(id) {
  const b = state.books.find(x => x.id === id);
  openModal(`
    <div class="modal-header"><h2>Update Book</h2><button class="btn btn-outline btn-sm" onclick="closeModal()">✕</button></div>
    <form onsubmit="saveBookEdit(event, '${id}')">
      <div class="form-group"><label>Title</label><input id="ebTitle" value="${b.title}" required /></div>
      <div class="form-group"><label>Author</label><input id="ebAuthor" value="${b.author}" required /></div>
      <div class="form-group"><label>Total Copies</label><input id="ebCopies" type="number" min="1" value="${b.copies}" required /></div>
      <div class="form-group"><label>Available Copies</label><input id="ebAvail" type="number" min="0" value="${b.available}" required /></div>
      <button class="btn btn-primary" type="submit">Save Changes</button>
    </form>
  `);
};

window.saveBookEdit = function(e, id) {
  e.preventDefault();
  const b = state.books.find(x => x.id === id);
  b.title = document.getElementById('ebTitle').value;
  b.author = document.getElementById('ebAuthor').value;
  b.copies = Number(document.getElementById('ebCopies').value);
  b.available = Number(document.getElementById('ebAvail').value);
  saveState();
  closeModal();
  toast('Book updated!');
  render();
};

window.deleteBook = function(id) {
  state.books = state.books.filter(b => b.id !== id);
  saveState();
  toast('Book deleted.');
  render();
};

function renderAdminIssues() {
  const students = state.users.filter(u => u.role === 'user');
  const today = new Date().toISOString().slice(0, 10);
  const twoWeeks = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Issue Book to Student</h3>
        <form onsubmit="issueBook(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Student</label>
            <select id="isUser">${students.map(s=>`<option value="${s.id}">${s.name} (${s.username})</option>`).join('')}</select>
          </div>
          <div class="form-group"><label>Book</label>
            <select id="isBook">${state.books.filter(b=>b.available>0).map(b=>`<option value="${b.id}">${b.title} (${b.available} avail)</option>`).join('')}</select>
          </div>
          <div class="form-group"><label>Issue Date</label><input id="isDate" type="date" value="${today}" required /></div>
          <div class="form-group"><label>Expiry Date</label><input id="isExp" type="date" value="${twoWeeks}" required /></div>
          <button class="btn btn-primary" type="submit">Issue Book</button>
        </form>
      </div>

      <div class="card">
        <h3>Make Fine</h3>
        <form onsubmit="makeFine(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Student</label>
            <select id="fnUser">${students.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select>
          </div>
          <div class="form-group"><label>Amount (₹)</label><input id="fnAmt" type="number" min="1" value="50" required /></div>
          <div class="form-group"><label>Reason</label><input id="fnReason" required placeholder="Late return / Damaged pages" /></div>
          <button class="btn btn-danger" type="submit">Assign Fine</button>
        </form>
      </div>
    </div>

    <div class="card">
      <h3>Issued & Returned Books</h3>
      <div class="table-wrap" style="margin-top:0.8rem">
        <table>
          <thead><tr><th>Student</th><th>Book</th><th>Issue Date</th><th>Exp Date</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${state.borrows.map(br => {
              const u = state.users.find(x => x.id === br.userId);
              const b = state.books.find(x => x.id === br.bookId);
              return `<tr>
                <td>${u ? u.name : br.userId}</td>
                <td>${b ? b.title : br.bookId}</td>
                <td>${br.issueDate}</td>
                <td>${br.expDate}</td>
                <td><span class="badge ${br.status==='Returned'?'badge-green':'badge-amber'}">${br.status}</span></td>
                <td>${br.status==='Issued' ? `<button class="btn btn-success btn-sm" onclick="returnBook('${br.id}')">Mark Returned</button>` : `Returned ${br.returnDate}`}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

window.issueBook = function(e) {
  e.preventDefault();
  const bookId = document.getElementById('isBook').value;
  const book = state.books.find(b => b.id === bookId);
  if (!book || book.available <= 0) return toast('Book unavailable.');
  book.available -= 1;
  state.borrows.unshift({
    id: 'BR' + Date.now(),
    userId: document.getElementById('isUser').value,
    bookId,
    issueDate: document.getElementById('isDate').value,
    expDate: document.getElementById('isExp').value,
    returnDate: '',
    status: 'Issued'
  });
  saveState();
  toast('Book issued!');
  render();
};

window.returnBook = function(id) {
  const br = state.borrows.find(x => x.id === id);
  if (!br) return;
  br.status = 'Returned';
  br.returnDate = new Date().toISOString().slice(0, 10);
  const book = state.books.find(b => b.id === br.bookId);
  if (book) book.available += 1;
  const overdueDays = Math.max(0, Math.floor((new Date(br.returnDate) - new Date(br.expDate)) / 86400000));
  if (overdueDays > 0) {
    state.fines.unshift({
      id: 'F' + Date.now(),
      userId: br.userId,
      borrowId: br.id,
      amount: overdueDays * 5,
      reason: `Auto-calculated overdue fine (${overdueDays} days @ ₹5/day)`,
      status: 'Unpaid',
      date: br.returnDate
    });
    toast(`Returned! Overdue fine of ₹${overdueDays * 5} added.`);
  } else {
    toast('Book marked as returned on time.');
  }
  saveState();
  render();
};

window.makeFine = function(e) {
  e.preventDefault();
  state.fines.unshift({
    id: 'F' + Date.now(),
    userId: document.getElementById('fnUser').value,
    borrowId: '',
    amount: Number(document.getElementById('fnAmt').value),
    reason: document.getElementById('fnReason').value,
    status: 'Unpaid',
    date: new Date().toISOString().slice(0, 10)
  });
  saveState();
  toast('Fine assigned.');
  render();
};

function renderAdminMaterials() {
  return `
    <div class="grid-2">
      <div class="card">
        <h3>Upload / Update Study Material</h3>
        <form onsubmit="addMaterial(event)" style="margin-top:0.8rem">
          <div class="form-group"><label>Title</label><input id="amTitle" required /></div>
          <div class="form-group"><label>Subject</label><input id="amSubj" required /></div>
          <div class="form-group"><label>Year</label>
            <select id="amYear"><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option></select>
          </div>
          <div class="form-group"><label>Semester</label>
            <select id="amSem"><option>Sem 1</option><option>Sem 2</option><option>Sem 3</option><option>Sem 4</option><option>Sem 5</option><option>Sem 6</option><option>Sem 7</option><option>Sem 8</option></select>
          </div>
          <div class="form-group"><label>Content / Notes</label><textarea id="amContent" rows="3" required></textarea></div>
          <button class="btn btn-primary" type="submit">Publish Material</button>
        </form>
      </div>
      <div class="card">
        <h3>Published Materials</h3>
        ${state.materials.map(m => `
          <div class="card" style="margin-top:0.75rem">
            <div class="flex-between">
              <strong>${m.title}</strong>
              <button class="btn btn-danger btn-sm" onclick="deleteMaterial('${m.id}')">Delete</button>
            </div>
            <p class="muted">${m.year} • ${m.semester} • ${m.subject}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

window.addMaterial = function(e) {
  e.preventDefault();
  state.materials.unshift({
    id: 'M' + Date.now(),
    title: document.getElementById('amTitle').value,
    subject: document.getElementById('amSubj').value,
    year: document.getElementById('amYear').value,
    semester: document.getElementById('amSem').value,
    content: document.getElementById('amContent').value
  });
  saveState();
  toast('Material published!');
  render();
};

window.deleteMaterial = function(id) {
  state.materials = state.materials.filter(m => m.id !== id);
  saveState();
  toast('Material removed.');
  render();
};

function render() {
  renderNav();
  const app = document.getElementById('app');
  const views = {
    'catalog': renderCatalog,
    'materials': renderMaterials,
    'contact': renderContact,
    'my-borrows': renderMyBorrows,
    'my-fines': renderMyFines,
    'profile': renderProfile,
    'admin-books': renderAdminBooks,
    'admin-issues': renderAdminIssues,
    'admin-materials': renderAdminMaterials
  };
  app.innerHTML = (views[currentTab] || renderCatalog)();
}

render();
