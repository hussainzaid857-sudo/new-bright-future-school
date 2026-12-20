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
  ['attendance', '📅', 'Attendance'],
  ['school_settings', '⚙️', 'School Settings']
];

const fields = {
  students: [
    { name: 'name', label: 'Student Name', required: true },
    { name: 'father_name', label: 'Father Name' },
    { name: 'class_name', label: 'Class' },
    { name: 'roll_number', label: 'Roll Number' },
    { name: 'phone', label: 'Phone Number' },
    { name: 'address', label: 'Address' }
  ],
  teachers: [
    { name: 'name', label: 'Teacher Name', required: true },
    { name: 'subject', label: 'Subject' },
    { name: 'qualification', label: 'Qualification' },
    { name: 'phone', label: 'Phone' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'active', label: 'Active Teacher', type: 'checkbox' }
  ],
  results: [
    { name: 'student_name', label: 'Student Name' },
    { name: 'student_id', label: 'Student ID (optional)' },
    { name: 'class_name', label: 'Class' },
    { name: 'exam_name', label: 'Exam Name' },
    { name: 'total_marks', label: 'Total Marks', type: 'number' },
    { name: 'obtained_marks', label: 'Obtained Marks', type: 'number' },
    { name: 'published', label: 'Publish Result', type: 'checkbox' }
  ],
  admissions: [
    { name: 'student_name', label: 'Student Name', required: true },
    { name: 'father_name', label: 'Father Name' },
    { name: 'class_name', label: 'Class' },
    { name: 'phone', label: 'Phone' },
    { name: 'address', label: 'Address' },
    { name: 'status', label: 'Application Status' }
  ],
  job_applications: [
    { name: 'applicant_name', label: 'Applicant Name', required: true },
    { name: 'qualification', label: 'Qualification' },
    { name: 'subject', label: 'Subject' },
    { name: 'phone', label: 'Phone' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'status', label: 'Application Status' }
  ],
  notices: [
    { name: 'title', label: 'Notice Title', required: true },
    { name: 'description', label: 'Notice Details', type: 'textarea' },
    { name: 'published', label: 'Publish Notice', type: 'checkbox' }
  ],
  attendance: [
    { name: 'student_id', label: 'Student ID (UUID)' },
    { name: 'attendance_date', label: 'Attendance Date', type: 'date' },
    { name: 'status', label: 'Status (Present / Absent / Leave)' }
  ],
  school_settings: [
    { name: 'setting_key', label: 'Setting Name', required: true },
    { name: 'setting_value', label: 'Setting Value', type: 'textarea' }
  ]
};

const titles = {
  overview: 'School Overview',
  students: 'Student Management',
  teachers: 'Teacher Management',
  results: 'Examination Results',
  admissions: 'Admission Applications',
  job_applications: 'Teacher Job Applications',
  notices: 'School Notices',
  attendance: 'Student Attendance',
  school_settings: 'School Settings'
};

const primaryKey = section =>
  section === 'school_settings' ? 'setting_key' : 'id';

export default function App() {
  const [page, setPage] = useState('home');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState(null);
  const [active, setActive] = useState('overview');
  const [counts, setCounts] = useState({});
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setMessage(error.message);
        return;
      }
      if (data.session) checkAdmin(data.session.user);
    });
  }, []);

  async function checkAdmin(currentUser) {
    setMessage('');

    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', currentUser.id)
      .maybeSingle();

    if (error) {
      setMessage('Database Error: ' + error.message);
      setPage('login');
      return;
    }

    if (!data || data.role !== 'admin') {
      setMessage('Admin access nahi mila.');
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
    setMessage('');
  }

  async function loadDashboard() {
    const tables = sections
      .map(item => item[0])
      .filter(item => item !== 'overview' && item !== 'school_settings');

    const values = {};

    for (const table of tables) {
      const { count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });

      values[table] = error ? 'Error' : count;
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
    setRecords([]);

    let query = supabase.from(section).select('*');

    if (section !== 'school_settings') {
      query = query.order('created_at', { ascending: false });
    }

    const { data, error } = await query.limit(100);

    setLoading(false);

    if (error) {
      setMessage('Database Error: ' + error.message);
      return;
    }

    setRecords(data || []);
  }

  function openSection(section) {
    setActive(section);
    setShowForm(false);
    setEditingId(null);
    setFormData({});
    loadRecords(section);
  }

  function startAdd() {
    const initial = {};

    fields[active].forEach(field => {
      initial[field.name] = field.type === 'checkbox' ? false : '';
    });

    if (active === 'admissions') initial.status = 'Pending';
    if (active === 'job_applications') initial.status = 'Pending';

    setFormData(initial);
    setEditingId(null);
    setShowForm(true);
    setMessage('');
  }

  function startEdit(record) {
    const values = {};

    fields[active].forEach(field => {
      values[field.name] = record[field.name] ?? (
        field.type === 'checkbox' ? false : ''
      );
    });

    setFormData(values);
    setEditingId(record[primaryKey(active)]);
    setShowForm(true);
    setMessage('');
  }

  function updateField(name, value) {
    setFormData(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function saveRecord(e) {
    e.preventDefault();
    setBusy(true);
    setMessage('');

    const payload = {};

    fields[active].forEach(field => {
      let value = formData[field.name];

      if (field.type === 'number') {
        value = value === '' ? null : Number(value);
      } else if (field.type !== 'checkbox') {
        value = value === '' ? null : value;
      }

      payload[field.name] = value;
    });

    let result;

    if (editingId) {
      result = await supabase
        .from(active)
        .update(payload)
        .eq(primaryKey(active), editingId);
    } else {
      result = await supabase
        .from(active)
        .insert([payload]);
    }

    setBusy(false);

    if (result.error) {
      setMessage('Save Error: ' + result.error.message);
      return;
    }

    setMessage(editingId ? 'Information updated successfully!' : 'Information added successfully!');
    setShowForm(false);
    setEditingId(null);
    setFormData({});
    await loadRecords(active);
    await loadDashboard();
  }

  async function deleteRecord(record) {
    const key = primaryKey(active);
    const value = record[key];

    if (!window.confirm('Kya aap waqai is record ko delete karna chahte hain?')) {
      return;
    }

    setMessage('');

    const { error } = await supabase
      .from(active)
      .delete()
      .eq(key, value);

    if (error) {
      setMessage('Delete Error: ' + error.message);
      return;
    }

    setMessage('Record successfully deleted!');
    await loadRecords(active);
    await loadDashboard();
  }

  function renderField(field) {
    const value = formData[field.name] ?? '';

    if (field.type === 'checkbox') {
      return (
        <label key={field.name} style={{display:'flex',gap:10,alignItems:'center',margin:'14px 0'}}>
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={e => updateField(field.name, e.target.checked)}
          />
          {field.label}
        </label>
      );
    }

    if (field.type === 'textarea') {
      return (
        <label key={field.name} style={{display:'block',marginBottom:14}}>
          <span>{field.label}</span>
          <textarea
            value={value}
            required={field.required}
            onChange={e => updateField(field.name, e.target.value)}
            rows={3}
            style={{display:'block',width:'100%',padding:12,marginTop:6}}
          />
        </label>
      );
    }

    return (
      <label key={field.name} style={{display:'block',marginBottom:14}}>
        <span>{field.label}</span>
        <input
          type={field.type || 'text'}
          value={value}
          required={field.required}
          onChange={e => updateField(field.name, e.target.value)}
          style={{display:'block',width:'100%',padding:12,marginTop:6}}
        />
      </label>
    );
  }

  return (
    <>
      <header>
        <div className="school-brand">
          <div style={{fontSize:42}}>🏫</div>
          <div>
            <h1>NEW BRIGHT FUTURE</h1>
            <p>ELEMENTARY PUBLIC SCHOOL</p>
            <small>MALHAN • A BRIGHTER FUTURE</small>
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
              <p>New Bright Future Elementary Public School, Malhan.</p>
            </div>

            <div className="feature-grid">
              <div className="feature">
                <div>📚</div>
                <h3>Quality Education</h3>
                <p>Learning with knowledge and confidence.</p>
              </div>
              <div className="feature">
                <div>👩‍🏫</div>
                <h3>Dedicated Teachers</h3>
                <p>Supporting every student's journey.</p>
              </div>
              <div className="feature">
                <div>🌟</div>
                <h3>Bright Future</h3>
                <p>Helping children discover their potential.</p>
              </div>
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
        <main>
          <section>
            <h2>About Our School</h2>
            <p>New Bright Future Elementary Public School, Malhan.</p>
            <h3>Our Mission</h3>
            <p>To encourage learning, good character and confidence.</p>
          </section>
        </main>
      )}

      {page === 'academics' && (
        <main>
          <section>
            <h2>Academic Programs</h2>
            <p>Our academic program supports children's learning and development.</p>
          </section>
        </main>
      )}

      {page === 'admissions' && (
        <main>
          <section>
            <h2>Admissions</h2>
            <p>For admission information, please contact the school administration.</p>
          </section>
        </main>
      )}

      {page === 'teachers' && (
        <main>
          <section>
            <h2>Our Teachers</h2>
            <p>Our teaching team supports students in their learning journey.</p>
          </section>
        </main>
      )}

      {page === 'results' && (
        <main>
          <section>
            <h2>Student Results</h2>
            <p>School examination results and announcements will be published here.</p>
          </section>
        </main>
      )}

      {page === 'contact' && (
        <main>
          <section>
            <h2>Contact Our School</h2>
            <p><b>School:</b> New Bright Future Elementary Public School</p>
            <p><b>Location:</b> Malhan</p>
          </section>
        </main>
      )}

      {page === 'login' && (
        <div className="login-page">
          <form className="login-card" onSubmit={login}>
            <div style={{fontSize:45}}>🏫</div>
            <h1>Administrator Login</h1>
            <p>School Management Portal</p>

            {message && <p style={{color:'#c62828'}}>{message}</p>}

            <input
              type="email"
              placeholder="Admin Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <button disabled={busy}>
              {busy ? 'PLEASE WAIT...' : 'SECURE LOGIN'}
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
            <p style={{color:'#dbeaff'}}>Management Portal</p>

            {sections.map(([id, icon, label]) => (
              <button
                key={id}
                onClick={() => openSection(id)}
                style={{background:active === id ? '#1769d2' : 'transparent'}}
              >
                {icon} &nbsp; {label}
              </button>
            ))}

            <button onClick={logout}>🚪 Logout</button>
          </aside>

          <div className="admin-main">
            <h1>{titles[active]}</h1>
            <p>Welcome, {user.email}</p>

            {message && (
              <p style={{color: message.includes('Error') ? '#c62828' : '#16834a'}}>
                {message}
              </p>
            )}

            {active === 'overview' ? (
              <div className="stats">
                {[
                  ['Students', counts.students, '🎓'],
                  ['Teachers', counts.teachers, '👩‍🏫'],
                  ['Results', counts.results, '📊'],
                  ['Admissions', counts.admissions, '📝'],
                  ['Job Applications', counts.job_applications, '💼'],
                  ['Notices', counts.notices, '📢'],
                  ['Attendance', counts.attendance, '📅']
                ].map(([label, value, icon]) => (
                  <div className="stat-card" key={label}>
                    <h3>{icon} {label}</h3>
                    <strong>{value ?? '...'}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <section>
                <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center',justifyContent:'space-between'}}>
                  <h2>{titles[active]}</h2>
                  <button onClick={startAdd}>＋ Add New</button>
                </div>

                {showForm && (
                  <form
                    onSubmit={saveRecord}
                    style={{
                      background:'#f1f6ff',
                      padding:20,
                      borderRadius:12,
                      margin:'20px 0',
                      border:'1px solid #cbdcf5'
                    }}
                  >
                    <h3>{editingId ? 'Edit Information' : 'Add New Information'}</h3>

                    {fields[active].map(renderField)}

                    <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                      <button type="submit" disabled={busy}>
                        {busy ? 'Saving...' : 'Save Information'}
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => {
                          setShowForm(false);
                          setEditingId(null);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {loading ? (
                  <p>Loading records...</p>
                ) : records.length === 0 ? (
                  <p>No records found in this section. Add your first record.</p>
                ) : (
                  <div style={{overflowX:'auto'}}>
                    <table style={{width:'100%',borderCollapse:'collapse'}}>
                      <thead>
                        <tr>
                          {Object.keys(records[0]).map(key => (
                            <th key={key} style={{padding:12,textAlign:'left',background:'#eaf2ff'}}>
                              {key.replaceAll('_', ' ').toUpperCase()}
                            </th>
                          ))}
                          <th style={{padding:12}}>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {records.map((record,index) => (
                          <tr key={record[primaryKey(active)] || index}>
                            {Object.keys(records[0]).map(key => (
                              <td key={key} style={{padding:12,borderBottom:'1px solid #ddd'}}>
                                {typeof record[key] === 'boolean'
                                  ? (record[key] ? 'Yes' : 'No')
                                  : String(record[key] ?? '')}
                              </td>
                            ))}
                            <td style={{padding:12,whiteSpace:'nowrap'}}>
                              <button onClick={() => startEdit(record)}>✏️ Edit</button>
                              <button
                                onClick={() => deleteRecord(record)}
                                style={{background:'#c62828',marginLeft:6}}
                              >
                                🗑️ Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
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
