document.addEventListener('DOMContentLoaded', () => {
  const booksList = document.getElementById('books-list');
  const addBookForm = document.getElementById('add-book-form');
  const updateUserForm = document.getElementById('update-user-form');
  const proposeTradeForm = document.getElementById('propose-trade-form');

  // Fetch and display all books
  fetch('/api/books')
    .then(response => response.json())
    .then(books => {
      books.forEach(book => {
        const li = document.createElement('li');
        li.textContent = `${book.title} by ${book.user}`;
        booksList.appendChild(li);
      });
    });

  // Add a new book
  addBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('book-title').value;
    const description = document.getElementById('book-description').value;
    fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'Your Name', title, description })
    })
    .then(response => response.json())
    .then(data => {
      if (data.message) {
        alert(data.message);
      }
    });
  });

  // Update user settings
  updateUserForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = document.getElementById('user-full-name').value;
    const city = document.getElementById('user-city').value;
    const state = document.getElementById('user-state').value;
    fetch(`/api/users/${fullName}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city, state })
    })
    .then(response => response.json())
    .then(data => {
      if (data.fullName) {
        alert('Settings updated successfully');
      }
    });
  });

  // Propose a trade
  proposeTradeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const proposer = document.getElementById('trade-proposer').value;
    const proposedBook = document.getElementById('trade-proposed-book').value;
    const receiver = document.getElementById('trade-receiver').value;
    fetch('/api/trades', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proposer, proposedBook, receiver })
    })
    .then(response => response.json())
    .then(data => {
      if (data.message) {
        alert(data.message);
      }
    });
  });
});