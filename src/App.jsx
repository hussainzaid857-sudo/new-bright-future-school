
import React, { useState } from 'react';
import { supabase } from './supabase';

export default function App() {
  const [menu, setMenu] = useState('home');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);

  return (
    <div>
      <header>
        <h1>New Bright Future Elementary Public School</h1>
        <p>Malhan | Education for a Brighter Future</p>
        <nav>
          {['home','admission','teachers','results','admin'].map(item =>
            <button key={item} onClick={() => setMenu(item)}>
              {item.toUpperCase()}
            </button>
          )}
        </nav>
      </header>

      <main>
        {menu === 'home' && (
          <section>
            <h2>Welcome to Our School</h2>
            <p>Quality Education, Bright Future.</p>
            <button onClick={() => setMenu('admission')}>Apply for Admission</button>
          </section>
        )}

        {menu === 'admission' && (
          <section>
            <h2>Student Admission</h2>
            <p>Admission portal coming soon.</p>
          </section>
        )}

        {menu === 'teachers' && <h2>Our Teachers</h2>}
        {menu === 'results' && <h2>Student Results</h2>}

        {menu === 'admin' && (
          <section>
            <h2>Admin Login</h2>
            {!loggedIn ? (
              <form onSubmit={async e => {
                e.preventDefault();
                const { error } = await supabase.auth.signInWithPassword({
                  email, password
                });
                if (!error) setLoggedIn(true);
                else alert(error.message);
              }}>
                <input placeholder="Email" type="email" value={email}
                  onChange={e => setEmail(e.target.value)} required />
                <input placeholder="Password" type="password" value={password}
                  onChange={e => setPassword(e.target.value)} required />
                <button>Login</button>
              </form>
            ) : <h2>Welcome Admin!</h2>}
          </section>
        )}
      </main>
    </div>
  );
}
