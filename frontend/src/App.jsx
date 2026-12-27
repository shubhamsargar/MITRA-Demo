import { useState } from 'react';

const modules = [
  { id: 'dashboard', label: 'Dashboard', icon: 'H' },
  { id: 'assistant', label: 'AI Assistant', icon: 'A' },
  { id: 'reports', label: 'Reports', icon: 'R' },
  { id: 'fitness', label: 'Fitness & Diet', icon: 'F' },
  { id: 'medicine', label: 'Medicines', icon: 'M' },
  { id: 'profile', label: 'Profile', icon: 'P' },
];

function getDemoAnswer(message) {
  const text = message.toLowerCase();
  if (text.includes('fever') || text.includes('temperature')) {
    return 'For a fever: rest, drink fluids and monitor the temperature. Seek qualified care for a high or persistent fever, difficulty breathing, confusion, severe weakness, dehydration or if a child or older adult is at higher risk.';
  }
  if (text.includes('blood') || text.includes('report') || text.includes('cbc')) {
    return 'Report values should be read together with the lab reference range and your medical history. I can explain common terms, but cannot confirm a diagnosis or decide whether treatment is needed.';
  }
  if (text.includes('sleep') || text.includes('insomnia')) {
    return 'Try a consistent sleep and wake time, limit caffeine later in the day and keep the bedroom quiet and comfortable. Persistent insomnia, loud snoring or severe daytime fatigue should be discussed with a healthcare professional.';
  }
  if (text.includes('water') || text.includes('hydrate') || text.includes('hydration')) {
    return 'General hydration needs vary with age, activity and health conditions. Sip fluids regularly and include water-rich foods unless a professional has given you a fluid restriction.';
  }
  if (text.includes('headache') || text.includes('head pain')) {
    return 'A headache may have many causes. Rest, hydration and avoiding known triggers may help for a mild headache. Seek urgent help for a sudden severe headache, weakness, confusion, fainting or a stiff neck.';
  }
  if (text.includes('cold') || text.includes('cough') || text.includes('throat')) {
    return 'For a mild cold or cough, rest, fluids and humid air may help. Seek care for breathing difficulty, chest pain, blue lips, high fever, dehydration or symptoms that persist or worsen.';
  }
  if (text.includes('exercise') || text.includes('walking') || text.includes('workout')) {
    return 'A gradual routine with age-appropriate walking or light activity is a common starting point. Stop for chest pain, fainting or unusual shortness of breath and ask a qualified professional before a strenuous plan if you have a health condition.';
  }
  if (text.includes('diet') || text.includes('nutrition') || text.includes('food')) {
    return 'A balanced pattern with vegetables, fruits, whole grains, adequate protein and hydration is generally helpful. Individual needs vary, especially with allergies, diabetes, kidney conditions or pregnancy.';
  }
  if (text.includes('medicine') || text.includes('tablet') || text.includes('capsule')) {
    return 'A medicine name, packaging label or a clear photo may help identify general information, but I cannot confirm identity from an image or prescribe dosage. Use the medicine label and pharmacist or doctor guidance.';
  }
  if (text.includes('emergency') || text.includes('chest pain') || text.includes('bleeding') || text.includes('suicidal')) {
    return 'These symptoms may need urgent professional care. Contact local emergency services now or go to the nearest emergency department. Do not wait for an online response.';
  }
  if (text.includes('hello') || text.includes('hi') || text.includes('hey')) {
    return 'Hello. I am a demo health assistant for general educational information. You can ask about fever, sleep, hydration, headaches, cough, exercise or nutrition.';
  }
  return 'I can provide general educational health information, but I cannot diagnose, prescribe or determine medication dosage. Ask a clear question about a symptom, report, sleep, diet or fitness, or contact a qualified professional for personal advice.';
}

function App() {
  const savedUser = localStorage.getItem('mitraUser');
  const [user, setUser] = useState(savedUser ? JSON.parse(savedUser) : null);
  const [activePage, setActivePage] = useState('dashboard');
  const [authMode, setAuthMode] = useState('login');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleAuth(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = form.get('email').trim().toLowerCase();

    if (authMode === 'register') {
      const accounts = JSON.parse(localStorage.getItem('mitraAccounts') || '[]');
      if (accounts.some((account) => account.email === email)) {
        alert('This demo email already has an account.');
        return;
      }
      const account = {
        name: form.get('name').trim(),
        email,
        mobile: form.get('mobile').trim(),
        password: form.get('password'),
      };
      accounts.push(account);
      localStorage.setItem('mitraAccounts', JSON.stringify(accounts));
    } else {
      const accounts = JSON.parse(localStorage.getItem('mitraAccounts') || '[]');
      const account = accounts.find((item) =>
        item.email === email && item.password === form.get('password')
      );
      if (!account) {
        alert('No matching demo account was found. Try registering first.');
        return;
      }
      localStorage.setItem('mitraUser', JSON.stringify(account));
      setUser(account);
      return;
    }

    const account = { name: form.get('name').trim(), email, mobile: form.get('mobile').trim() };
    localStorage.setItem('mitraUser', JSON.stringify(account));
    setUser(account);
  }

  function logout() {
    localStorage.removeItem('mitraUser');
    setUser(null);
    setActivePage('dashboard');
  }

  if (!user) {
    return <AuthScreen authMode={authMode} setAuthMode={setAuthMode} onSubmit={handleAuth} />;
  }

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="overlay" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={sidebarOpen ? 'sidebar open' : 'sidebar'}>
        <div className="brand"><span className="brand-mark">M</span><span>MITRA AI Demo</span></div>
        <nav>
          {modules.map((item) => (
            <button
              key={item.id}
              className={activePage === item.id ? 'nav-item active' : 'nav-item'}
              onClick={() => { setActivePage(item.id); setSidebarOpen(false); }}
            >
              <span className="nav-icon">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <button className="logout-button" onClick={logout}>Log out</button>
      </aside>

      <main className="content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setSidebarOpen(true)}>Menu</button>
          <div className="user-greeting">
            <span>Welcome to MITRA</span>
            <strong>Hello, {user.name || 'MITRA User'}</strong>
          </div>
        </header>
        <section className="page-content">
          {activePage === 'dashboard' && <Dashboard setActivePage={setActivePage} />}
          {activePage === 'assistant' && <Assistant />}
          {activePage === 'reports' && <Reports />}
          {activePage === 'fitness' && <Fitness />}
          {activePage === 'medicine' && <Medicine />}
          {activePage === 'profile' && <Profile user={user} />}
        </section>
      </main>
    </div>
  );
}

function AuthScreen({ authMode, setAuthMode, onSubmit }) {
  return (
    <main className="auth-page">
      <section className="auth-brand">
        <div className="brand-mark large">M</div>
        <h1>MITRA AI Demo</h1>
        <p>Your Personal AI Health Companion</p>
      </section>
      <section className="auth-card">
        <h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <form onSubmit={onSubmit}>
          {authMode === 'register' && <label>Name<input name="name" required placeholder="Your name" /></label>}
          <label>Email<input name="email" type="email" required placeholder="you@example.com" /></label>
          {authMode === 'register' && <label>Mobile number <span>(optional)</span><input name="mobile" placeholder="Mobile number" /></label>}
          <label>Password<input name="password" type="password" required minLength="6" placeholder="Minimum 6 characters" /></label>
          <button className="primary-button" type="submit">{authMode === 'login' ? 'Log in' : 'Register'}</button>
        </form>
        <button className="text-button" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
          {authMode === 'login' ? 'Create a demo account' : 'Already have an account? Log in'}
        </button>
      </section>
    </main>
  );
}

function Dashboard({ setActivePage }) {
  const cards = [
    ['AI Health Assistant', 'Ask general health questions', 'assistant'],
    ['Report Explainer', 'Upload a PDF or medical image', 'reports'],
    ['Fitness & Diet', 'View general wellness guidance', 'fitness'],
    ['Medicine Information', 'Search general medicine information', 'medicine'],
  ];
  return (
    <>
      <div className="dashboard-hero">
        <div>
          <span className="eyebrow">Health dashboard</span>
          <h1>Understand your health clearly</h1>
          <p>Explore educational guidance and prepare informed questions for a healthcare professional.</p>
        </div>
        <span className="demo-tag">Student demo</span>
      </div>
      <div className="module-grid">
        {cards.map(([title, description, page]) => (
          <button className="module-card" key={title} onClick={() => setActivePage(page)}>
            <span className="card-icon">{title[0]}</span><h2>{title}</h2><p>{description}</p><span className="card-link">Open module</span>
          </button>
        ))}
      </div>
      <SafetyNotice />
    </>
  );
}

function Assistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello. I can explain general health information and help you prepare questions. I cannot diagnose or prescribe.' },
  ]);

  async function submitChat(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = form.get('message').trim();
    if (!text) return;

    setMessages((current) => [...current, { role: 'user', text }]);
    event.currentTarget.reset();

    try {
      const response = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      if (!response.ok) throw new Error('Backend response failed');
      const data = await response.json();
      setMessages((current) => [...current, { role: 'assistant', text: data.answer }]);
    } catch {
      setMessages((current) => [...current, { role: 'assistant', text: getDemoAnswer(text) }]);
    }
  }

  return (
    <><div className="page-heading"><div><span className="eyebrow">Universal assistant</span><h1>AI Health Assistant</h1></div><span className="demo-tag">Demo AI</span></div>
      <section className="chat-panel">
        <div className="messages">
          {messages.map((message, index) => <div key={index} className={message.role === 'user' ? 'message user' : 'message assistant'}>{message.text}</div>)}
        </div>
        <div className="quick-questions">
          {['What helps with sleep?', 'General fever guidance', 'How much water should I drink?', 'What is a balanced diet?'].map((question) => (
            <button key={question} type="button" onClick={() => {
              const input = document.querySelector('.chat-form input');
              input.value = question;
              input.focus();
            }}>{question}</button>
          ))}
        </div>
        <form className="chat-form" onSubmit={submitChat}><input name="message" placeholder="Ask a general health question..." /><button type="submit">Send</button></form>
      </section><SafetyNotice />
    </>
  );
}

function Reports() {
  const [fileName, setFileName] = useState('');
  const [message, setMessage] = useState('');

  function handleUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.type)) {
      setMessage('Please select a PDF, JPG or PNG file.');
      setFileName('');
      return;
    }
    setFileName(file.name);
    setMessage('Demo upload received. Text extraction and AI explanations will be available after backend and OCR integration.');
  }

  return (
    <><div className="page-heading"><div><span className="eyebrow">Medical documents</span><h1>Report & Medicine Explainer</h1></div></div>
      <section className="form-card"><h2>Upload a document</h2><p>PDF, JPG or PNG. This demo does not extract or diagnose from the file.</p>
        <label className="upload-box"><input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleUpload} /><strong>Choose report or prescription</strong><span>Maximum demo upload interface</span></label>
        {fileName && <p className="result"><strong>Selected:</strong> {fileName}</p>}{message && <p className="notice-message">{message}</p>}
      </section><SafetyNotice />
    </>
  );
}

function Fitness() {
  return (
    <><div className="page-heading"><div><span className="eyebrow">Wellness</span><h1>Fitness & Diet Guidance</h1></div></div>
      <div className="module-grid">
        <article className="module-card"><span className="card-icon">F</span><h2>Daily movement</h2><p>Gradually add regular walking or age-appropriate movement. Stop for pain or unusual symptoms.</p></article>
        <article className="module-card"><span className="card-icon">S</span><h2>Sleep routine</h2><p>Keep consistent sleep and wake times and make the bedroom quiet and comfortable.</p></article>
        <article className="module-card"><span className="card-icon">N</span><h2>Balanced nutrition</h2><p>Choose varied meals, fruits, vegetables, proteins and adequate hydration, based on professional needs.</p></article>
      </div><SafetyNotice />
    </>
  );
}

function Medicine() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState('');
  function search(event) {
    event.preventDefault();
    setResult(query ? `General information for “${query}” should be checked against a trusted source or pharmacist. This demo does not provide dosage or prescription advice.` : 'Enter a medicine name to search the demo interface.');
  }
  return (
    <><div className="page-heading"><div><span className="eyebrow">Information only</span><h1>Medicine Information</h1></div></div>
      <section className="form-card">
        <h2>Search medicine</h2>
        <p>Enter the printed medicine name or dosage strength shown on the verified packaging. A photo alone is not enough for a confirmed identification.</p>
        <form className="search-form" onSubmit={search}><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Example: paracetamol 500 mg" /><button type="submit">Search</button></form>
        {result && <p className="notice-message">{result}</p>}
        <p className="notice-message">Reliable identification needs clear packaging text, brand name or generic name, strength, country or manufacturer details, and trusted database verification. MITRA does not infer prescription suitability or dosage.</p>
      </section><SafetyNotice />
    </>
  );
}

function Profile({ user }) {
  return (
    <><div className="page-heading"><div><span className="eyebrow">Account</span><h1>Your Profile</h1></div></div>
      <section className="form-card profile-card"><div className="profile-avatar">{(user.name || 'M')[0].toUpperCase()}</div><h2>{user.name || 'MITRA User'}</h2><p><strong>Mobile:</strong> {user.mobile || 'Not provided'}</p><p className="notice-message">This account is stored only in your browser for demonstration.</p></section>
    </>
  );
}

function SafetyNotice() {
  return <p className="safety-notice">Educational information only. MITRA does not diagnose, prescribe or replace qualified healthcare professionals. In an emergency, contact local emergency services.</p>;
}

export default App;
