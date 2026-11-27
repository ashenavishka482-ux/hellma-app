import { useState, useRef, useEffect } from "react";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("Feed");
  const [posts, setPosts] = useState([
    { id: 1, user: "Cahameee", text: "Hello Hellma", img: "", likes: 12 },
    { id: 2, user: "Mahesh", text: "My first post", img: "", likes: 5 },
  ]);
  const [stories, setStories] = useState([
    { id: 1, user: "You", img: "" },
    { id: 2, user: "Cahameee", img: "" },
  ]);
  const [postText, setPostText] = useState("");
  const [chats, setChats] = useState([
    { id: 1, name: "Cahameee", last: "Hi", online: true },
    { id: 2, name: "Mahesh", last: "Hello", online: false },
  ]);
  const [activeChat, setActiveChat] = useState(1);
  const [messages, setMessages] = useState([
    { id: 1, chatId: 1, me: false, type: "text", text: "Hi", time: "2:13 PM" },
    { id: 2, chatId: 1, me: true, type: "text", text: "Hi, how are you?", time: "2:14 PM" },
  ]);
  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recTime, setRecTime] = useState(0);
  const [notifications, setNotifications] = useState(["Cahameee liked your post", "Mahesh started following you"]);

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const storyRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, page, activeChat]);

  const getTime = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const addPost = () => {
    if (!postText.trim()) return;
    setPosts((prev) => [{ id: Date.now(), user: "You", text: postText, img: "", likes: 0 }, ...prev]);
    setPostText("");
  };

  const addStory = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setStories((prev) => [{ id: Date.now(), user: "You", img: url }, ...prev]);
    e.target.value = "";
  };

  const sendText = () => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { id: Date.now(), chatId: activeChat, me: true, type: "text", text: text, time: getTime() }]);
    setText("");
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, { id: Date.now() + 1, chatId: activeChat, me: false, type: "text", text: "Nice", time: getTime() }]);
    }, 1500);
  };

  const startVoice = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Microphone not supported in this browser");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setMessages((prev) => [...prev, { id: Date.now(), chatId: activeChat, me: true, type: "voice", url: url, time: getTime() }]);
        if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
        setRecTime(0);
      };
      rec.start();
      setIsRecording(true);
      setRecTime(0);
      timerRef.current = setInterval(() => setRecTime((p) => p + 1), 1000);
    } catch (err) {
      alert("Please allow microphone access");
    }
  };

  const stopVoice = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  };

  const onFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMessages((prev) => [...prev, { id: Date.now(), chatId: activeChat, me: true, type: "image", url: url, time: getTime() }]);
    e.target.value = "";
  };

  const currentChat = chats.find((c) => c.id === activeChat);
  const chatMessages = messages.filter((m) => m.chatId === activeChat);

  const menu = [
    { name: "Feed", icon: "Home" },
    { name: "Reels", icon: "Reels" },
    { name: "Chat", icon: "Chat" },
    { name: "Explore", icon: "Explore" },
    { name: "Notifications", icon: "Notifications" },
    { name: "Profile", icon: "Profile" },
  ];

  return (
    <div className="hellma-app">
      <div className="sidebar">
        <h2 className="logo">HELLMA</h2>
        {menu.map((m) => (
          <button key={m.name} onClick={() => setPage(m.name)} className={page === m.name ? "menu-btn active" : "menu-btn"}>
            {m.icon} {m.name}
          </button>
        ))}
      </div>

      <div className="main">
        {page === "Feed" && (
          <div>
            <div className="stories">
              <button onClick={() => storyRef.current.click()} className="story-add">+ Add Story</button>
              <input type="file" ref={storyRef} hidden accept="image/*" onChange={addStory} />
              {stories.map((s) => (
                <div key={s.id} className="story"><div className="story-circle">{s.img ? <img src={s.img} alt="" /> : "H"}</div><small>{s.user}</small></div>
              ))}
            </div>
            <div className="post-box">
              <input value={postText} onChange={(e) => setPostText(e.target.value)} placeholder="What is on your mind?" className="post-input" />
              <button onClick={addPost} className="post-btn">Post</button>
            </div>
            {posts.map((p) => (
              <div key={p.id} className="post-card">
                <b>{p.user}</b><p>{p.text}</p>{p.img && <img src={p.img} className="post-img" alt="" />}
                <div>Like {p.likes} Comment Share</div>
              </div>
            ))}
          </div>
        )}

        {page === "Reels" && (
          <div className="page-box"><h2>Reels</h2><p>Reels coming soon. Your reels will show here.</p><div className="reel-box">Reel 1</div><div className="reel-box">Reel 2</div></div>
        )}

        {page === "Chat" && (
          <div className="chat-layout">
            <div className="chat-list">
              <h3>Chats</h3>
              {chats.map((c) => (
                <button key={c.id} onClick={() => setActiveChat(c.id)} className={activeChat === c.id ? "chat-item active" : "chat-item"}>
                  <div className="chat-av">{c.name[0]}</div><div><b>{c.name}</b><br /><small>{c.last}</small></div>
                </button>
              ))}
            </div>
            <div className="chat-page">
              <div className="chat-header"><b>{currentChat ? currentChat.name : "Chat"}</b><span>{isTyping ? "typing..." : "Online"}</span></div>
              <div className="chat-body">
                {chatMessages.map((m) => (
                  <div key={m.id} className={m.me ? "msg-row me" : "msg-row other"}>
                    <div className={m.me ? "bubble bubble-me" : "bubble bubble-other"}>
                      {m.type === "text" && <span>{m.text}</span>}
                      {m.type === "image" && <img src={m.url} className="chat-img" alt="" />}
                      {m.type === "voice" && <div className="voice-bubble"><audio controls src={m.url} /><small>Voice message</small></div>}
                      <span className="msg-time">{m.time}</span>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="msg-row other"><div className="bubble bubble-other typing-bubble"><span className="dot"></span><span className="dot"></span><span className="dot"></span></div></div>
                )}
                <div ref={bottomRef} />
              </div>
              <div className="chat-input-area">
                {isRecording ? (
                  <div className="recording-bar"><span className="rec-dot">Recording</span><span>0:{recTime < 10 ? "0" + recTime : recTime}</span><button onClick={stopVoice} className="stop-btn">Stop and Send</button></div>
                ) : (
                  <>
                    <button onClick={() => fileRef.current.click()} className="icon-btn">Attach</button>
                    <input type="file" ref={fileRef} hidden accept="image/*" onChange={onFile} />
                    <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") sendText(); }} placeholder="Type a message..." className="chat-input" />
                    {text.trim() ? <button onClick={sendText} className="send-btn">Send</button> : <button onClick={startVoice} className="icon-btn mic-btn">Mic</button>}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {page === "Explore" && (
          <div className="page-box"><h2>Explore</h2><div className="explore-grid"><div>Post 1</div><div>Post 2</div><div>Post 3</div><div>Post 4</div></div></div>
        )}

        {page === "Notifications" && (
          <div className="page-box"><h2>Notifications</h2>{notifications.map((n, i) => <p key={i}>{n}</p>)}</div>
        )}

        {page === "Profile" && (
          <div className="page-box"><h2>My Profile</h2><div className="profile-av">M</div><p>Mahesh Nalin</p><p>Posts: {posts.length} Followers: 120 Following: 80</p></div>
        )}
      </div>
    </div>
  );
}