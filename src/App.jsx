
import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';
import './style.css';

export default function App() {
  const [session, setSession] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => setSession(newSession)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function loadData() {
    setLoading(true);
    const [s, t, a] = await Promise.all([
      supabase.from('students').select('*').order('created_at', { ascending: false }),
      supabase.from('teachers').select('*').order('created_at', { ascending: false }),
      supabase.from('admissions').select('*').order('created_at', { ascending: false })
    ]);
    if (!s.error) setStudents(s.data);
    if (!t.error) setTeachers(t.data);
    if (!a.error) setAdmissions(a.data);
    setLoading(false);
  }

  useEffect(() => {
    if (session) loadData();
  }, [session]);

  async function login(e) {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({
      email, password
    });
    if (error) alert(error.message);
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  if (!session) return (
    <div className="login-page">
      <form className="login-card" onSubmit={login}>
        <h1>School Admin Login</h1>
        <p>New Bright Future Elementary Public School</p>
        <input type="email" placeholder="Admin Email" value={email}
          onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password}
          onChange={e => setPassword(e.target.value)} required />
        <button type="submit">Login</button>
      </form>
    </div>
  );

  const stats = [
    ['Students', students.length, '🎓'],
    ['Teachers', teachers.length, '👩‍🏫'],
    ['Admissions', admissions.length, '📝']
  ];

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <h2>🏫 School Admin</h2>
        {['dashboard', 'students', 'teachers', 'admissions'].map(item => (
          <button key={item} onClick={() => setPage(item)}>
            {item.toUpperCase()}
          </button>
        ))}
        <button onClick={logout}>LOGOUT</button>
      </aside>

      <main className="admin-main">
        <h1>Admin Dashboard</h1>
        <p>New Bright Future Elementary Public School, Malhan</p>

        {page === 'dashboard' && (
          <div className="stats">
            {stats.map(([name, count, icon]) => (
              <div className="stat-card" key={name}>
                <h2>{icon} {count}</h2>
                <p>{name}</p>
              </div>
            ))}
          </div>
        )}

        {page === 'students' && (
          <section>
            <h2>Students Records</h2>
            {students.map(s => (
              <p key={s.id}>{s.name} — {s.class_name}</p>
            ))}
          </section>
        )}

        {page === 'teachers' && (
          <section>
            <h2>Teachers Records</h2>
            {teachers.map(t => (
              <p key={t.id}>{t.name} — {t.subject}</p>
            ))}
          </section>
        )}

        {page === 'admissions' && (
          <section>
            <h2>Admission Applications</h2>
            {admissions.map(a => (
              <p key={a.id}>{a.student_name} — {a.class_name} — {a.status}</p>
            ))}
          </section>
        )}

        {loading && <p>Loading records...</p>}
        <button onClick={loadData}>Refresh Records</button>
      </main>
    </div>
  );
}
