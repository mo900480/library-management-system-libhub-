// Beginner-level code — simple functions and data arrays

function initReservationsPage(){
  populateResMembers();
  populateResBooks();
  document.getElementById('resDate').value = getTodayDate();
  renderPendingReservations();
  generateReports();
}

function populateResMembers(){
  let sel = document.getElementById('resMember');
  sel.innerHTML = '';
  for(let i=0;i<members.length;i++){
    let m = members[i];
    let opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.name;
    sel.appendChild(opt);
  }
}

function populateResBooks(){
  let sel = document.getElementById('resBook');
  sel.innerHTML = '';
  for(let i=0;i<books.length;i++){
    let b = books[i];
    let opt = document.createElement('option');
    opt.value = b.id;
    opt.textContent = b.title + (b.availableCopies>0 ? ' (Available)':' (Unavailable)');
    sel.appendChild(opt);
  }
}

function handleReserve(e){
  e.preventDefault();
  let memberId = parseInt(document.getElementById('resMember').value);
  let bookId = parseInt(document.getElementById('resBook').value);
  let date = document.getElementById('resDate').value;

  // If available, warn
  let b = getBookById(bookId);
  if(b.availableCopies>0 && !confirm('Book is available now. Do you still want to place a reservation?')) return;

  let newRes = { id: getLatestReservationId(), memberId: memberId, bookId: bookId, reserveDate: date, status: 'pending', createdAt: getTodayDate() };
  reservations.push(newRes);
  alert('Reservation created');
  renderPendingReservations();
}

function renderPendingReservations(){
  let list = document.getElementById('pendingList');
  list.innerHTML = '';
  let pending = reservations.filter(r => r.status === 'pending');

  if(pending.length===0){ list.innerHTML = '<p>No pending reservations</p>'; return; }

  for(let i=0;i<pending.length;i++){
    let r = pending[i];
    let m = getMemberById(r.memberId);
    let b = getBookById(r.bookId);
    let div = document.createElement('div');
    div.className = 'res-item';
    div.innerHTML = `<strong>${b.title}</strong> — ${m.name} <br><small>On ${formatDate(r.reserveDate)}</small>
      <div style="margin-top:8px">
        <button onclick="confirmReservation(${r.id})" class="btn-primary">Confirm</button>
        <button onclick="cancelReservation(${r.id})" class="btn-secondary">Cancel</button>
      </div>
    `;
    list.appendChild(div);
  }
}

function confirmReservation(id){
  let r = reservations.find(x=>x.id===id);
  if(!r) return;
  r.status = 'confirmed';
  alert('Reservation confirmed');
  renderPendingReservations();
}

function cancelReservation(id){
  let idx = reservations.findIndex(x=>x.id===id);
  if(idx===-1) return;
  reservations.splice(idx,1);
  alert('Reservation canceled');
  renderPendingReservations();
}

function generateReports(){
  // simple date filter
  let from = document.getElementById('reportFrom').value;
  let to = document.getElementById('reportTo').value;

  // Top 10 borrowed
  let booksSorted = [...books].sort((a,b)=>b.borrowCount-a.borrowCount).slice(0,10);
  let container = document.getElementById('topBorrowed');
  container.innerHTML = '';

  // max count for bar scale
  let maxCount = booksSorted.length ? booksSorted[0].borrowCount : 1;
  for(let i=0;i<booksSorted.length;i++){
    let b = booksSorted[i];
    let row = document.createElement('div');
    row.className = 'top-row';
    let barWidth = Math.round((b.borrowCount / maxCount) * 200);
    row.innerHTML = `<div style="flex:1"><strong>${b.title}</strong><div style="font-size:12px;color:#666">${b.author}</div></div><div style="width:220px;text-align:right">${b.borrowCount}</div>`;
    let bar = document.createElement('div');
    bar.style.width = barWidth + 'px';
    bar.className = 'bar';
    container.appendChild(row);
    container.appendChild(bar);
  }

  // Member activity
  let membersEl = document.getElementById('memberActivity');
  membersEl.innerHTML = '';
  for(let i=0;i<members.length;i++){
    let m = members[i];
    let borrows = loans.filter(l => l.memberId === m.id).length;
    let resCount = reservations.filter(r => r.memberId === m.id).length;
    let div = document.createElement('div');
    div.innerHTML = `<strong>${m.name}</strong> — Borrows: ${borrows} | Reservations: ${resCount}`;
    membersEl.appendChild(div);
  }
}

function exportReportsCSV(){
  // export top borrowed as CSV
  let rows = [['Title','Author','BorrowCount']];
  let top = [...books].sort((a,b)=>b.borrowCount-a.borrowCount).slice(0,10);
  for(let i=0;i<top.length;i++){
    rows.push([top[i].title, top[i].author, top[i].borrowCount]);
  }
  let csv = rows.map(r => r.map(c=>`"${c}"`).join(',')).join('\n');
  let blob = new Blob([csv], { type: 'text/csv' });
  let url = URL.createObjectURL(blob);
  let a = document.createElement('a');
  a.href = url; a.download = 'top_borrowed.csv';
  document.body.appendChild(a); a.click(); a.remove();
}

window.addEventListener('DOMContentLoaded', initReservationsPage);
