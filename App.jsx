import { useEffect, useRef, useState } from 'react';
import { sendToAI, generateImage, authenticate } from './services.js';

const KEY = 'nova-chats';

function loadChats() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

const Logo = () => (
  <div className="logo">
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <path d="M16 1l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#a983ff" />
      <circle cx="16" cy="16" r="3" fill="#fff" />
    </svg>
    <span>NOVA AI</span>
  </div>
);

export default function App() {
  const [page, setPage] = useState('chat');
  const [menu, setMenu] = useState(false);
  const [chats, setChats] = useState(loadChats);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(chats)); } catch {}
  }, [chats]);

  const go = (p, id = activeId) => {
    setPage(p);
    setActiveId(id);
    setMenu(false);
  };

  const active = chats.find((c) => c.id === activeId);

  const addMessage = (id, msg) =>
    setChats((all) =>
      all.map((c) => (c.id === id ? { ...c, messages: [...c.messages, msg] } : c))
    );

  return (
    <div className="app">
      <aside className={menu ? 'sidebar open' : 'sidebar'}>
        <Logo />
        <button className="primary" onClick={() => go('chat', null)}>New chat</button>
        <nav className="history">
          {chats.length === 0 && <p className="muted">Your chats will appear here.</p>}
          {chats.map((c) => (
            <div key={c.id} className={c.id === activeId ? 'row current' : 'row'}>
              <button onClick={() => go('chat', c.id)}>{c.title}</button>
              <button
                aria-label={`Delete ${c.title}`}
                onClick={() => {
                  setChats((all) => all.filter((x) => x.id !== c.id));
                  if (c.id === activeId) setActiveId(null);
                }}
              >×</button>
            </div>
          ))}
        </nav>
        <button onClick={() => go('images')}>Create images</button>
        <button onClick={() => go('login')}>Log in</button>
        <button onClick={() => go('signup')}>Sign up</button>
      </aside>
      {menu && <div className="shade" onClick={() => setMenu(false)} />}

      <main>
        <header>
          <button className="menu" aria-label="Open menu" onClick={() => setMenu(true)}>☰</button>
          <Logo />
        </header>
        {page === 'chat' && (
          <Chat
            key={activeId || 'new'}
            chat={active}
            addMessage={addMessage}
            createChat={(title) => {
              const id = String(Date.now());
              setChats((all) => [{ id, title, messages: [] }, ...all]);
              setActiveId(id);
              return id;
            }}
          />
        )}
        {page === 'images' && <Images />}
        {(page === 'login' || page === 'signup') && <Auth key={page} mode={page} go={go} />}
      </main>
    </div>
  );
}

function Chat({ chat, addMessage, createChat }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  const messages = chat?.messages || [];

  useEffect(() => { end.current?.scrollIntoView(); }, [messages.length, error]);

  async function send(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    setText('');
    setError('');
    setBusy(true);
    const id = chat?.id || createChat(content.slice(0, 32));
    const msg = { role: 'user', content };
    addMessage(id, msg);
    try {
      const reply = await sendToAI([...messages, msg]);
      addMessage(id, { role: 'assistant', content: reply });
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <>
      <section className="scroll">
        {messages.length === 0 && <h1 className="hello">What can we work on?</h1>}
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>{m.content}</div>
        ))}
        {busy && <p className="muted">Sending…</p>}
        {error && <p className="error">{error}</p>}
        <div ref={end} />
      </section>
      <form className="composer" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message NOVA AI" aria-label="Message" />
        <button className="primary" disabled={!text.trim() || busy}>Send</button>
      </form>
    </>
  );
}

function Images() {
  const [prompt, setPrompt] = useState('');
  const [note, setNote] = useState('');

  async function submit(e) {
    e.preventDefault();
    try { await generateImage(prompt); } catch (err) { setNote(err.message); }
  }

  return (
    <section className="scroll">
      <form className="panel" onSubmit={submit}>
        <h1>Create an image</h1>
        <textarea required rows="4" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe the picture you want" aria-label="Image description" />
        <button className="primary">Generate image</button>
        <div className="frame">{note || 'Your image will appear here.'}</div>
      </form>
    </section>
  );
}

function Auth({ mode, go }) {
  const [note, setNote] = useState('');
  const signup = mode === 'signup';

  async function submit(e) {
    e.preventDefault();
    try { await authenticate(); } catch (err) { setNote(err.message); }
  }

  return (
    <section className="scroll">
      <form className="panel" onSubmit={submit}>
        <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
        <input type="email" required placeholder="Email" aria-label="Email" />
        <input type="password" required minLength="8" placeholder="Password (8+ characters)" aria-label="Password" />
        <button className="primary">{signup ? 'Sign up' : 'Log in'}</button>
        {note && <p className="error">{note}</p>}
        <button type="button" onClick={() => go(signup ? 'login' : 'signup')}>
          {signup ? 'I already have an account' : 'Create an account'}
        </button>
      </form>
    </section>
  );
}
