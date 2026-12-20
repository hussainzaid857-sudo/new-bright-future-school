import React, { useState } from 'react';
import { supabase } from './supabase';
import './style.css';

export default function App() {
  const [page, setPage] = useState('home');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email, password
    });
    setBusy(false);
    if (error) alert(error.message);
    else setPage('admin');
  }

  async function logout() {
    await supabase.auth.signOut();
    setPage('home');
  }

  return (
    <>
      <header>
        <div className="school-brand">
          <div style={{fontSize:42}}>🏫</div>
          <div>
            <h1>NEW BRIGHT FUTURE</h1>
            <p>ELEMENTARY PUBLIC SCHOOL</p>
            <small>MALHAN • EDUCATION FOR A BRIGHTER FUTURE</small>
          </div>
        </div>

        <nav>
          {['home','about','academics','admissions','teachers','results','contact'].map(item => (
            <button key={item} onClick={() => setPage(item)}>
              {item.toUpperCase()}
            </button>
          ))}
          <button onClick={() => setPage('login')}>ADMIN LOGIN</button>
        </nav>
      </header>

      {page === 'home' && (
        <>
          <div className="hero">
            <div className="hero-content">
              <span className="hero-tag">WELCOME TO OUR SCHOOL</span>
              <h2>Building Bright Minds for a Better Tomorrow</h2>
              <p>
                Quality education, strong values and a brighter future
                for every child.
              </p>
              <button onClick={() => setPage('admissions')}>
                APPLY FOR ADMISSION →
              </button>
              <button className="secondary" onClick={() => setPage('about')}>
                DISCOVER OUR SCHOOL
              </button>
            </div>
          </div>

          <main>
            <div className="welcome">
              <span>WELCOME</span>
              <h2>Education That Builds the Future</h2>
              <p>
                New Bright Future Elementary Public School, Malhan,
                is dedicated to providing a positive learning environment
                where students can grow, learn and succeed.
              </p>
            </div>

            <div className="feature-grid">
              <div className="feature">
                <div>📚</div>
                <h3>Quality Education</h3>
                <p>Learning with knowledge, discipline and confidence.</p>
              </div>
              <div className="feature">
                <div>👩‍🏫</div>
                <h3>Dedicated Teachers</h3>
                <p>Supporting every student's educational journey.</p>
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
              <button onClick={() => setPage('admissions')}>
                ADMISSION INFORMATION
              </button>
            </section>
          </main>
        </>
      )}

      {page === 'about' && (
        <main>
          <section>
            <span>ABOUT US</span>
            <h2>New Bright Future Elementary Public School</h2>
            <p>
              Located in Malhan, our school aims to provide quality
              elementary education in a supportive and welcoming
              environment.
            </p>
            <h3>Our Mission</h3>
            <p>To encourage learning, good character and confidence.</p>
            <h3>Our Vision</h3>
            <p>To help every child become a responsible and successful individual.</p>
          </section>
        </main>
      )}

      {page === 'academics' && (
        <main>
          <section>
            <h2>Academic Programs</h2>
            <p>Our academic program is designed to support children's learning and development.</p>
            <div className="feature-grid">
              <div className="feature"><h3>Primary Education</h3><p>Foundational learning and skills.</p></div>
              <div className="feature"><h3>Elementary Education</h3><p>Knowledge, creativity and development.</p></div>
            </div>
          </section>
        </main>
      )}

      {page === 'admissions' && (
        <main>
          <section>
            <h2>Admissions</h2>
            <p>Welcome to New Bright Future Elementary Public School, Malhan.</p>
            <p>For admission information, please contact the school administration.</p>
            <h3>Admission enquiry</h3>
            <p>Visit the school to obtain admission details and application forms.</p>
          </section>
        </main>
      )}

      {page === 'teachers' && (
        <main>
          <section>
            <h2>Our Teachers</h2>
            <p>Our dedicated teaching team supports students in their learning journey.</p>
            <p>Teacher profiles will be published here by the school administration.</p>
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
            <p>Please visit the school for admission and other enquiries.</p>
          </section>
        </main>
      )}

      {page === 'login' && (
        <div className="login-page">
          <form className="login-card" onSubmit={login}>
            <div style={{fontSize:45}}>🏫</div>
            <h1>Administrator Login</h1>
            <p>School Management Portal</p>
            <input type="email" placeholder="Admin Email"
              value={email} onChange={e => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password"
              value={password} onChange={e => setPassword(e.target.value)} required />
            <button disabled={busy}>{busy ? 'Please wait...' : 'SECURE LOGIN'}</button>
            <button type="button" className="secondary"
              onClick={() => setPage('home')}>BACK TO WEBSITE</button>
          </form>
        </div>
      )}

      {page === 'admin' && (
        <main>
          <section>
            <h2>School Administration</h2>
            <p>You are signed in. Continue to your school management portal.</p>
            <button onClick={() => window.location.reload()}>OPEN ADMIN PORTAL</button>
            <button onClick={logout}>LOGOUT</button>
          </section>
        </main>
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
