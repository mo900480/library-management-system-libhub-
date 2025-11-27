// Beginner-level code — simple functions and data arrays

let currentPage = 1;
let itemsPerPage = 12;
let filteredBooks = [...books];
let selectedBookId = null;

function initCatalog() {
  // Check for search query in URL
  let params = new URLSearchParams(window.location.search);
  let searchQuery = params.get('search');
  
  if (searchQuery) {
    document.getElementById('searchInput').value = searchQuery;
    applyFilters();
  } else {
    displayBooks();
  }
}

function applyFilters() {
  // Get filter values
  let searchText = document.getElementById('searchInput').value.toLowerCase();
  let category = document.getElementById('categoryFilter').value;
  let availability = document.getElementById('availabilityFilter').value;
  let sortBy = document.getElementById('sortFilter').value;
  
  // Filter books
  filteredBooks = books.filter(book => {
    let matchSearch = book.title.toLowerCase().includes(searchText) || book.author.toLowerCase().includes(searchText);
    let matchCategory = !category || book.category === category;
    let matchAvailability = !availability || (availability === 'available' ? book.availableCopies > 0 : book.availableCopies === 0);
    
    return matchSearch && matchCategory && matchAvailability;
  });
  
  // Sort books
  if (sortBy === 'title') {
    filteredBooks.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy === 'author') {
    filteredBooks.sort((a, b) => a.author.localeCompare(b.author));
  } else if (sortBy === 'most-borrowed') {
    filteredBooks.sort((a, b) => b.borrowCount - a.borrowCount);
  } else if (sortBy === 'newest') {
    filteredBooks.sort((a, b) => b.year - a.year);
  }
  
  // Reset to page 1 and display
  currentPage = 1;
  displayBooks();
}

function displayBooks() {
  // Calculate pagination
  let totalPages = Math.ceil(filteredBooks.length / itemsPerPage);
  let start = (currentPage - 1) * itemsPerPage;
  let end = start + itemsPerPage;
  let pageBooks = filteredBooks.slice(start, end);
  
  // Update results info
  document.getElementById('resultCount').textContent = filteredBooks.length;
  
  // Display books
  let grid = document.getElementById('booksGrid');
  grid.innerHTML = '';
  
  for (let i = 0; i < pageBooks.length; i++) {
    let book = pageBooks[i];
    let isAvailable = book.availableCopies > 0;
    let card = document.createElement('div');
    card.className = 'book-card';
    
    card.innerHTML = `
      <img src="${book.coverUrl}" alt="${book.title}" class="book-card-image" onerror="this.src='https://via.placeholder.com/200x280?text=${book.title}'">
      <div class="book-card-content">
        <div class="book-card-title">${book.title}</div>
        <div class="book-card-author">by ${book.author}</div>
        <div class="book-card-year">${book.year}</div>
        <div class="availability-badge ${isAvailable ? 'availability-available' : 'availability-unavailable'}">
          ${isAvailable ? 'Available' : 'Unavailable'}
        </div>
        <div class="book-card-excerpt">${book.description.substring(0, 60)}...</div>
        <div class="book-card-actions">
          <button class="btn-small btn-small-primary" onclick="openBookModal(${book.id})">Details</button>
          <button class="btn-small btn-small-secondary" onclick="openBookModal(${book.id})">Borrow</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  }
  
  // Display pagination
  displayPagination(totalPages);
}

function displayPagination(totalPages) {
  // Create pagination buttons
  let pagination = document.getElementById('pagination');
  pagination.innerHTML = '';
  
  if (totalPages <= 1) return;
  
  // Previous button
  if (currentPage > 1) {
    let prevBtn = document.createElement('button');
    prevBtn.textContent = '← Previous';
    prevBtn.onclick = () => {
      currentPage--;
      displayBooks();
      window.scrollTo(0, 0);
    };
    pagination.appendChild(prevBtn);
  }
  
  // Page numbers
  for (let i = 1; i <= totalPages; i++) {
    if (i === currentPage || (i >= currentPage - 1 && i <= currentPage + 1)) {
      let btn = document.createElement('button');
      btn.textContent = i;
      if (i === currentPage) {
        btn.classList.add('active');
      }
      btn.onclick = () => {
        currentPage = i;
        displayBooks();
        window.scrollTo(0, 0);
      };
      pagination.appendChild(btn);
    }
  }
  
  // Next button
  if (currentPage < totalPages) {
    let nextBtn = document.createElement('button');
    nextBtn.textContent = 'Next →';
    nextBtn.onclick = () => {
      currentPage++;
      displayBooks();
      window.scrollTo(0, 0);
    };
    pagination.appendChild(nextBtn);
  }
}

function openBookModal(bookId) {
  // Open book detail modal
  selectedBookId = bookId;
  let book = getBookById(bookId);
  
  document.getElementById('modalBookTitle').textContent = book.title;
  document.getElementById('modalBookAuthor').textContent = 'by ' + book.author;
  document.getElementById('modalBookYear').textContent = 'Published: ' + book.year;
  document.getElementById('modalBookDescription').textContent = book.description;
  document.getElementById('modalBorrowCount').textContent = book.borrowCount;
  document.getElementById('modalTotal').textContent = book.totalCopies;
  
  let availText = book.availableCopies > 0 ? `${book.availableCopies} of ${book.totalCopies}` : 'Currently Unavailable';
  document.getElementById('modalAvailability').textContent = availText;
  
  // Set image
  let img = document.getElementById('modalBookImage');
  img.src = book.coverUrl;
  img.onerror = function() {
    this.src = `https://via.placeholder.com/250x350?text=${book.title}`;
  };
  
  // Display similar books
  displaySimilarBooks(bookId);
  
  // Show modal
  document.getElementById('bookModal').classList.add('show');
}

function closeBookModal() {
  // Close book detail modal
  document.getElementById('bookModal').classList.remove('show');
}

function displaySimilarBooks(currentBookId) {
  // Show similar books in modal
  let currentBook = getBookById(currentBookId);
  let similar = books.filter(b => b.category === currentBook.category && b.id !== currentBookId).slice(0, 6);
  
  let container = document.getElementById('similarBooks');
  container.innerHTML = '';
  
  for (let i = 0; i < similar.length; i++) {
    let book = similar[i];
    let item = document.createElement('div');
    item.className = 'similar-book';
    item.onclick = () => openBookModal(book.id);
    item.innerHTML = `
      <img src="${book.coverUrl}" alt="${book.title}" onerror="this.src='https://via.placeholder.com/120x160?text=${book.title}'">
      <div class="similar-book-title">${book.title}</div>
    `;
    container.appendChild(item);
  }
}

function borrowBook() {
  // Check if user is logged in
  if (!currentMember) {
    alert('Please login first to borrow a book');
    window.location.href = '../member/member.html';
    return;
  }
  
  let book = getBookById(selectedBookId);
  
  if (book.availableCopies === 0) {
    alert('This book is not available. You can try to reserve it instead.');
    return;
  }
  
  // Create new loan
  let borrowDate = getTodayDate();
  let dueDate = new Date(borrowDate);
  dueDate.setDate(dueDate.getDate() + 14);
  let dueDateStr = dueDate.toISOString().split('T')[0];
  
  let newLoan = {
    id: getLatestLoanId(),
    memberId: currentMember.id,
    bookId: book.id,
    borrowDate: borrowDate,
    dueDate: dueDateStr,
    returnDate: null,
    status: 'active',
    fine: 0
  };
  
  loans.push(newLoan);
  book.availableCopies--;
  
  alert(`Book borrowed successfully! Due date: ${dueDateStr}`);
  closeBookModal();
}

function reserveBook() {
  // Check if user is logged in
  if (!currentMember) {
    alert('Please login first to reserve a book');
    window.location.href = '../member/member.html';
    return;
  }
  
  let book = getBookById(selectedBookId);
  
  // Check if already reserved by this member
  let existing = reservations.find(r => r.memberId === currentMember.id && r.bookId === book.id && r.status === 'pending');
  if (existing) {
    alert('You already have a pending reservation for this book');
    return;
  }
  
  // Create new reservation
  let newRes = {
    id: getLatestReservationId(),
    memberId: currentMember.id,
    bookId: book.id,
    reserveDate: getTodayDate(),
    status: 'pending',
    createdAt: getTodayDate()
  };
  
  reservations.push(newRes);
  alert('Book reserved successfully!');
  closeBookModal();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initCatalog);

// Close modal when clicking outside
window.onclick = function(event) {
  let modal = document.getElementById('bookModal');
  if (event.target === modal) {
    closeBookModal();
  }
};
