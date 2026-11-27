import Chat from "./Chat";
// ...
{activePage === "Chat" && <Chat chat={{ name: "Cahameee" }} />}import { useState, useRef } from "react";
import "./Chat.css";

export default function Chat({ chat }) {
  const [msgs, setMsgs] = useState([
    { id: 1, text: "Machan app eka patta!", me: false, time: "14:30" },
    { id: 2, text: "Thanks ban ❤️", me: true, time: "14:31" },
  ]);
  const [text, setText] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showAttach, setShowAttach] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const docRef = useRef(null);
  const photoRef = useRef(null);

  const send = (txt, img, docName) => {
    if (!txt && !img && !docName) return;
    setMsgs(p => [...p, { id: Date.now(), text: txt, image: img, doc: docName, reply: replyTo?.text, me: true, time: "Now" }]);
    setText(""); setReplyTo(null); setShowAttach(false); setOpenMenuId(null);
  };

  const onFile = (e, isPhoto) => {
    const f = e.target.files[0];
    if (!f) return;
    // Error නැතුව වැඩ කරන්න - file එක කෙලින්ම කියවනවා
    if (f.type.startsWith("image/") || f.type.startsWith("video/")) {
      const url = URL.createObjectURL(f);
      send("", url);
    } else {
      send("", null, f.name);
    }
    e.target.value = ""; // ආයෙත් ඒකම තේරුවත් වැඩ කරන්න
  };

  const copyMsg = (m) => { navigator.clipboard.writeText(m.text || ""); alert("Copied!"); setOpenMenuId(null); };
  const deleteMsg = (id) => { setMsgs(p => p.filter(x => x.id !== id)); setOpenMenuId(null); };

  return (
    <div className="chat-page">
      <div className="chat-head"><b>{chat?.name || "Chat"}</b><span>Online</span></div>

      <div className="chat-body">
        {msgs.map(m => (
          <div key={m.id} className={`bubble-wrap ${m.me ? "me" : "other"}`}>
            <div className={`bubble ${m.me ? "me-b" : "other-b"}`}>
              {/* මෙන්න තිරය - Tail එක */}
              <div className="tail"></div>
              {m.reply && <div className="reply-box">↩ {m.reply}</div>}
              {m.image && <img src={m.image} alt="" />}
              {m.doc && <div className="doc">📄 {m.doc}</div>}
              {m.text && <p>{m.text}</p>}
              <small>{m.time} ✓✓</small>

              {/* මෙන්න ... තිත් 3 - එබුවහම විතරක් Menu එක */}
              <button className="dots" onClick={() => setOpenMenuId(openMenuId === m.id ? null : m.id)}>•••</button>

              {openMenuId === m.id && (
                <div className="msg-menu">
                  <button onClick={() => { setReplyTo(m); setOpenMenuId(null); }}>↩ Reply</button>
                  <button onClick={() => copyMsg(m)}>📋 Copy</button>
                  <button onClick={() => alert("Forwarded!")}>➡️ Forward</button>
                  <button onClick={() => deleteMsg(m.id)}>🗑️ Delete</button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {replyTo && <div className="reply-bar">Replying to: {replyTo.text} <button onClick={() => setReplyTo(null)}>✕</button></div>}

      {/* ATTACH - පහලින් එන එක - Error නැතුව */}
      {showAttach && (
        <div className="attach-sheet">
          <div className="drag" onClick={() => setShowAttach(false)}></div>
          <button onClick={() => docRef.current.click()}>📄 Document</button>
          <button onClick={() => photoRef.current.click()}>🖼️ Photos & videos</button>
          <button onClick={() => photoRef.current.click()}>📷 Camera</button>
        </div>
      )}

      <div className="chat-input">
        <button onClick={() => setShowAttach(!showAttach)}>{showAttach ? "✕" : "+"}</button>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message" onKeyDown={e => e.key === "Enter" && send(text)} />
        <button onClick={() => send(text)}>➤</button>
      </div>

      {/* මේ Input 2ක හැංගිලා තියෙන්නේ - මේවා නිසා තමයි කලින් Error ආවේ, දැන් පිටතින් තියෙනවා */}
      <input type="file" ref={docRef} style={{ display: "none" }} onChange={e => onFile(e, false)} />
      <input type="file" ref={photoRef} style={{ display: "none" }} accept="image/*,video/*" onChange={e => onFile(e, true)} />
    </div>
  );
}