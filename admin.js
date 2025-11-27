// Beginner-level code — simple functions and data arrays

function initAdmin(){
  renderKPIs();
  renderMembersTable();
  renderBooksTable();
  renderLoansTable();
  renderReservationsTable();
  renderTopBorrowed();
}

function renderKPIs(){
  let kpiGrid = document.getElementById('kpiGrid');
  kpiGrid.innerHTML = '';
  let totalMembers = members.length;
  let totalBooks = books.length;
  let activeLoans = loans.filter(l=>l.status==='active').length;
  let overdueLoans = loans.filter(l=>l.status==='overdue').length;
  let pendingRes = reservations.filter(r=>r.status==='pending').length;
  let totalFines = loans.reduce((s,l)=>s + (l.fine||0),0);

  let items = [
    {title:'Total Members', value:totalMembers},
    {title:'Total Books', value:totalBooks},
    {title:'Active Loans', value:activeLoans},
    {title:'Overdue Loans', value:overdueLoans},
    {title:'Pending Reservations', value:pendingRes},
    {title:'Total Fines', value:'$'+totalFines}
  ];

  for(let i=0;i<items.length;i++){
    let it = items[i];
    let div = document.createElement('div');
    div.className = 'kpi';
    div.innerHTML = `<h3>${it.value}</h3><p>${it.title}</p>`;
    kpiGrid.appendChild(div);
  }
}

function showTab(name){
  let tabs = document.querySelectorAll('.tab');
  tabs.forEach(t=>t.classList.remove('active'));
  document.querySelector('.tab[data-tab="'+name+'"]').classList.add('active');

  let panels = document.querySelectorAll('.tab-panel');
  panels.forEach(p=>p.classList.remove('active'));
  document.getElementById(name).classList.add('active');
}

// Members functions
function renderMembersTable(){
  let q = document.getElementById('memberSearch').value.toLowerCase();
  let tbody = document.getElementById('membersTable').getElementsByTagName('tbody')[0];
  tbody.innerHTML = '';
  for(let i=0;i<members.length;i++){
    let m = members[i];
    if(q && !(m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q))) continue;
    let tr = document.createElement('tr');
    tr.innerHTML = `<td>${m.id}</td><td>${m.name}</td><td>${m.email}</td><td>${m.phone}</td><td>${m.affiliation}</td><td><button onclick="openEditMember(${m.id})" class="btn-primary">Edit</button> <button onclick="deleteMember(${m.id})" class="btn-secondary">Delete</button></td>`;
    tbody.appendChild(tr);
  }
}

function openAddMember(){
  let html = `<h3>Add Member</h3><div><label>Name</label><input id='m_name'><label>Email</label><input id='m_email'><label>Password</label><input id='m_pass'><label>Phone</label><input id='m_phone'><label>Affiliation</label><input id='m_aff'><div style='margin-top:10px'><button onclick="addMember()" class='btn-primary'>Save</button> <button onclick="closeModal()" class='btn-secondary'>Cancel</button></div></div>`;
  showModal(html);
}

function addMember(){
  let name = document.getElementById('m_name').value;
  let email = document.getElementById('m_email').value;
  let pass = document.getElementById('m_pass').value || 'pass123';
  let phone = document.getElementById('m_phone').value;
  let aff = document.getElementById('m_aff').value;
  let id = Math.max(...members.map(x=>x.id),0)+1;
  members.push({id:id,name:name,email:email,password:pass,phone:phone,affiliation:aff,joinDate:getTodayDate(),totalBorrows:0});
  closeModal(); renderMembersTable(); renderKPIs(); populateMembers();
}

function openEditMember(id){
  let m = getMemberById(id);
  if(!m) return;
  let html = `<h3>Edit Member</h3><div><label>Name</label><input id='m_name' value='${m.name}'><label>Email</label><input id='m_email' value='${m.email}'><label>Phone</label><input id='m_phone' value='${m.phone}'><label>Affiliation</label><input id='m_aff' value='${m.affiliation}'><div style='margin-top:10px'><button onclick="saveMember(${m.id})" class='btn-primary'>Save</button> <button onclick="closeModal()" class='btn-secondary'>Cancel</button></div></div>`;
  showModal(html);
}

function saveMember(id){
  let m = getMemberById(id);
  if(!m) return;
  m.name = document.getElementById('m_name').value;
  m.email = document.getElementById('m_email').value;
  m.phone = document.getElementById('m_phone').value;
  m.affiliation = document.getElementById('m_aff').value;
  closeModal(); renderMembersTable(); renderKPIs(); populateMembers();
}

function deleteMember(id){
  if(!confirm('Delete member?')) return;
  let idx = members.findIndex(x=>x.id===id);
  if(idx>-1) members.splice(idx,1);
  renderMembersTable(); renderKPIs(); populateMembers();
}

// Books functions
function renderBooksTable(){
  let q = document.getElementById('bookSearch').value.toLowerCase();
  let tbody = document.getElementById('booksTable').getElementsByTagName('tbody')[0];
  tbody.innerHTML = '';
  for(let i=0;i<books.length;i++){
    let b = books[i];
    if(q && !(b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))) continue;
    let tr = document.createElement('tr');
    tr.innerHTML = `<td>${b.id}</td><td>${b.title}</td><td>${b.author}</td><td>${b.year}</td><td>${b.availableCopies}/${b.totalCopies}</td><td>${b.borrowCount}</td><td><button onclick="openEditBook(${b.id})" class='btn-primary'>Edit</button> <button onclick="deleteBook(${b.id})" class='btn-secondary'>Delete</button></td>`;
    tbody.appendChild(tr);
  }
}

function openAddBook(){
  let html = `<h3>Add Book</h3><div><label>Title</label><input id='b_title'><label>Author</label><input id='b_author'><label>Year</label><input id='b_year' type='number'><label>Category</label><input id='b_cat'><label>Cover URL</label><input id='b_cover'><label>Total Copies</label><input id='b_copies' type='number' value='1'><div style='margin-top:10px'><button onclick="addBook()" class='btn-primary'>Save</button> <button onclick="closeModal()" class='btn-secondary'>Cancel</button></div></div>`;
  showModal(html);
}

function addBook(){
  let t = document.getElementById('b_title').value;
  let a = document.getElementById('b_author').value;
  let y = parseInt(document.getElementById('b_year').value) || 2025;
  let c = document.getElementById('b_cat').value || 'Fiction';
  let cover = document.getElementById('b_cover').value || 'https://via.placeholder.com/200x280?text=Cover';
  let copies = parseInt(document.getElementById('b_copies').value) || 1;
  let id = Math.max(...books.map(x=>x.id),0)+1;
  books.push({id:id,title:t,author:a,year:y,description:'',category:c,coverUrl:cover,totalCopies:copies,availableCopies:copies,borrowCount:0});
  closeModal(); renderBooksTable(); renderKPIs();
}

function openEditBook(id){
  let b = getBookById(id);
  if(!b) return;
  let html = `<h3>Edit Book</h3><div><label>Title</label><input id='b_title' value='${b.title}'><label>Author</label><input id='b_author' value='${b.author}'><label>Year</label><input id='b_year' type='number' value='${b.year}'><label>Category</label><input id='b_cat' value='${b.category}'><label>Cover URL</label><input id='b_cover' value='${b.coverUrl}'><label>Total Copies</label><input id='b_copies' type='number' value='${b.totalCopies}'><div style='margin-top:10px'><button onclick="saveBook(${b.id})" class='btn-primary'>Save</button> <button onclick="closeModal()" class='btn-secondary'>Cancel</button></div></div>`;
  showModal(html);
}

function saveBook(id){
  let b = getBookById(id);
  if(!b) return;
  b.title = document.getElementById('b_title').value;
  b.author = document.getElementById('b_author').value;
  b.year = parseInt(document.getElementById('b_year').value) || b.year;
  b.category = document.getElementById('b_cat').value;
  b.coverUrl = document.getElementById('b_cover').value;
  let copies = parseInt(document.getElementById('b_copies').value) || b.totalCopies;
  b.totalCopies = copies;
  b.availableCopies = Math.min(b.availableCopies, copies);
  closeModal(); renderBooksTable(); renderKPIs();
}

function deleteBook(id){
  if(!confirm('Delete book?')) return;
  let idx = books.findIndex(x=>x.id===id);
  if(idx>-1) books.splice(idx,1);
  renderBooksTable(); renderKPIs();
}

// Loans functions
function renderLoansTable(){
  let q = document.getElementById('loanSearch').value.toLowerCase();
  let tbody = document.getElementById('adminLoansTable').getElementsByTagName('tbody')[0];
  tbody.innerHTML = '';
  for(let i=0;i<loans.length;i++){
    let l = loans[i];
    let m = getMemberById(l.memberId);
    let b = getBookById(l.bookId);
    if(q && !(String(l.id).includes(q) || (m && m.name.toLowerCase().includes(q)) || (b && b.title.toLowerCase().includes(q)))) continue;
    let tr = document.createElement('tr');
    tr.innerHTML = `<td>${l.id}</td><td>${m?m.name:'-'}</td><td>${b?b.title:'-'}</td><td>${formatDate(l.borrowDate)}</td><td>${formatDate(l.dueDate)}</td><td>${l.status}</td><td>$${l.fine}</td><td><button onclick="forceReturn(${l.id})" class='btn-primary'>Force Return</button> <button onclick="adjustFine(${l.id})" class='btn-secondary'>Adjust Fine</button></td>`;
    tbody.appendChild(tr);
  }
}

function forceReturn(id){
  if(!confirm('Force return this loan?')) return;
  let l = getLoanById(id);
  if(!l) return;
  l.returnDate = getTodayDate();
  l.status = 'returned';
  let b = getBookById(l.bookId);
  if(b) b.availableCopies = Math.min(b.totalCopies, b.availableCopies+1);
  renderLoansTable(); renderKPIs();
}

function adjustFine(id){
  let l = getLoanById(id);
  if(!l) return;
  let val = prompt('Enter new fine amount', l.fine || 0);
  if(val === null) return;
  l.fine = parseFloat(val) || 0;
  alert('Fine updated');
  renderLoansTable(); renderKPIs();
}

// Reservations functions
function renderReservationsTable(){
  let q = document.getElementById('resSearch').value.toLowerCase();
  let tbody = document.getElementById('adminResTable').getElementsByTagName('tbody')[0];
  tbody.innerHTML = '';
  for(let i=0;i<reservations.length;i++){
    let r = reservations[i];
    let m = getMemberById(r.memberId);
    let b = getBookById(r.bookId);
    if(q && !(String(r.id).includes(q) || (m && m.name.toLowerCase().includes(q)) || (b && b.title.toLowerCase().includes(q)))) continue;
    let tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.id}</td><td>${m?m.name:'-'}</td><td>${b?b.title:'-'}</td><td>${formatDate(r.reserveDate)}</td><td>${r.status}</td><td><button onclick="approveRes(${r.id})" class='btn-primary'>Approve</button> <button onclick="denyRes(${r.id})" class='btn-secondary'>Deny</button></td>`;
    tbody.appendChild(tr);
  }
}

function approveRes(id){
  let r = reservations.find(x=>x.id===id);
  if(!r) return; r.status='confirmed'; renderReservationsTable(); renderKPIs();
}
function denyRes(id){
  let idx = reservations.findIndex(x=>x.id===id); if(idx>-1) reservations.splice(idx,1); renderReservationsTable(); renderKPIs();
}

// Reports
function renderTopBorrowed(){
  let container = document.getElementById('adminTopBorrowed');
  container.innerHTML = '';
  let top = [...books].sort((a,b)=>b.borrowCount-a.borrowCount).slice(0,10);
  for(let i=0;i<top.length;i++){
    let b = top[i];
    let div = document.createElement('div');
    div.style.display='flex';div.style.justifyContent='space-between';div.style.padding='6px 0';
    div.innerHTML = `<div>${b.title}</div><div>${b.borrowCount}</div>`;
    container.appendChild(div);
  }
}

// Export functions
function exportMembersCSV(){
  let rows = [['ID','Name','Email','Phone','Affiliation','JoinDate']];
  for(let i=0;i<members.length;i++){ let m=members[i]; rows.push([m.id,m.name,m.email,m.phone,m.affiliation,m.joinDate]); }
  downloadCSV(rows,'members.csv');
}
function exportBooksCSV(){ let rows=[['ID','Title','Author','Year','Category','TotalCopies','Available','BorrowCount']]; for(let i=0;i<books.length;i++){let b=books[i];rows.push([b.id,b.title,b.author,b.year,b.category,b.totalCopies,b.availableCopies,b.borrowCount]);} downloadCSV(rows,'books.csv'); }
function exportLoansCSV(){ let rows=[['ID','Member','Book','BorrowDate','DueDate','ReturnDate','Status','Fine']]; for(let i=0;i<loans.length;i++){let l=loans[i];let m=getMemberById(l.memberId); let b=getBookById(l.bookId); rows.push([l.id,m?m.name:'',b?b.title:'',l.borrowDate,l.dueDate,l.returnDate||'',l.status,l.fine]);} downloadCSV(rows,'loans.csv'); }
function exportReservationsCSV(){ let rows=[['ID','Member','Book','ReserveDate','Status']]; for(let i=0;i<reservations.length;i++){let r=reservations[i];let m=getMemberById(r.memberId);let b=getBookById(r.bookId);rows.push([r.id,m?m.name:'',b?b.title:'',r.reserveDate,r.status]);} downloadCSV(rows,'reservations.csv'); }
function exportAllData(){ exportMembersCSV(); exportBooksCSV(); exportLoansCSV(); exportReservationsCSV(); }

function downloadCSV(rows,filename){ let csv = rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n'); let blob = new Blob([csv],{type:'text/csv'}); let url = URL.createObjectURL(blob); let a = document.createElement('a'); a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove(); }

// Modal helpers
function showModal(html){ document.getElementById('modalBody').innerHTML = html; document.getElementById('modal').classList.add('show'); }
function closeModal(){ document.getElementById('modal').classList.remove('show'); document.getElementById('modalBody').innerHTML = ''; }
function closeModal(event){ if(event && event.target && event.target.classList.contains('modal')) closeModal(); }

window.addEventListener('DOMContentLoaded', initAdmin);
