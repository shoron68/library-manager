import React, { useState, useEffect } from "react";

export default function BookForm({ onSuccess, editingBook, onCancelEdit }) {

  const [form, setForm] = useState({
    title: "",
    author: "",
    description: "",
    publication_year: "",
    status: "available",
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingBook) {
      setForm({
        title: editingBook.title || "",
        author: editingBook.author || "",
        description: editingBook.description || "",
        publication_year: editingBook.publication_year || "",
        status: editingBook.status || "available",
      });
    } else {
      setForm({
        title: "",
        author: "",
        description: "",
        publication_year: "",
        status: "available",
      });
    }
  }, [editingBook]);

  const handle = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});


    const newErrors = {};
    if (!form.title.trim()) {
      newErrors.title = "Title is required";
    }
    if (!form.author.trim()) {
      newErrors.author = "Author is required";
    }
    if (!form.publication_year.trim()) {
      newErrors.publication_year = "Publication Year is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      alert("Please fill up all required fields!");
      return;
    }

    setLoading(true);

    const base = (window.lmSettings && window.lmSettings.restUrl) ? window.lmSettings.restUrl : '/wp-json/library/v1';
    const nonce = (window.lmSettings && window.lmSettings.nonce) ? window.lmSettings.nonce : '';

    try {
      const method = editingBook ? "PUT" : "POST";
      const url = editingBook ? base + "/books/" + editingBook.id : base + "/books";

      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "X-WP-Nonce": nonce,
        },
        body: JSON.stringify(form),
      });

      // Handle non-OK responses
      if (!res.ok) {
        try {
          const error = await res.json();
          throw new Error(error.error || `HTTP ${res.status}`);
        } catch (e) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
      }

      // Try to parse response body if it exists
      let responseData = null;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        try {
          responseData = await res.json();
        } catch (e) {
          console.warn('No JSON body in response');
        }
      }

      const successMsg = editingBook ? "Book updated successfully!" : "Book added successfully!";
      alert(successMsg);
      
      // Clear form fields after successful submission
      if (!editingBook) {
        setForm({
          title: "",
          author: "",
          description: "",
          publication_year: "",
          status: "available",
        });
      }
      
      onSuccess();
    } catch (err) {
      console.error('Submit error:', err);
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ 
      marginBottom: 20, 
      padding: '15px', 
      border: '1px solid #ddd', 
      borderRadius: '5px',
      backgroundColor: '#f9f9f9'
    }}>
      <h2>{editingBook ? "Update Book" : "Add Book"}</h2>

      <div style={{ marginBottom: '10px' }}>
        <input 
          name="title" 
          placeholder="Title" 
          value={form.title} 
          onChange={handle} 
          required 
          style={{ 
            width: '100%', 
            padding: '8px', 
            marginBottom: '5px', 
            boxSizing: 'border-box',
            borderColor: errors.title ? '#dc3545' : '#ccc',
            border: errors.title ? '2px solid #dc3545' : '1px solid #ccc'
          }}
        />
        {errors.title && <span style={{ color: '#dc3545', fontSize: '12px' }}>❌ {errors.title}</span>}
      </div>

      <div style={{ marginBottom: '10px' }}>
        <input 
          name="author" 
          placeholder="Author" 
          value={form.author} 
          onChange={handle}
          style={{ 
            width: '100%', 
            padding: '8px', 
            marginBottom: '5px', 
            boxSizing: 'border-box',
            borderColor: errors.author ? '#dc3545' : '#ccc',
            border: errors.author ? '2px solid #dc3545' : '1px solid #ccc'
          }}
        />
        {errors.author && <span style={{ color: '#dc3545', fontSize: '12px' }}>❌ {errors.author}</span>}
      </div>

      <div style={{ marginBottom: '10px' }}>
        <input 
          name="publication_year" 
          placeholder="Year (e.g., 2024)" 
          value={form.publication_year} 
          onChange={handle}
          type="number"
          style={{ 
            width: '100%', 
            padding: '8px', 
            marginBottom: '5px', 
            boxSizing: 'border-box',
            borderColor: errors.publication_year ? '#dc3545' : '#ccc',
            border: errors.publication_year ? '2px solid #dc3545' : '1px solid #ccc'
          }}
        />
        {errors.publication_year && <span style={{ color: '#dc3545', fontSize: '12px' }}>❌ {errors.publication_year}</span>}
      </div>

      <div style={{ marginBottom: '10px' }}>
        <textarea 
          name="description" 
          placeholder="Description" 
          value={form.description} 
          onChange={handle}
          rows="4"
          style={{ width: '100%', padding: '8px', marginBottom: '5px', boxSizing: 'border-box' }}
        />
      </div>

      <div style={{ marginBottom: '10px' }}>
        <select 
          name="status" 
          value={form.status} 
          onChange={handle}
          style={{ width: '100%', padding: '8px', marginBottom: '5px', boxSizing: 'border-box' }}
        >
          <option value="available">✅ Available</option>
          <option value="borrowed">📤 Borrowed</option>
          <option value="unavailable">❌ Unavailable</option>
        </select>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button 
          type="submit" 
          disabled={loading}
          style={{
            backgroundColor: editingBook ? '#28a745' : '#2271b1',
            color: '#fff',
            padding: '10px 20px',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? 'Processing...' : (editingBook ? '💾 Update Book' : '➕ Add Book')}
        </button>
        
        {editingBook && (
          <button 
            type="button" 
            onClick={onCancelEdit}
            style={{
              backgroundColor: '#6c757d',
              color: '#fff',
              padding: '10px 20px',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
