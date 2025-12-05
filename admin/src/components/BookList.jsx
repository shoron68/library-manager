import React from "react";

export default function BookList({ books, onDelete, onEdit }) {
  
  const getStatusColor = (status) => {
    switch(status) {
      case 'available': return '#28a745';
      case 'borrowed': return '#ffc107';
      case 'unavailable': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusEmoji = (status) => {
    switch(status) {
      case 'available': return '✅';
      case 'borrowed': return '📤';
      case 'unavailable': return '❌';
      default: return '❓';
    }
  };

  return (
    <div>
      <h2>📖 All Books ({books.length})</h2>
      
      {books.length === 0 ? (
        <div style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
          No books yet. Add your first book above!
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '15px' }}>
          {books.map((b) => (
            <div 
              key={b.id} 
              style={{ 
                border: '1px solid #ddd', 
                padding: '15px', 
                borderRadius: '5px',
                backgroundColor: '#fff',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 8px 0', color: '#2271b1' }}>
                    {b.title}
                  </h3>
                  
                  <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>
                    <strong>Author:</strong> {b.author || 'Unknown'}
                  </p>
                  
                  <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>
                    <strong>Year:</strong> {b.publication_year || 'N/A'}
                  </p>

                  {b.description && (
                    <p style={{ margin: '8px 0', fontSize: '13px', color: '#555', fontStyle: 'italic' }}>
                      {b.description}
                    </p>
                  )}

                  <p style={{ margin: '8px 0', fontSize: '14px' }}>
                    <strong>Status:</strong> 
                    <span style={{
                      marginLeft: '8px',
                      padding: '4px 8px',
                      backgroundColor: getStatusColor(b.status),
                      color: '#fff',
                      borderRadius: '3px',
                      fontSize: '12px'
                    }}>
                      {getStatusEmoji(b.status)} {b.status.toUpperCase()}
                    </span>
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexDirection: 'column', marginLeft: '15px' }}>
                  <button 
                    onClick={() => onEdit(b)}
                    style={{
                      backgroundColor: '#28a745',
                      color: '#fff',
                      padding: '8px 12px',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    Edit
                  </button>
                  
                  <button 
                    onClick={() => onDelete(b.id)}
                    style={{
                      backgroundColor: '#dc3545',
                      color: '#fff',
                      padding: '8px 12px',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
