// Beginner-level code — simple functions and data arrays

function initHomepage() {
  displayFeaturedBooks();
  displayLatestBooks();
  updateStats();
}

function displayFeaturedBooks() {
  // Select top 6 books for featured section
  let featured = books.slice(0, 6);
  let grid = document.getElementById('featuredBooksGrid');
  grid.innerHTML = '';
  
  for (let i = 0; i < featured.length; i++) {
    let book = featured[i];
    let card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `
      <img src="${book.coverUrl}" alt="${book.title}" class="book-card-image" onerror="this.src='https://via.placeholder.com/180x250?text=${book.title}'">
      <div class="book-card-content">
        <div class="book-card-title">${book.title}</div>
        <div class="book-card-author">${book.author}</div>
        <div class="book-card-excerpt">${book.description.substring(0, 50)}...</div>
        <div class="book-card-actions">
          <button class="btn-small btn-small-primary" onclick="goToCatalog()">View</button>
          <button class="btn-small btn-small-secondary" onclick="goToCatalog()">Reserve</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  }
}

function displayLatestBooks() {
  // Show last 5 books added
  let latest = books.slice(-5).reverse();
  let list = document.getElementById('latestList');
  list.innerHTML = '';
  
  for (let i = 0; i < latest.length; i++) {
    let book = latest[i];
    let item = document.createElement('div');
    item.className = 'latest-item';
    item.innerHTML = `
      <img src="${book.coverUrl}" alt="${book.title}" class="latest-image" onerror="this.src='https://via.placeholder.com/80x120?text=${book.title}'">
      <div class="latest-info">
        <div class="latest-title">${book.title}</div>
        <div class="latest-author">by ${book.author}</div>
        <div class="latest-desc">${book.description}</div>
      </div>
    `;
    list.appendChild(item);
  }
}

function updateStats() {
  // Update stats section with current data
  document.getElementById('totalBooksCount').textContent = books.length;
  document.getElementById('totalMembersCount').textContent = members.length;
  
  // Count borrowed books today
  let today = getTodayDate();
  let borrowedToday = loans.filter(l => l.borrowDate === today && l.status === 'active').length;
  document.getElementById('borrowedTodayCount').textContent = borrowedToday;
  
  // Count active reservations
  let activeReservations = reservations.filter(r => r.status === 'pending').length;
  document.getElementById('activeReservationsCount').textContent = activeReservations;
}

function searchBooks() {
  // Get search input and redirect to catalog with search query
  let query = document.getElementById('heroSearch').value.trim();
  if (query) {
    window.location.href = `../catalog/catalog.html?search=${encodeURIComponent(query)}`;
  }
}

function goToCatalog() {
  // Navigate to catalog page
  window.location.href = '../catalog/catalog.html';
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initHomepage);
