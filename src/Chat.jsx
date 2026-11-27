import { useState, useRef, useEffect } from "react";
import "./Chat.css";

export default function Chat({ chat }) {
  const [messages, setMessages] = useState([
    { id: 1, me: false, type: "text", text: "Hi", time: "2:13 PM" },
    { id: 2, me: true, type: "text", text: "Hi, how are you?", time: "2:14 PM" },
    { id: 3, me: false, type: "text", text: "I love you!", time: "2:14 PM" },
  ]);
  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recTime, setRecTime] = useState(0);

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const bottomRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendText = () => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { id: Date.now(), me: true, type: "text", text: text, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
    setText("");
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, { id: Date.now() + 1, me: false, type: "text", text: "Nice", time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
    }, 1500);
  };

  const startVoice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setMessages(prev => [...prev, { id: Date.now(), me: true, type: "voice", url: url, duration: recTime, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
        stream.getTracks().forEach(t => t.stop());
        setRecTime(0);
      };
      rec.start();
      setIsRecording(true);
      timerRef.current = setInterval(() => setRecTime(p => p + 1), 1000);
    } catch (err) {
      alert("Please allow microphone access.");
    }
  };

  const stopVoice = () => {
    clearInterval(timerRef.current);
    setIsRecording(false);
    recorderRef.current?.stop();
  };

  const cancelVoice = () => {
    clearInterval(timerRef.current);
    setIsRecording(false);
    setRecTime(0);
    recorderRef.current?.stop();
  };

  const onFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMessages(prev => [...prev, { id: Date.now(), me: true, type: "image", url: url, name: file.name, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
  };

  const formatTime = (s) => `0:${s < 10 ? "0" + s : s}`;

  return (
    <div className="chat-page">
      <div className="chat-header">
        <div className="chat-user"><div className="chat-av">C</div><div><b>{chat?.name || "Cahameee"}</b><br /><small>{isTyping ? "typing..." : "Online"}</small></div></div>
        <div>Call Video Menu</div>
      </div>

      <div className="chat-body">
        {messages.map(m => (
          <div key={m.id} className={`msg-row ${m.me ? "me" : "other"}`}>
            <div className={`bubble ${m.me ? "bubble-me" : "bubble-other"}`}>
              {m.type === "text" && <span>{m.text}</span>}
              {m.type === "image" && <img src={m.url} className="chat-img" alt="" />}
              {m.type === "voice" && (
                <div className="voice-bubble">
                  <audio controls src={m.url} />
                  <small>Voice 0:{m.duration < 10 ? "0" + m.duration : m.duration}</small>
                </div>
              )}
              <span className="msg-time">{m.time}</span>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="msg-row other">
            <div className="bubble bubble-other typing-bubble">
              <span className="dot"></span><span className="dot"></span><span className="dot"></span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-area">
        {isRecording ? (
          <div className="recording-bar">
            <span className="rec-dot">Recording</span> {formatTime(recTime)}
            <button onClick={stopVoice} className="stop-btn">Stop and Send</button>
            <button onClick={cancelVoice} className="cancel-btn">X</button>
          </div>
        ) : (
          <>
            <button onClick={() => fileRef.current.click()} className="icon-btn">Attach</button>
            <input type="file" ref={fileRef} hidden accept="image/*" onChange={onFile} />
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendText()}
              placeholder="Type a message..."
              className="chat-input"
            />
            {text.trim() ? (
              <button onClick={sendText} className="send-btn">Send</button>
            ) : (
              <button onClick={startVoice} className="icon-btn mic-btn">Mic</button>
            )}
          </>
        )}
      </div>
    </div>
  );
}