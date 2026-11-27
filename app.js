const {useState, useEffect} = React;
const h = htm.bind(React.createElement);

/* ---- Settings and helpers ---- */
const KEY = 'lms-v1';
const FINE_PER_DAY = 5;
const LOAN_DAYS = 14;
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const today = () => addDays(0);
const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const isOverdue = l => !l.returned && l.due < today();
const fineOf = l => {
  if (l.returned) return l.fine || 0;
  const late = dayDiff(l.due, today());
  return late > 0 ? late * FINE_PER_DAY : 0;
};
const nextId = (list, prefix) => prefix + String(Math.max(0, ...list.map(x => +x.id.slice(1))) + 1).padStart(3, '0');

/* ---- Local storage (prototype only; no backend) ---- */
const seed = () => ({
  users: [
    {username: 'librarian', pw: 'lib123', role: 'librarian', name: 'Librarian'},
    {username: 'student', pw: 'stu123', role: 'student', name: 'Student One'},
    {username: 'meena', pw: 'stu456', role: 'student', name: 'Meena Rao'}
  ],
  books: [
    {id: 'B001', title: 'Data Structures Using C', author: 'Reema Thareja', copies: 3, available: 3},
    {id: 'B002', title: 'Database Management Systems', author: 'Raghu Ramakrishnan', copies: 2, available: 1},
    {id: 'B003', title: 'Python for Everybody', author: 'Charles Severance', copies: 2, available: 1},
    {id: 'B004', title: 'Operating System Concepts', author: 'Abraham Silberschatz', copies: 2, available: 2},
    {id: 'B005', title: 'Engineering Mathematics', author: 'B.S. Grewal', copies: 3, available: 3}
  ],
  loans: [
    {id: 'L001', bookId: 'B003', user: 'student', issued: addDays(-10), due: addDays(4), returned: null, fine: 0},
    {id: 'L002', bookId: 'B002', user: 'student', issued: addDays(-20), due: addDays(-6), returned: null, fine: 0}
  ]
});
const load = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.books) return s; } catch (e) {}
  return seed();
};
const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };

/* ---- Login ---- */
function Login({users, onLogin}) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const go = e => {
    e.preventDefault();
    const found = users.find(x => x.username === u.trim().toLowerCase() && x.pw === p);
    if (found) onLogin(found); else setErr('Invalid username or password.');
  };
  return h`<div class="login">
    <form class="card login-card" onSubmit=${go}>
      <h1>Library Management System</h1>
      <p class="mu">Please login to continue</p>
      <label>Username<input required value=${u} onInput=${e => setU(e.target.value)}/></label>
      <label>Password<input type="password" required value=${p} onInput=${e => setP(e.target.value)}/></label>
      ${err && h`<div class="err">${err}</div>`}
      <button class="btn p">Login</button>
      <p class="sm mu">Demo accounts: librarian / lib123 &nbsp;|&nbsp; student / stu123</p>
    </form>
  </div>`;
}

/* ---- Dashboard ---- */
function Dashboard({db, user}) {
  const isLib = user.role === 'librarian';
  const loans = isLib ? db.loans : db.loans.filter(l => l.user === user.username);
  const active = loans.filter(l => !l.returned);
  const overdue = active.filter(isOverdue);
  const fines = loans.reduce((t, l) => t + fineOf(l), 0);
  const stats = isLib
    ? [['Titles', db.books.length], ['Copies on shelf', db.books.reduce((t, b) => t + b.available, 0)],
       ['Active loans', active.length], ['Overdue', overdue.length], ['Fines (Rs.)', fines]]
    : [['My active loans', active.length], ['Overdue', overdue.length], ['Fines (Rs.)', fines]];
  return h`<div>
    <h1>Welcome, ${user.name}</h1>
    <p class="mu">${new Date().toDateString()}</p>
    <div class="stats">${stats.map(([label, n]) => h`<div class="stat" key=${label}><span class="sm mu">${label}</span><b>${n}</b></div>`)}</div>
    ${overdue.length > 0 && h`<div class="card warn"><h2>Overdue loans</h2>
      ${overdue.map(l => h`<div key=${l.id} class="row-line">${l.id} · ${db.books.find(b => b.id === l.bookId)?.title} · due ${l.due} · fine Rs. ${fineOf(l)}</div>`)}
    </div>`}
    <p class="sm mu">Fine rule: Rs. ${FINE_PER_DAY} per day after the due date. Loan period: ${LOAN_DAYS} days.</p>
  </div>`;
}

/* ---- Catalogue ---- */
function BooksView({books, isLib, onAdd}) {
  const [q, setQ] = useState('');
  const [f, setF] = useState({title: '', author: '', copies: 1});
  const list = books.filter(b => (b.id + ' ' + b.title + ' ' + b.author).toLowerCase().includes(q.toLowerCase()));
  const submit = e => {
    e.preventDefault();
    onAdd({title: f.title.trim(), author: f.author.trim(), copies: +f.copies});
    setF({title: '', author: '', copies: 1});
  };
  return h`<div>
    <h1>Catalogue</h1>
    <input placeholder="Search by title, author or ID" value=${q} onInput=${e => setQ(e.target.value)}/>
    ${isLib && h`<form class="card" onSubmit=${submit}>
      <h2>Add a book</h2>
      <div class="grid3">
        <input required placeholder="Title" value=${f.title} onInput=${e => setF({...f, title: e.target.value})}/>
        <input required placeholder="Author" value=${f.author} onInput=${e => setF({...f, author: e.target.value})}/>
        <input required type="number" min="1" placeholder="Copies" value=${f.copies} onInput=${e => setF({...f, copies: e.target.value})}/>
      </div>
      <button class="btn p">Add book</button>
    </form>`}
    <div class="card table-wrap"><table>
      <thead><tr><th>ID</th><th>Title</th><th>Author</th><th>Copies</th><th>Available</th></tr></thead>
      <tbody>${list.map(b => h`<tr key=${b.id}><td>${b.id}</td><td>${b.title}</td><td>${b.author}</td><td>${b.copies}</td>
        <td class=${b.available > 0 ? 'ok' : 'err-t'}>${b.available}</td></tr>`)}</tbody>
    </table>${list.length === 0 && h`<div class="empty">No books found.</div>`}</div>
  </div>`;
}

/* ---- Loans: issue and return (librarian), own loans (student) ---- */
function LoansView({db, user, onIssue, onReturn}) {
  const isLib = user.role === 'librarian';
  const loans = (isLib ? db.loans : db.loans.filter(l => l.user === user.username)).slice().reverse();
  const students = db.users.filter(u => u.role === 'student');
  const available = db.books.filter(b => b.available > 0);
  const [s, setS] = useState('');
  const [b, setB] = useState('');
  const bookTitle = id => db.books.find(x => x.id === id)?.title || id;
  const studentName = un => db.users.find(x => x.username === un)?.name || un;
  const status = l => l.returned ? 'Returned' : isOverdue(l) ? 'Overdue' : 'Active';
  const issue = e => {
    e.preventDefault();
    if (s && b) { onIssue(b, s); setS(''); setB(''); }
  };
  return h`<div>
    <h1>${isLib ? 'Issue & Return' : 'My Loans'}</h1>
    ${isLib && h`<form class="card" onSubmit=${issue}>
      <h2>Issue a book</h2>
      <div class="grid3">
        <select required value=${s} onChange=${e => setS(e.target.value)}>
          <option value="">Select student</option>
          ${students.map(x => h`<option value=${x.username}>${x.name}</option>`)}
        </select>
        <select required value=${b} onChange=${e => setB(e.target.value)}>
          <option value="">Select book</option>
          ${available.map(x => h`<option value=${x.id}>${x.title} (${x.available} left)</option>`)}
        </select>
        <button class="btn p">Issue for ${LOAN_DAYS} days</button>
      </div>
    </form>`}
    <div class="card table-wrap"><table>
      <thead><tr><th>Loan</th><th>Book</th>${isLib && h`<th>Student</th>`}<th>Issued</th><th>Due</th><th>Status</th><th>Fine (Rs.)</th>${isLib && h`<th></th>`}</tr></thead>
      <tbody>${loans.map(l => h`<tr key=${l.id}>
        <td>${l.id}</td><td>${bookTitle(l.bookId)}</td>
        ${isLib && h`<td>${studentName(l.user)}</td>`}
        <td>${l.issued}</td><td>${l.due}</td>
        <td class=${status(l) === 'Overdue' ? 'err-t' : ''}>${status(l)}</td>
        <td>${fineOf(l)}</td>
        ${isLib && h`<td>${!l.returned && h`<button class="btn s" onClick=${() => onReturn(l.id)}>Return</button>`}</td>`}
      </tr>`)}</tbody>
    </table>${loans.length === 0 && h`<div class="empty">No loans yet.</div>`}</div>
  </div>`;
}

/* ---- App shell ---- */
function App() {
  const [db, setDb] = useState(load);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('dash');
  const [msg, setMsg] = useState('');
  useEffect(() => save(db), [db]);
  const say = m => { setMsg(m); setTimeout(() => setMsg(''), 2500); };

  if (!user) return h`<${Login} users=${db.users} onLogin=${u => { setUser(u); setTab('dash'); }}/>`;

  const isLib = user.role === 'librarian';
  const tabs = [['dash', 'Dashboard'], ['books', 'Catalogue'], ['loans', isLib ? 'Issue & Return' : 'My Loans']];

  const addBook = b => {
    setDb(d => ({...d, books: [...d.books, {id: nextId(d.books, 'B'), title: b.title, author: b.author, copies: b.copies, available: b.copies}]}));
    say('Book added to catalogue.');
  };
  const issue = (bookId, username) => {
    setDb(d => ({
      ...d,
      books: d.books.map(x => x.id === bookId ? {...x, available: x.available - 1} : x),
      loans: [...d.loans, {id: nextId(d.loans, 'L'), bookId, user: username, issued: today(), due: addDays(LOAN_DAYS), returned: null, fine: 0}]
    }));
    say('Book issued.');
  };
  const giveBack = id => {
    setDb(d => {
      const l = d.loans.find(x => x.id === id);
      if (!l || l.returned) return d;
      const fine = fineOf(l);
      return {
        ...d,
        loans: d.loans.map(x => x.id === id ? {...x, returned: today(), fine} : x),
        books: d.books.map(b => b.id === l.bookId ? {...b, available: b.available + 1} : b)
      };
    });
    say('Book returned.');
  };

  return h`<div>
    <header class="top">
      <b>Library Management System</b>
      <span class="sm">${user.name} (${isLib ? 'Librarian' : 'Student'})</span>
      <button class="btn s" onClick=${() => setUser(null)}>Logout</button>
    </header>
    <nav class="tabs">${tabs.map(([k, l]) => h`<button key=${k} class=${'tab ' + (tab === k ? 'on' : '')} onClick=${() => setTab(k)}>${l}</button>`)}</nav>
    <main>
      ${tab === 'dash' && h`<${Dashboard} db=${db} user=${user}/>`}
      ${tab === 'books' && h`<${BooksView} books=${db.books} isLib=${isLib} onAdd=${addBook}/>`}
      ${tab === 'loans' && h`<${LoansView} db=${db} user=${user} onIssue=${issue} onReturn=${giveBack}/>`}
    </main>
    ${msg && h`<div class="toast" role="status">${msg}</div>`}
  </div>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(h`<${App}/>`);
