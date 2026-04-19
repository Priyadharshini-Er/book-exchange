import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = '';

const styles = {
  root: { minHeight: '100vh', background: '#f5f0e8', fontFamily: "'DM Sans', sans-serif", color: '#1a1a1a' },
  header: { background: '#1a1a2e', color: '#f5f0e8', padding: '24px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  logo: { fontFamily: "'Playfair Display', serif", fontSize: '28px', fontWeight: 700 },
  tagline: { fontSize: '13px', opacity: 0.6, letterSpacing: '2px', textTransform: 'uppercase' },
  userBar: { background: '#16213e', padding: '12px 40px', display: 'flex', alignItems: 'center', gap: '12px' },
  userInput: { padding: '8px 14px', borderRadius: '8px', border: 'none', fontSize: '14px', fontFamily: "'DM Sans', sans-serif", width: '220px', background: '#f5f0e8' },
  container: { maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' },
  grid: { display: 'grid', gridTemplateColumns: '340px 1fr', gap: '32px', alignItems: 'start' },
  card: { background: '#fff', borderRadius: '16px', padding: '28px', boxShadow: '0 2px 20px rgba(0,0,0,0.06)' },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: '22px', marginBottom: '24px', color: '#1a1a2e' },
  formGroup: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '12px', fontWeight: 500, letterSpacing: '1px', textTransform: 'uppercase', color: '#666', marginBottom: '6px' },
  input: { width: '100%', padding: '10px 14px', border: '1.5px solid #e0ddd5', borderRadius: '8px', fontSize: '14px', fontFamily: "'DM Sans', sans-serif", background: '#faf9f6', boxSizing: 'border-box', outline: 'none' },
  select: { width: '100%', padding: '10px 14px', border: '1.5px solid #e0ddd5', borderRadius: '8px', fontSize: '14px', fontFamily: "'DM Sans', sans-serif", background: '#faf9f6', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '12px', background: '#1a1a2e', color: '#f5f0e8', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif', marginTop: '8px" },
  bookCard: { background: '#faf9f6', border: '1.5px solid #e8e4da', borderRadius: '12px', padding: '20px', marginBottom: '14px' },
  bookTitle: { fontFamily: "'Playfair Display', serif", fontSize: '17px', fontWeight: 700, marginBottom: '4px', color: '#1a1a2e' },
  bookMeta: { fontSize: '13px', color: '#888', marginBottom: '2px' },
  actions: { display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '20px' },
  alert: (type) => ({ padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', background: type === 'error' ? '#ffebee' : '#e8f5e9', color: type === 'error' ? '#c62828' : '#2e7d32' }),
};

const statusColors = {
  available: { bg: '#e8f5e9', color: '#2e7d32' },
  requested: { bg: '#fff3e0', color: '#e65100' },
  exchanged: { bg: '#f3e5f5', color: '#6a1b9a' },
};

const ActionBtn = ({ label, color, onClick }) => (
  <button onClick={onClick} style={{ padding: '7px 14px', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontWeight: 500, background: color === 'red' ? '#ffebee' : color === 'green' ? '#e8f5e9' : color === 'orange' ? '#fff3e0' : '#e3f2fd', color: color === 'red' ? '#c62828' : color === 'green' ? '#2e7d32' : color === 'orange' ? '#e65100' : '#1565c0' }}>
    {label}
  </button>
);

export default function App() {
  const [books, setBooks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [currentUser, setCurrentUser] = useState('');
  const [userName, setUserName] = useState('');
  const [form, setForm] = useState({ title: '', author: '', genre: '', condition: 'Good' });
  const [msg, setMsg] = useState({ text: '', type: '' });

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const fetchBooks = async () => {
    try {
      const res = await axios.get(`${API}/api/books`);
      setBooks(res.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchBooks(); }, []);

  const handleLogin = () => {
    if (!userName.trim()) return showMsg('Please enter your name!', 'error');
    setCurrentUser(userName.trim());
  };

  const handleAddBook = async () => {
    if (!currentUser) return showMsg('Please set your name first!', 'error');
    if (!form.title || !form.author) return showMsg('Title and author are required!', 'error');
    try {
      await axios.post(`${API}/api/books`, { ...form, posted_by: currentUser });
      setForm({ title: '', author: '', genre: '', condition: 'Good' });
      showMsg('Book listed successfully!');
      fetchBooks();
    } catch (e) { showMsg(e.response?.data?.error || 'Error adding book', 'error'); }
  };

  const handleRequest = async (id) => {
    if (!currentUser) return showMsg('Please set your name first!', 'error');
    try {
      await axios.post(`${API}/api/books/${id}/request`, { requested_by: currentUser });
      showMsg('Book requested successfully!');
      fetchBooks();
    } catch (e) { showMsg(e.response?.data?.error || 'Error requesting book', 'error'); }
  };

  const handleApprove = async (id) => {
    try {
      await axios.post(`${API}/api/books/${id}/approve`, { approved_by: currentUser });
      showMsg('Exchange approved!');
      fetchBooks();
    } catch (e) { showMsg(e.response?.data?.error || 'Error approving', 'error'); }
  };

  const handleReject = async (id) => {
    try {
      await axios.post(`${API}/api/books/${id}/reject`, { rejected_by: currentUser });
      showMsg('Request rejected!');
      fetchBooks();
    } catch (e) { showMsg(e.response?.data?.error || 'Error rejecting', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this book?')) return;
    try {
      await axios.delete(`${API}/api/books/${id}`, { data: { deleted_by: currentUser } });
      showMsg('Book removed!');
      fetchBooks();
    } catch (e) { showMsg(e.response?.data?.error || 'Error deleting', 'error'); }
  };

  const filtered = filter === 'all' ? books : books.filter(b => b.status === filter);
  const isOwner = (book) => currentUser && book.posted_by.toLowerCase() === currentUser.toLowerCase();
  const isRequester = (book) => currentUser && book.requested_by?.toLowerCase() === currentUser.toLowerCase();

  return (
    <div style={styles.root}>
      <header style={styles.header}>
        <div>
          <div style={styles.logo}>📚 BookSwap</div>
          <div style={styles.tagline}>Student Book Exchange Portal</div>
        </div>
        <div style={{ fontSize: '13px', opacity: 0.5 }}>{books.length} books listed</div>
      </header>

      {/* User Bar */}
      <div style={styles.userBar}>
        <span style={{ color: '#f5f0e8', fontSize: '13px', opacity: 0.7 }}>👤 Who are you?</span>
        {!currentUser ? (
          <>
            <input style={styles.userInput} placeholder="Enter your name..." value={userName} onChange={e => setUserName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} />
            <button onClick={handleLogin} style={{ padding: '8px 16px', background: '#e8c547', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Enter</button>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: '#e8c547', fontWeight: 600 }}>Hello, {currentUser}! 👋</span>
            <button onClick={() => { setCurrentUser(''); setUserName(''); }} style={{ padding: '4px 10px', background: 'transparent', border: '1px solid #f5f0e840', borderRadius: '6px', color: '#f5f0e8', cursor: 'pointer', fontSize: '12px' }}>Change</button>
          </div>
        )}
      </div>

      <div style={styles.container}>
        <div style={styles.grid}>

          {/* Add Book Form */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>List a Book</div>
            {msg.text && <div style={styles.alert(msg.type)}>{msg.text}</div>}
            {['title', 'author', 'genre'].map(field => (
              <div style={styles.formGroup} key={field}>
                <label style={styles.label}>{field}{field !== 'genre' ? ' *' : ''}</label>
                <input style={styles.input} placeholder={field === 'genre' ? 'Fiction, Science...' : `Book ${field}`} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
              </div>
            ))}
            <div style={styles.formGroup}>
              <label style={styles.label}>Condition *</label>
              <select style={styles.select} value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })}>
                <option>Like New</option><option>Good</option><option>Fair</option><option>Worn</option>
              </select>
            </div>
            <button style={{ width: '100%', padding: '12px', background: '#1a1a2e', color: '#f5f0e8', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer', marginTop: '8px' }} onClick={handleAddBook}>
              + List My Book
            </button>
          </div>

          {/* Books List */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={styles.cardTitle}>All Books</div>
              <span style={{ background: '#1a1a2e', color: '#f5f0e8', borderRadius: '20px', padding: '4px 14px', fontSize: '13px' }}>{filtered.length} books</span>
            </div>

            <div style={styles.tabs}>
              {['all', 'available', 'requested', 'exchanged'].map(t => (
                <button key={t} onClick={() => setFilter(t)} style={{ padding: '8px 18px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500, background: filter === t ? '#1a1a2e' : '#e8e4da', color: filter === t ? '#f5f0e8' : '#666' }}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#aaa' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>📖</div>
                <div>No books found</div>
              </div>
            ) : filtered.map(book => {
              const sc = statusColors[book.status];
              return (
                <div key={book.id} style={styles.bookCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={styles.bookTitle}>{book.title}</div>
                      <div style={styles.bookMeta}>by {book.author}</div>
                      {book.genre && <div style={styles.bookMeta}>📂 {book.genre}</div>}
                      <div style={styles.bookMeta}>🏷️ {book.condition}</div>
                      <div style={styles.bookMeta}>👤 Posted by <strong>{book.posted_by}</strong>{isOwner(book) ? ' (You)' : ''}</div>
                      {book.requested_by && <div style={styles.bookMeta}>🙋 Requested by <strong>{book.requested_by}</strong>{isRequester(book) ? ' (You)' : ''}</div>}
                    </div>
                    <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', background: sc.bg, color: sc.color }}>
                      {book.status}
                    </span>
                  </div>

                  <div style={styles.actions}>
                    {/* Anyone (non-owner) can request available books */}
                    {book.status === 'available' && !isOwner(book) && currentUser && (
                      <ActionBtn label="📩 Request" color="blue" onClick={() => handleRequest(book.id)} />
                    )}
                    {/* Owner can approve or reject requests */}
                    {book.status === 'requested' && isOwner(book) && (
                      <>
                        <ActionBtn label="✅ Approve" color="green" onClick={() => handleApprove(book.id)} />
                        <ActionBtn label="❌ Reject" color="red" onClick={() => handleReject(book.id)} />
                      </>
                    )}
                    {/* Owner can delete their book */}
                    {isOwner(book) && book.status !== 'exchanged' && (
                      <ActionBtn label="🗑 Remove" color="red" onClick={() => handleDelete(book.id)} />
                    )}
                    {/* No actions for exchanged books */}
                    {book.status === 'exchanged' && (
                      <span style={{ fontSize: '12px', color: '#888' }}>✅ Exchange complete</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}