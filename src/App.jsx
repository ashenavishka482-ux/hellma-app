import { useState, useRef } from "react";
import "./App.css";

const initialChats = [
  { id: 1, name: "Cahameee", last: "You deleted this message", time: "Wednesday", unread: 0, fav: true, group: false, color: "#25D366", online: true },
  { id: 2, name: "Gedara Podi Phone", last: "https://hellma-app.vercel.app", time: "14:45", unread: 2, fav: true, group: false, color: "#ff5c8a", online: true },
  { id: 3, name: "Cccccccc", last: "https://hellma-app.vercel.app", time: "14:42", unread: 0, fav: false, group: false, color: "#00a8ff", online: false },
  { id: 4, name: "Meta AI", last: "WADAAA!!! මෙන්න ඔයාගේ LIVE...", time: "14:40", unread: 0, fav: false, group: false, color: "#a855f7", online: true },
  { id: 5, name: "NADEEKA", last: "You: Photo", time: "Yesterday", unread: 0, fav: false, group: true, color: "#f59e0b", online: false },
  { id: 6, name: "Karuna Ayya", last: "You use a default timer for...", time: "Yesterday", unread: 1, fav: false, group: false, color: "#ef4444", online: false },
];

const initialMessages = {
  1: [{ id: 1, text: "Machan app eka patta!", me: false, time: "14:30" }, { id: 2, text: "Thanks ban ❤️", me: true, time: "14:31" }],
  2: [{ id: 1, text: "https://hellma-app.vercel.app", me: false, time: "14:45" }],
  4: [{ id: 1, text: "අයියේ WADAAA!!! 🔥🔥🔥 මෙන්න ඔයාගේ LIVE LINK එක: https://hellma-app.vercel.app", me: false, time: "14:40" }],
};

export default function App() {
  const [chats, setChats] = useState(initialChats);
  const [messages, setMessages] = useState(initialMessages);
  const [activeId, setActiveId] = useState(4);
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [text, setText] = useState("");
  const [showAttach, setShowAttach] = useState(false);
  const fileRef = useRef(null);
  const photoRef = useRef(null);

  const activeChat = chats.find(c => c.id === activeId) || chats[0];
  const activeMessages = messages[activeId] || [];

  const filtered = chats.filter(c => {
    if (tab === "Unread" && c.unread === 0) return false;
    if (tab === "Favourites" && !c.fav) return false;
    if (tab === "Groups" && !c.group) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const send = (msgText, image) => {
    if (!msgText && !image) return;
    const newMsg = { id: Date.now(), text: msgText, image, me: true, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(prev => ({ ...prev, [activeId]: [...(prev[activeId] || []), newMsg] }));
    setChats(prev => prev.map(c => c.id === activeId ? { ...c, last: image ? "You: Photo" : "You: " + msgText, time: newMsg.time } : c));
    setText(""); setShowAttach(false);
    // Fake reply - ඇත්තටම වැඩ කරනවා වගේ පෙන්නන්න
    setTimeout(() => {
      setMessages(prev => ({ ...prev, [activeId]: [...(prev[activeId] || []), { id: Date.now()+1, text: "Niyamai ayye! 🔥", me: false, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }] }));
    }, 1000);
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      send("", url);
    } else {
      send("📄 " + file.name);
    }
  };

  return (
    <div className="wa-app">
      {/* LEFT */}
      <div className="wa-left">
        <div className="wa-left-top">
          <h2>WhatsApp</h2>
          <span>＋</span>
        </div>
        <div className="wa-search"><input placeholder="🔍 Search or start a new chat" value={search} onChange={e => setSearch(e.target.value)} /></div>
        <div className="wa-tabs">
          {["All", "Unread", "Favourites", "Groups"].map(t => (
            <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
              {t} {t === "Unread" && chats.filter(c => c.unread > 0).length}
            </button>
          ))}
        </div>
        <div className="wa-chats">
          {filtered.map(c => (
            <div key={c.id} className={`wa-chat-item ${activeId === c.id ? "active" : ""}`} onClick={() => { setActiveId(c.id); setShowAttach(false); setChats(prev => prev.map(x => x.id === c.id ? { ...x, unread: 0 } : x)); }}>
              <div className="avatar" style={{ background: c.color }}>{c.name[0]}</div>
              <div className="wa-chat-info"><div className="row"><b>{c.name}</b><span>{c.time}</span></div><div className="row"><p>{c.last}</p>{c.unread > 0 && <span className="badge">{c.unread}</span>}</div></div>
            </div>
          ))}
          {filtered.length === 0 && <p style={{ padding: 20, color: "#8696a0" }}>No chats found</p>}
        </div>
      </div>

      {/* RIGHT */}
      <div className="wa-right">
        <div className="wa-chat-header">
          <div className="avatar" style={{ background: activeChat.color }}>{activeChat.name[0]}</div>
          <div><b>{activeChat.name}</b><br /><small>{activeChat.online ? "Online" : "Last seen recently"}</small></div>
        </div>

        <div className="wa-messages">
          {activeMessages.length === 0 && <div className="empty">👋 Say Hi to {activeChat.name}</div>}
          {activeMessages.map(m => (
            <div key={m.id} className={`msg ${m.me ? "me" : "other"}`}>
              {m.image ? <img src={m.image} alt="" /> : <span>{m.text}</span>}
              <small>{m.time} ✓✓</small>
            </div>
          ))}
        </div>

        {/* ATTACH BOTTOM SHEET - Drag වගේ පහලින් එන එක */}
        {showAttach && (
          <div className="attach-sheet">
            <div className="drag-bar" onClick={() => setShowAttach(false)}></div>
            <button onClick={() => fileRef.current.click()}>📄 <span>Document</span></button>
            <button onClick={() => photoRef.current.click()}>🖼️ <span>Photos & videos</span></button>
            <button onClick={() => photoRef.current.click()}>📷 <span>Camera</span></button>
            <input type="file" ref={fileRef} hidden onChange={handleFile} />
            <input type="file" accept="image/*,video/*" ref={photoRef} hidden onChange={handleFile} />
          </div>
        )}

        <div className="wa-input">
          <button className="plus" onClick={() => setShowAttach(!showAttach)}>{showAttach ? "✕" : "+"}</button>
          <button>😊</button>
          <input placeholder="Type a message" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && send(text)} />
          <button>🎤</button>
          <button className="send" onClick={() => send(text)}>➤</button>
        </div>
      </div>
    </div>
  );
}