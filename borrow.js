// Beginner-level code — simple functions and data arrays

function initBorrowPage(){
  populateMembers();
  populateBooks();
  setupDates();
  renderLoansTable();
  updateSummary();
}

function populateMembers(){
  // Fill select with members
  let sel = document.getElementById('memberSelect');
  sel.innerHTML = '';
  for(let i=0;i<members.length;i++){
    let m = members[i];
    let opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.name + ' ('+ m.affiliation +')';
    sel.appendChild(opt);
  }
}

function populateBooks(){
  // Fill select with books
  let sel = document.getElementById('bookSelect');
  sel.innerHTML = '';
  for(let i=0;i<books.length;i++){
    let b = books[i];
    let opt = document.createElement('option');
    opt.value = b.id;
    opt.textContent = b.title + ' — ' + b.author + (b.availableCopies>0 ? ' (Available)':' (Unavailable)');
    sel.appendChild(opt);
  }
}

function setupDates(){
  // Defaults: borrow today, due in 14 days
  let bd = document.getElementById('borrowDate');
  let dd = document.getElementById('dueDate');
  let today = getTodayDate();
  bd.value = today;
  let d = new Date(today);
  d.setDate(d.getDate()+14);
  dd.value = d.toISOString().split('T')[0];

  bd.addEventListener('change', function(){
    let d2 = new Date(bd.value);
    d2.setDate(d2.getDate()+14);
    dd.value = d2.toISOString().split('T')[0];
  });
}

function handleBorrow(e){
  e.preventDefault();
  let memberId = parseInt(document.getElementById('memberSelect').value);
  let bookId = parseInt(document.getElementById('bookSelect').value);
  let borrowDate = document.getElementById('borrowDate').value;
  let dueDate = document.getElementById('dueDate').value;

  // Validate availability
  let book = getBookById(bookId);
  if(book.availableCopies <= 0){
    if(!confirm('Book is not available. Create loan anyway?')) return;
  }

  // Create loan
  let newLoan = {
    id: getLatestLoanId(),
    memberId: memberId,
    bookId: bookId,
    borrowDate: borrowDate,
    dueDate: dueDate,
    returnDate: null,
    status: 'active',
    fine: 0
  };
  loans.push(newLoan);
  
  // Decrement available copies
  book.availableCopies = Math.max(0, book.availableCopies-1);
  
  alert('Loan created: ID '+newLoan.id);
  populateBooks();
  renderLoansTable();
  updateSummary();
}

function renderLoansTable(){
  let tbody = document.getElementById('loansTable').getElementsByTagName('tbody')[0];
  tbody.innerHTML = '';

  for(let i=0;i<loans.length;i++){
    let l = loans[i];
    if(l.status === 'returned') continue; // only active/overdue in table
    let tr = document.createElement('tr');
    let member = getMemberById(l.memberId);
    let book = getBookById(l.bookId);

    // compute fine if overdue
    let fine = calculateFine(l.dueDate);
    l.fine = fine;
    if(fine>0 && l.status !== 'overdue') l.status = 'overdue';

    tr.innerHTML = `
      <td>${l.id}</td>
      <td>${member ? member.name : '—'}</td>
      <td>${book ? book.title : '—'}</td>
      <td>${formatDate(l.borrowDate)}</td>
      <td>${formatDate(l.dueDate)}</td>
      <td><span class="status-badge ${l.status==='active' ? 'status-active' : 'status-overdue'}">${l.status}</span></td>
      <td>$${l.fine}</td>
      <td><button onclick="returnLoan(${l.id})" class="btn-primary">Return</button></td>
    `;
    tbody.appendChild(tr);
  }
}

function returnLoan(loanId){
  // Process return
  let l = getLoanById(loanId);
  if(!l) return;

  let book = getBookById(l.bookId);
  l.returnDate = getTodayDate();
  l.fine = calculateFine(l.dueDate);
  l.status = 'returned';

  // Increase available copies
  book.availableCopies = Math.min(book.totalCopies, book.availableCopies+1);

  if(l.fine>0){
    if(confirm('Late return. Fine $'+l.fine+' — mark as paid now?')){
      l.fine = 0; // mark paid
      alert('Fine paid. Return complete.');
    } else {
      alert('Return recorded. Fine pending.');
    }
  } else {
    alert('Return recorded.');
  }

  renderLoansTable();
  updateSummary();
}

function updateSummary(){
  let active = loans.filter(l => l.status === 'active').length;
  let overdue = loans.filter(l => l.status === 'overdue').length;
  let fines = loans.reduce((s,l)=>s + (l.status==='returned' ? 0 : l.fine), 0);

  document.getElementById('summaryActive').textContent = active;
  document.getElementById('summaryOverdue').textContent = overdue;
  document.getElementById('summaryFines').textContent = '$'+fines;
}

// Init
window.addEventListener('DOMContentLoaded', initBorrowPage);
