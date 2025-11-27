// Beginner-level code — simple functions and data arrays

function initMemberPage() {
  // Check if already logged in
  if (currentMember) {
    showProfileSection();
  }
}

function switchTab(tab) {
  // Hide both forms first
  document.getElementById('loginForm').classList.remove('active');
  document.getElementById('registerForm').classList.remove('active');
  document.getElementById('loginTabBtn').classList.remove('active');
  document.getElementById('registerTabBtn').classList.remove('active');
  
  // Show selected tab
  if (tab === 'login') {
    document.getElementById('loginForm').classList.add('active');
    document.getElementById('loginTabBtn').classList.add('active');
  } else {
    document.getElementById('registerForm').classList.add('active');
    document.getElementById('registerTabBtn').classList.add('active');
  }
}

function handleLogin(event) {
  // Prevent form submission
  event.preventDefault();
  
  let email = document.getElementById('loginEmail').value;
  let password = document.getElementById('loginPassword').value;
  
  // Find member with matching email
  let found = members.find(m => m.email === email && m.password === password);
  
  if (found) {
    currentMember = found;
    showProfileSection();
    alert('Login successful!');
  } else {
    alert('Invalid email or password');
  }
}

function handleRegister(event) {
  // Prevent form submission
  event.preventDefault();
  
  let name = document.getElementById('regName').value;
  let email = document.getElementById('regEmail').value;
  let password = document.getElementById('regPassword').value;
  let phone = document.getElementById('regPhone').value;
  let affiliation = document.getElementById('regAffiliation').value;
  
  // Check if email already exists
  let exists = members.find(m => m.email === email);
  if (exists) {
    alert('Email already registered');
    return;
  }
  
  // Create new member
  let newId = Math.max(...members.map(m => m.id), 0) + 1;
  let newMember = {
    id: newId,
    name: name,
    email: email,
    password: password,
    phone: phone,
    affiliation: affiliation,
    joinDate: getTodayDate(),
    totalBorrows: 0
  };
  
  members.push(newMember);
  currentMember = newMember;
  alert('Account created successfully!');
  showProfileSection();
}

function showProfileSection() {
  // Hide auth section and show profile section
  document.getElementById('authSection').style.display = 'none';
  document.getElementById('profileSection').style.display = 'block';
  
  displayMemberInfo();
  displayBorrowedBooks();
  displayReservations();
  displayBorrowHistory();
}

function displayMemberInfo() {
  // Show current member's information
  if (!currentMember) return;
  
  document.getElementById('profileName').textContent = currentMember.name;
  document.getElementById('profileEmail').textContent = currentMember.email;
  document.getElementById('profilePhone').textContent = currentMember.phone;
  document.getElementById('profileAffiliation').textContent = currentMember.affiliation;
  document.getElementById('profileJoinDate').textContent = formatDate(currentMember.joinDate);
}

function displayBorrowedBooks() {
  // Show books currently borrowed by this member
  let memberLoans = loans.filter(l => l.memberId === currentMember.id && l.status === 'active');
  let list = document.getElementById('borrowedBooksList');
  let emptyMsg = document.getElementById('noBorrowedMsg');
  
  if (memberLoans.length === 0) {
    list.innerHTML = '';
    emptyMsg.classList.add('show');
    return;
  }
  
  emptyMsg.classList.remove('show');
  list.innerHTML = '';
  
  for (let i = 0; i < memberLoans.length; i++) {
    let loan = memberLoans[i];
    let book = getBookById(loan.bookId);
    let item = document.createElement('div');
    item.className = 'book-item';
    item.innerHTML = `
      <div class="book-item-title">${book.title}</div>
      <div class="book-item-info">Due: ${formatDate(loan.dueDate)} | Status: <span class="status-badge status-active">${loan.status}</span></div>
    `;
    list.appendChild(item);
  }
}

function displayReservations() {
  // Show member's active reservations
  let memberReservations = reservations.filter(r => r.memberId === currentMember.id && r.status === 'pending');
  let list = document.getElementById('reservationsList');
  let emptyMsg = document.getElementById('noReservationsMsg');
  
  if (memberReservations.length === 0) {
    list.innerHTML = '';
    emptyMsg.classList.add('show');
    return;
  }
  
  emptyMsg.classList.remove('show');
  list.innerHTML = '';
  
  for (let i = 0; i < memberReservations.length; i++) {
    let res = memberReservations[i];
    let book = getBookById(res.bookId);
    let item = document.createElement('div');
    item.className = 'reservation-item';
    item.innerHTML = `
      <div class="book-item-title">${book.title}</div>
      <div class="book-item-info">Reserved on: ${formatDate(res.reserveDate)}</div>
    `;
    list.appendChild(item);
  }
}

function displayBorrowHistory() {
  // Show all past and current borrows
  let memberLoans = loans.filter(l => l.memberId === currentMember.id);
  let tbody = document.getElementById('historyTable').getElementsByTagName('tbody')[0];
  let emptyMsg = document.getElementById('noHistoryMsg');
  
  if (memberLoans.length === 0) {
    tbody.innerHTML = '';
    emptyMsg.classList.add('show');
    return;
  }
  
  emptyMsg.classList.remove('show');
  tbody.innerHTML = '';
  
  for (let i = 0; i < memberLoans.length; i++) {
    let loan = memberLoans[i];
    let book = getBookById(loan.bookId);
    let row = document.createElement('tr');
    
    let returnText = loan.returnDate ? formatDate(loan.returnDate) : '-';
    let statusClass = loan.status === 'active' ? 'status-active' : (loan.status === 'overdue' ? 'status-overdue' : 'status-returned');
    let statusText = loan.status.charAt(0).toUpperCase() + loan.status.slice(1);
    
    row.innerHTML = `
      <td>${book.title}</td>
      <td>${formatDate(loan.borrowDate)}</td>
      <td>${returnText}</td>
      <td><span class="status-badge ${statusClass}">${statusText}</span></td>
    `;
    tbody.appendChild(row);
  }
}

function logout() {
  // Clear current member and return to auth section
  currentMember = null;
  document.getElementById('authSection').style.display = 'block';
  document.getElementById('profileSection').style.display = 'none';
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginPassword').value = '';
  switchTab('login');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initMemberPage);
