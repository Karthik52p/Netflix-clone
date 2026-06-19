import { useState, useRef, useEffect } from 'react';

function MovieChat({ movie }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const newMessages = [...messages, { role: 'user', content: input }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          movieContext: {
            title: movie.title || movie.name,
            overview: movie.overview,
            release_date: movie.release_date,
          },
        }),
      });
      const data = await res.json();
      setMessages([...newMessages, { role: 'assistant', content: data.reply || 'Something went wrong.' }]);
    } catch {
      setMessages([...newMessages, { role: 'assistant', content: 'Failed to reach the assistant.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000 }}>
      {isOpen ? (
        <div style={{
          width: 320, height: 420, background: '#181818', borderRadius: 8,
          display: 'flex', flexDirection: 'column', boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
        }}>
          <div style={{ padding: 12, background: '#e50914', borderRadius: '8px 8px 0 0', display: 'flex', justifyContent: 'space-between', color: '#fff' }}>
            <span>Ask about {movie.title || movie.name}</span>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>✕</button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 10, color: '#fff' }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                marginBottom: 8, textAlign: m.role === 'user' ? 'right' : 'left',
              }}>
                <span style={{
                  display: 'inline-block', padding: '6px 10px', borderRadius: 12,
                  background: m.role === 'user' ? '#e50914' : '#333', maxWidth: '80%',
                }}>
                  {m.content}
                </span>
              </div>
            ))}
            {loading && <div style={{ color: '#999' }}>Thinking...</div>}
            <div ref={scrollRef} />
          </div>

          <div style={{ display: 'flex', padding: 8, borderTop: '1px solid #333' }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask something..."
              style={{ flex: 1, padding: 8, borderRadius: 4, border: 'none', background: '#333', color: '#fff' }}
            />
            <button onClick={sendMessage} style={{ marginLeft: 6, padding: '8px 12px', background: '#e50914', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
              ➤
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            width: 56, height: 56, borderRadius: '50%', background: '#e50914',
            color: '#fff', border: 'none', fontSize: 24, cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
          }}
        >
          💬
        </button>
      )}
    </div>
  );
}

export default MovieChat;