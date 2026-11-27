import { useState } from "react";
import Chat from "./Chat";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("Feed");

  const posts = [
    { id: 1, user: "Mahesh Nalin", time: "2h", text: "Hellma App එක දැන් Live! 🔥 https://hellma-app.vercel.app", likes: 128, img: "https://picsum.photos/600/400?1" },
    { id: 2, user: "Nadeeka", time: "5h", text: "New photo drop 📸", likes: 89, img: "https://picsum.photos/600/400?2" },
  ];

  return (
    <div className="hellma">
      {/* LEFT SIDEBAR */}
      <div className="sidebar">
        <h1 className="logo">Hellma</h1>
        <button className={page==="Feed"?"active":""} onClick={()=>setPage("Feed")}>🏠 Feed</button>
        <button className={page==="Reels"?"active":""} onClick={()=>setPage("Reels")}>🎬 Reels</button>
        <button className={page==="Chat"?"active":""} onClick={()=>setPage("Chat")}>💬 Chat (0)</button>
        <button className={page==="Explore"?"active":""} onClick={()=>setPage("Explore")}>🔍 Explore</button>
        <button className={page==="Notifications"?"active":""} onClick={()=>setPage("Notifications")}>🔔 Notifications</button>
        <button className={page==="Profile"?"active":""} onClick={()=>setPage("Profile")}>👤 Profile</button>
        <button className="create">+ Create</button>
      </div>

      {/* MIDDLE */}
      <div className="main">
        {page === "Chat" ? (
          <Chat chat={{ name: "Cahameee" }} />
        ) : page === "Feed" ? (
          <>
            <div className="stories">
              <div className="story">+<br/>Your Story</div>
              <div className="story">M<br/>Mahesh</div>
              <div className="story">N<br/>Nadee</div>
              <div className="story">K<br/>Karuna</div>
            </div>
            <div className="create-post"><input placeholder="What's on your mind, Mahesh?" /><button>Post</button></div>
            {posts.map(p => (
              <div key={p.id} className="post">
                <div className="post-head"><div className="av">{p.user[0]}</div><div><b>{p.user}</b><br/><small>{p.time}</small></div></div>
                <p>{p.text}</p>
                <img src={p.img} alt="" />
                <div className="post-actions">❤️ {p.likes} &nbsp; 💬 Comment &nbsp; ↗ Share</div>
              </div>
            ))}
          </>
        ) : (
          <div className="empty-page"><h2>{page}</h2><p>Coming soon...</p></div>
        )}
      </div>

      {/* RIGHT */}
      <div className="rightbar">
        <input placeholder="🔍 Search Hellma" className="search" />
        <div className="card"><h3>Suggested for you</h3><p>👤 Nadeeka - Follow</p><p>👤 Karuna Ayya - Follow</p></div>
        <div className="card"><h3>Trending</h3><p>#Hellma 🔥</p><p>#SriLanka</p></div>
      </div>
    </div>
  );
}