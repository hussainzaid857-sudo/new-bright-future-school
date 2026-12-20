import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';
import './style.css';

const sections = [
  ['overview', '🏠', 'Dashboard'],
  ['students', '🎓', 'Students'],
  ['teachers', '👩‍🏫', 'Teachers'],
  ['results', '📊', 'Results'],
  ['admissions', '📝', 'Admissions'],
  ['job_applications', '💼', 'Job Applications'],
  ['notices', '📢', 'Notices'],
];

export default function App() {
  const [page, setPage] = useState('home');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState(null);
  const [roleChecking, setRoleChecking] = useState(false);
  const [active, setActive] = useState('overview');
  const [counts, setCounts] = useState({});
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) checkAdmin(data.session.user);
    });
  }, []);

  async function checkAdmin(currentUser) {
    setRoleChecking(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', currentUser.id)
      .maybeSingle();

    setRoleChecking(false);

    if (error || data?.role !== 'admin') {
      await supabase.auth.signOut();
      setMessage('Admin access nahi mila. Apna administrator account check karein.');
      setPage('login');
      return;
    }

    setUser(currentUser);
    setPage('admin');
    loadDashboard();
  }

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setMessage('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    await checkAdmin(data.user);
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setPage('home');
    setActive('overview');
  }

  async function loadDashboard() {
    const tables = [
      'students',
      'teachers',
      'results',
      'admissions',
      'job_applications',
      'notices'
    ];

    const values = {};
    for (const table of tables) {
      const { count } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });
      values[table] = count || 0;
    }
    setCounts(values);
  }

  async function loadRecords(section) {
    if (section === 'overview') {
      setRecords([]);
      return;
    }

    setLoading(true);
    setMessage('');

    const { data, error } = await supabase
      .from(section)
      .select('*')
      .limit(50);

    setLoading(false);

    if (error) {
      setMessage(error.message);
      setRecords([]);
      return;
    }

    setRecords(data || []);
  }

  function openSection(section) {
    setActive(section);
    setMessage('');
    loadRecords(section);
  }

  const titles = {
    overview: 'School Overview',
    students: 'Student Management',
    teachers: 'Teacher Management',
    results: 'Examination Results',
    admissions: 'Admission Applications',
    job_applications: 'Teacher Job Applications',
    notices: 'School Notices'
  };

  return (
    <>
      <header>
        <div className="school-brand">
          <div style={{fontSize:42}}>🏫</div>
          <div>
            <h1>NEW BRIGHT FUTURE</h1>
            <p>ELEMENTARY PUBLIC SCHOOL</p>
            <small>MALHAN • LEARNING FOR A BRIGHTER FUTURE</small>
          </div>
        </div>

        {page !== 'admin' && (
          <nav>
            {['home','about','academics','admissions','teachers','results','contact'].map(item => (
              <button key={item} onClick={() => setPage(item)}>
                {item.toUpperCase()}
              </button>
            ))}
            <button onClick={() => setPage('login')}>ADMIN LOGIN</button>
          </nav>
        )}
      </header>

      {page === 'home' && (
        <>
          <div className="hero">
            <div className="hero-content">
              <span className="hero-tag">WELCOME TO OUR SCHOOL</span>
              <h2>Building Bright Minds for a Better Tomorrow</h2>
              <p>Quality education, strong values and a brighter future for every child.</p>
              <button onClick={() => setPage('admissions')}>ADMISSION INFORMATION →</button>
              <button className="secondary" onClick={() => setPage('about')}>DISCOVER OUR SCHOOL</button>
            </div>
          </div>

          <main>
            <div className="welcome">
              <span>WELCOME</span>
              <h2>Education That Builds the Future</h2>
              <p>New Bright Future Elementary Public School, Malhan, is dedicated to providing a positive learning environment where students can grow, learn and succeed.</p>
            </div>

            <div className="feature-grid">
              <div className="feature"><div>📚</div><h3>Quality Education</h3><p>Learning with knowledge, discipline and confidence.</p></div>
              <div className="feature"><div>👩‍🏫</div><h3>Dedicated Teachers</h3><p>Supporting every student's educational journey.</p></div>
              <div className="feature"><div>🌟</div><h3>Bright Future</h3><p>Helping children discover their potential.</p></div>
            </div>

            <section className="admission-banner">
              <h2>Give Your Child a Bright Future</h2>
              <p>Start your child's educational journey with us.</p>
              <button onClick={() => setPage('admissions')}>ADMISSION INFORMATION</button>
            </section>
          </main>
        </>
      )}

      {page === 'about' && (
        <main><section>
          <h2>About Our School</h2>
          <p>New Bright Future Elementary Public School, Malhan.</p>
          <h3>Our Mission</h3>
          <p>To encourage learning, good character and confidence.</p>
          <h3>Our Vision</h3>
          <p>To help every child become a responsible and successful individual.</p>
        </section></main>
      )}

      {page === 'academics' && (
        <main><section>
          <h2>Academic Programs</h2>
          <p>Our academic program supports children's learning and development.</p>
          <div className="feature-grid">
            <div className="feature"><h3>Primary Education</h3><p>Foundational learning and skills.</p></div>
            <div className="feature"><h3>Elementary Education</h3><p>Knowledge, creativity and development.</p></div>
          </div>
        </section></main>
      )}

      {page === 'admissions' && (
        <main><section>
          <h2>Admissions</h2>
          <p>Welcome to New Bright Future Elementary Public School, Malhan.</p>
          <p>For admission information, please contact the school administration.</p>
          <h3>Admission Enquiry</h3>
          <p>Visit the school to obtain admission details and application forms.</p>
        </section></main>
      )}

      {page === 'teachers' && (
        <main><section>
          <h2>Our Teachers</h2>
          <p>Our teaching team supports students in their learning journey.</p>
        </section></main>
      )}

      {page === 'results' && (
        <main><section>
          <h2>Student Results</h2>
          <p>School examination results and announcements will be published here.</p>
        </section></main>
      )}

      {page === 'contact' && (
        <main><section>
          <h2>Contact Our School</h2>
          <p><b>School:</b> New Bright Future Elementary Public School</p>
          <p><b>Location:</b> Malhan</p>
          <p>Please visit the school for admission and other enquiries.</p>
        </section></main>
      )}

      {page === 'login' && (
        <div className="login-page">
          <form className="login-card" onSubmit={login}>
            <div style={{fontSize:45}}>🏫</div>
            <h1>Administrator Login</h1>
            <p>School Management Portal</p>
            {message && <p style={{color:'#c62828'}}>{message}</p>}
            <input type="email" placeholder="Admin Email" value={email}
              onChange={e => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" value={password}
              onChange={e => setPassword(e.target.value)} required />
            <button disabled={busy || roleChecking}>
              {busy || roleChecking ? 'PLEASE WAIT...' : 'SECURE LOGIN'}
            </button>
            <button type="button" className="secondary" onClick={() => setPage('home')}>
              BACK TO WEBSITE
            </button>
          </form>
        </div>
      )}

      {page === 'admin' && user && (
        <div className="admin-layout">
          <aside className="sidebar">
            <h2>🏫 SCHOOL ADMIN</h2>
            <p style={{color:'#dbeaff',fontSize:12,marginBottom:20}}>Management Portal</p>
            {sections.map(([id, icon, label]) => (
              <button key={id}
                onClick={() => openSection(id)}
                style={{background:active === id ? '#1769d2' : 'transparent'}}>
                {icon} &nbsp; {label}
              </button>
            ))}
            <button onClick={logout}>🚪 Logout</button>
          </aside>

          <div className="admin-main">
            <h1>{titles[active]}</h1>
            <p>Welcome, {user.email}</p>

            {message && <p style={{color:'#c62828'}}>{message}</p>}

            {active === 'overview' ? (
              <>
                <div className="stats">
                  {[
                    ['Students', counts.students, '🎓'],
                    ['Teachers', counts.teachers, '👩‍🏫'],
                    ['Results', counts.results, '📊'],
                    ['Admissions', counts.admissions, '📝']
                  ].map(([label, value, icon]) => (
                    <div className="stat-card" key={label}>
                      <h3>{icon} {label}</h3>
                      <strong>{value ?? '...'}</strong>
                    </div>
                  ))}
                </div>

                <div className="feature-grid">
                  <div className="feature"><h3>💼 Job Applications</h3><strong>{counts.job_applications ?? 0}</strong></div>
                  <div className="feature"><h3>📢 Notices</h3><strong>{counts.notices ?? 0}</strong></div>
                  <div className="feature"><h3>🔐 Account</h3><p>Administrator access active</p></div>
                </div>
              </>
            ) : (
              <section>
                <h2>{titles[active]}</h2>
                {loading ? <p>Loading records...</p> :
                  records.length === 0 ? <p>No records found in this section.</p> :
                  <div style={{overflowX:'auto'}}>
                    <table style={{width:'100%',borderCollapse:'collapse',background:'white'}}>
                      <thead>
                        <tr>
                          {Object.keys(records[0]).map(key => (
                            <th key={key} style={{padding:12,textAlign:'left',borderBottom:'1px solid #ddd',color:'#102b50'}}>{key}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {records.map((record,index) => (
                          <tr key={record.id || index}>
                            {Object.keys(records[0]).map(key => (
                              <td key={key} style={{padding:12,borderBottom:'1px solid #eee'}}>
                                {String(record[key] ?? '')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                }
              </section>
            )}
          </div>
        </div>
      )}

      <footer>
        <h2>NEW BRIGHT FUTURE</h2>
        <p>Elementary Public School • Malhan</p>
        <p>Education • Character • Success</p>
        <p>© {new Date().getFullYear()} New Bright Future Elementary Public School</p>
      </footer>
    </>
  );
}
