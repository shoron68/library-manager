import React, { useEffect, useState } from 'react';
import BookList from './components/BookList';
import BookForm from './components/BookForm';

function App() {
  const [books, setBooks] = useState([]);
  const [editingBook, setEditingBook] = useState(null);
  const base = (window.lmSettings && window.lmSettings.restUrl) ? window.lmSettings.restUrl : '/wp-json/library/v1';
  const nonce = (window.lmSettings && window.lmSettings.nonce) ? window.lmSettings.nonce : '';

  const fetchBooks = async () => {
    try {
      const res = await fetch(`${base}/books`);
      if (!res.ok) throw new Error('Failed to fetch books');
      const body = await res.json();
      setBooks(body.data || []);
    } catch (err) {
      console.error('Fetch error:', err);
      alert('Error loading books');
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleAdd = () => {
    setEditingBook(null);
    fetchBooks();
  };

  const handleEdit = (book) => {
    setEditingBook(book);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this book?')) return;
    try {
      const res = await fetch(`${base}/books/${id}`, {
        method: 'DELETE',
        headers: {
          'X-WP-Nonce': nonce
        }
      });
      
      if (res.ok || res.status === 204) {
        alert('Book deleted successfully');
        fetchBooks();
      } else {
        try {
          const error = await res.json();
          alert(`Delete failed: ${error.error || 'Unknown error'}`);
        } catch (e) {
          alert(`Delete failed: HTTP ${res.status}`);
        }
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Error deleting book');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Library Manager</h1>
      <BookForm onSuccess={handleAdd} editingBook={editingBook} onCancelEdit={() => setEditingBook(null)} />
      <BookList books={books} onDelete={handleDelete} onEdit={handleEdit} />
    </div>
  );
}

export default App;
