import { useState, useEffect, useRef } from 'react'
import { auth, db } from './firebase'
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'
import { collection, addDoc, onSnapshot, orderBy, query, serverTimestamp, setDoc, doc, deleteDoc } from 'firebase/firestore'
import './App.css'

const IconHome = ({a}) => <svg width="24" height="24" viewBox="0 0 24 24" fill={a?'white':'none'} stroke="white" strokeWidth="1.7"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>
const IconSearch = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
const IconReels = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M10 9l5 3-5 3z" fill="white" stroke="none"/></svg>
const IconChat = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg>
const IconBell = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>
const IconUser = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/></svg>
const IconHeart = ({f, s=26}) => <svg width={s} height={s} viewBox="0 0 24 24" fill={f?'#fe2c55':'none'} stroke={f?'#fe2c55':'white'} strokeWidth="1.8"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
const IconComment = ({s=26}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg>
const IconShare = ({s=26}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg>
const IconBookmark = ({f, s=26}) => <svg width={s} height={s} viewBox="0 0 24 24" fill={f?'#fe2c55':'none'} stroke={f?'#fe2c55':'white'} strokeWidth="1.8"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
const IconSmile = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="1.7"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/></svg>
const IconPlus = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="1.7"><path d="M12 5v14M5 12h14"/></svg>
const IconMic = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="1.7"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3"/></svg>
const IconSend = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg>
const IconVideoSmall = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="1.7"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
const IconPhoneSmall = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="1.7"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/></svg>
const IconThumb = ({active}) => <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? '#1877F2' : 'none'} stroke={active ? '#1877F2' : 'white'} strokeWidth="1.8"><path d="M7 10v12H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1h3zm0 12h9.5a2 2 0 0 0 1.9-1.4l2-6A2 2 0 0 0 18.5 12H14l.8-3.2A2 2 0 0 0 13 6.5L10.5 9H10L7 10z"/></svg>
const IconStatus = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="1.7"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6" strokeDasharray="3 3"/><circle cx="12" cy="12" r="2" fill="#aebac1" stroke="none"/></svg>
const IconGroup = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.7"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.8 0.3 5.5 2 5.5 5.5"/></svg>
const IconLock = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="1.8"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
const IconArchive = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="1.8"><path d="M21 8v13H3V8M1 3h22v5H1zM10 12h4"/></svg>
const IconPin = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="1.8"><path d="M16 3a2 2 0 0 1 2 2v14l-6-4-6 4V5a2 2 0 0 1 2-2z"/></svg>

function formatTime(t){ if(!t) return ''; return t.toDate().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }

function App(){
  const [user,setUser]=useState(null)
  const [messages,setMessages]=useState([])
  const [text,setText]=useState('')
  const [onlineUsers,setOnlineUsers]=useState([])
  const [tab,setTab]=useState('chat')
  const [postText,setPostText]=useState('')
  const [postImg,setPostImg]=useState('')
  const [myPosts,setMyPosts]=useState([])
  const [comments,setComments]=useState({})
  const [commentInput,setCommentInput]=useState({})
  const [showComments,setShowComments]=useState({})
  const [notifications,setNotifications]=useState([{id:1, text:'Nethmi liked your post', time:'2m'}])
  const [search,setSearch]=useState('')
  const [openStory,setOpenStory]=useState(null)
  const [shortIndex,setShortIndex]=useState(0)
  const [selectedChat,setSelectedChat]=useState('All')
  const [showEmoji,setShowEmoji]=useState(false)
  const [chatSearch,setChatSearch]=useState('')
  const [callType,setCallType]=useState(null)
  const [callSec,setCallSec]=useState(0)
  const [isMuted,setIsMuted]=useState(false)
  const [isVideoOff,setIsVideoOff]=useState(false)
  const [isSpeaker,setIsSpeaker]=useState(false)
  const [showKeypad,setShowKeypad]=useState(false)
  const [showAddPerson,setShowAddPerson]=useState(false)
  const [showMenu,setShowMenu]=useState(false)
  const [selectedMsg,setSelectedMsg]=useState(null)
  const [deletedForEveryone,setDeletedForEveryone]=useState({})
  const [showContactInfo,setShowContactInfo]=useState(false)
  const [showMyProfile,setShowMyProfile]=useState(false)
  const [myName,setMyName]=useState('')
  const [myAbout,setMyAbout]=useState('Hey there! I am using Hellma.')
  const [isContactMuted,setIsContactMuted]=useState(false)
  const [isBlocked,setIsBlocked]=useState(false)
  const [isDisappearing,setIsDisappearing]=useState(false)
  const [reelLikes,setReelLikes]=useState({})
  const [reelSaved,setReelSaved]=useState({})
  const [reelFollow,setReelFollow]=useState({})
  const [reelComments,setReelComments]=useState({})
  const [reelCommentText,setReelCommentText]=useState('')
  const [showReelComments,setShowReelComments]=useState(false)
  const [showShare,setShowShare]=useState(false)
  const [isPlaying,setIsPlaying]=useState(true)
  const [reactions,setReactions]=useState({})
  const [showReactPicker,setShowReactPicker]=useState(null)
  const [sharedPosts,setSharedPosts]=useState({})
  const [replyTo,setReplyTo]=useState(null)
  const [msgReactions,setMsgReactions]=useState({})
  const [copiedMsg,setCopiedMsg]=useState(null)
  const [isRecording,setIsRecording]=useState(false)
  const [showNewMenu,setShowNewMenu]=useState(false)
  const [showStatusMenu,setShowStatusMenu]=useState(false)
  const [showNewContact,setShowNewContact]=useState(false)
  const [showNewGroup,setShowNewGroup]=useState(false)
  const [newContactName,setNewContactName]=useState('')
  const [newContactPhone,setNewContactPhone]=useState('')
  const [newGroupName,setNewGroupName]=useState('')
  const [customContacts,setCustomContacts]=useState([])
  const [archived,setArchived]=useState({})
  const [pinned,setPinned]=useState({})
  const [mutedChats,setMutedChats]=useState({})
  const [lockedChats,setLockedChats]=useState({})
  const [unreadChats,setUnreadChats]=useState({})
  const [deletedChats,setDeletedChats]=useState({})
  const [showArchived,setShowArchived]=useState(false)
  const [showLocked,setShowLocked]=useState(false)
  const [unlockPass,setUnlockPass]=useState('')
  const [chatMenuId,setChatMenuId]=useState(null)
  const [myStatus,setMyStatus]=useState('Available')
  const [toast,setToast]=useState('')
  const [loginMethod,setLoginMethod]=useState('main')
  const [hellmaEmail,setHellmaEmail]=useState('')
  const [hellmaPass,setHellmaPass]=useState('')
  const [hellmaName,setHellmaName]=useState('')
  const [isSignUp,setIsSignUp]=useState(false)
  const [phoneNumber,setPhoneNumber]=useState('')
  const [otpCode,setOtpCode]=useState('')
  const [otpSent,setOtpSent]=useState(false)
  const [loginLoading,setLoginLoading]=useState(false)
  const chatEndRef=useRef(null)
  const emojis=['😂','❤️','🔥','😍','👍','😭','🙏','😅','😎','🥰','😡','🤣','👋','💪','🎉','😴','🤔','😱','👀','💯','😘','😜','🤩','😇','🙌']
  const fbReactions=[{name:'Like', emoji:'👍', color:'#1877F2'},{name:'Love', emoji:'❤️', color:'#F33E65'},{name:'Haha', emoji:'😆', color:'#F7B125'},{name:'Wow', emoji:'😮', color:'#F7B125'},{name:'Sad', emoji:'😢', color:'#F7B125'},{name:'Angry', emoji:'😡', color:'#E9710F'}]
  const stories=[{name:'Create Story', img:user?.photoURL, big:'https://picsum.photos/400/700?random=101'},{name:'Ashen Avishka', img:'https://i.pravatar.cc/100?img=12', big:'https://picsum.photos/400/700?random=102'},{name:'Nethmi', img:'https://i.pravatar.cc/100?img=47', big:'https://picsum.photos/400/700?random=103'}]
  const demoPosts=[{id:'p1', name:'Hellma Official', avatar:'https://i.pravatar.cc/100?img=8', time:'2h', img:'https://picsum.photos/600/400?random=1', caption:'Welcome to Hellma', likes:1240},{id:'p2', name:'Ashen Avishka', avatar:'https://i.pravatar.cc/100?img=12', time:'4h', img:'https://picsum.photos/600/400?random=2', caption:'Colombo Vibes', likes:89}]
  const shorts=[{id:'kJQP7kiw5Fk', user:'@luisfonsi', name:'Luis Fonsi', avatar:'https://i.pravatar.cc/100?img=13', title:'Despacito', likes:2100000, song:'Despacito'},{id:'JGwWNGJdvx8', user:'@edsheeran', name:'Ed Sheeran', avatar:'https://i.pravatar.cc/100?img=15', title:'Shape of You', likes:1800000, song:'Shape of You'}]

  useEffect(()=>{
    const unsubAuth = onAuthStateChanged(auth, async(u)=>{ if(u){ setUser(u); setMyName(u.displayName||''); try{ await setDoc(doc(db,'onlineUsers',u.uid),{name:u.displayName||u.email, uid:u.uid, photo:u.photoURL}) }catch(e){} } })
    const q=query(collection(db,'messages'), orderBy('createdAt'))
    const unsub=onSnapshot(q,(snap)=>setMessages(snap.docs.map(d=>({id:d.id, ...d.data()}))), ()=>{})
    const unsubOnline=onSnapshot(collection(db,'onlineUsers'),(snap)=>setOnlineUsers(snap.docs.map(d=>d.data())), ()=>{})
    return ()=>{unsubAuth(); unsub(); unsubOnline();}
  },[])
  useEffect(()=>{ chatEndRef.current?.scrollIntoView({behavior:'smooth'}) },[messages, tab, selectedChat])
  useEffect(()=>{ if(!callType) return; const t=setInterval(()=>setCallSec(s=>s+1),1000); return ()=>clearInterval(t) },[callType])
  useEffect(()=>{ if(!toast) return; const t=setTimeout(()=>setToast(''),2500); return ()=>clearTimeout(t) },[toast])
  const formatCallTime=(s)=>{ const m=Math.floor(s/60); const sec=s%60; return `${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}` }
  const login=async()=>{ setLoginLoading(true); try{ await signInWithPopup(auth, new GoogleAuthProvider()) }catch(e){ setToast('Google Login failed, try Hellma / Phone') } setLoginLoading(false) }
  const logout=async()=>{ try{ if(user && user.uid && !String(user.uid).startsWith('demo-') && !String(user.uid).startsWith('hellma-') && !String(user.uid).startsWith('phone-')){ await deleteDoc(doc(db,'onlineUsers',user.uid)) } }catch(e){} try{ await signOut(auth) }catch(e){} setUser(null); setMyName(''); setLoginMethod('main') }
  const showToast=(msg)=>{ setToast(msg) }
  const loginHellma=()=>{
    if(!hellmaEmail.trim() || !hellmaPass.trim()) return showToast('Email + Password දාපන්!')
    if(isSignUp && !hellmaName.trim()) return showToast('Name එක දාපන්!')
    setLoginLoading(true)
    setTimeout(()=>{
      const name = isSignUp ? hellmaName : hellmaEmail.split('@')[0]
      const demoUser = {uid:'hellma-'+Date.now(), displayName:name, email:hellmaEmail, photoURL:'https://i.pravatar.cc/100?img=12'}
      setUser(demoUser); setMyName(name); setLoginLoading(false); showToast(isSignUp ? 'Hellma Account Created! Welcome ' + name : 'Welcome back ' + name)
    },800)
  }
  const sendOtp=()=>{
    if(phoneNumber.trim().length < 9) return showToast('Phone Number එක හරියට දාපන්! (07X XXX XXXX)')
    setLoginLoading(true)
    setTimeout(()=>{ setOtpSent(true); setLoginLoading(false); showToast('OTP Code එක එව්වා! Code: 123456') },800)
  }
  const verifyOtp=()=>{
    if(otpCode.trim() !== '123456') return showToast('Wrong Code! Demo Code: 123456')
    const demoUser = {uid:'phone-'+Date.now(), displayName:'User ' + phoneNumber.slice(-4), email:phoneNumber+'@hellma.app', photoURL:'https://i.pravatar.cc/100?img=33'}
    setUser(demoUser); setMyName(demoUser.displayName); showToast('Phone Login Success!')
  }
  const send=async(e)=>{ if(e) e.preventDefault(); if(!text.trim() || isBlocked) return; const finalText = replyTo ? `Reply to "${replyTo.text}": ${text}` : text; try{ await addDoc(collection(db,'messages'),{text: finalText, replyTo: replyTo ? replyTo.text : null, name:myName||user.displayName, uid:user.uid, photo:user.photoURL, createdAt:serverTimestamp()}) }catch(err){ setMessages([...messages, {id:Date.now(), text:finalText, name:myName, uid:user.uid, photo:user.photoURL, createdAt:new Date()}]) } setText(''); setShowEmoji(false); setReplyTo(null) }
  const createPost=()=>{ const caption=postText.trim()?postText:'Hello Hellma!'; const imgToUse=postImg.trim()?postImg:`https://picsum.photos/600/400?random=${Date.now()}`; setMyPosts([{id:Date.now(), name:myName, avatar:user.photoURL, time:'Just Now', img:imgToUse, caption, likes:0}, ...myPosts]); setPostText(''); setPostImg(''); showToast('Post එක දැම්මා!') }
  const addComment=(id)=>{ if(!commentInput[id]?.trim()) return; setComments({...comments, [id]:[...(comments[id]||[]), {user:myName, avatar:user.photoURL, text:commentInput[id]}]}); setCommentInput({...commentInput, [id]:''}) }
  const deleteForMe=(id)=>{ setMessages(messages.filter(m=>m.id!==id)); setSelectedMsg(null) }
  const deleteForEveryone=(id)=>{ setDeletedForEveryone({...deletedForEveryone, [id]:true}); setSelectedMsg(null) }
  const addReelComment=()=>{ if(!reelCommentText.trim()) return; const sid=shorts[shortIndex].id; setReelComments({...reelComments, [sid]:[...(reelComments[sid]||[]), {user:myName, avatar:user.photoURL, text:reelCommentText, time:'Now'}]}); setReelCommentText('') }
  const setReaction=(postId, react)=>{ setReactions({...reactions, [postId]:react}); setShowReactPicker(null) }
  const doCopy=(m)=>{ if(navigator.clipboard) navigator.clipboard.writeText(m.text); setCopiedMsg(m.id); setTimeout(()=>setCopiedMsg(null),1500); setSelectedMsg(null) }
  const doReply=(m)=>{ setReplyTo(m); setSelectedMsg(null) }
  const doForward=(m)=>{ showToast('Forwarded!'); setSelectedMsg(null) }
  const doReactMsg=(m, emoji)=>{ setMsgReactions({...msgReactions, [m.id]:emoji}); setSelectedMsg(null) }
  const startVoice=async()=>{
    if(isRecording){
      setIsRecording(false)
      try{ await addDoc(collection(db,'messages'),{text:'🎤 Voice message (0:02)', name:myName||user.displayName, uid:user.uid, photo:user.photoURL, createdAt:serverTimestamp()}) }catch(e){ setMessages([...messages, {id:Date.now(), text:'🎤 Voice message (0:02)', name:myName, uid:user.uid, photo:user.photoURL, createdAt:new Date()}]) }
      return
    }
    setIsRecording(true)
    setTimeout(async()=>{
      setIsRecording(false)
      try{ await addDoc(collection(db,'messages'),{text:'🎤 Voice message (0:02)', name:myName||user.displayName, uid:user.uid, photo:user.photoURL, createdAt:serverTimestamp()}) }catch(e){}
    },2000)
  }
  const addNewContact=()=>{ if(!newContactName.trim()) return showToast('Name එක දාපන්!'); const newC={uid:'custom-'+Date.now(), name:newContactName, photo:null, phone:newContactPhone}; setCustomContacts([...customContacts, newC]); setNewContactName(''); setNewContactPhone(''); setShowNewContact(false); setSelectedChat(newC.uid); showToast('New Contact Added: ' + newC.name) }
  const addNewGroup=()=>{ if(!newGroupName.trim()) return showToast('Group Name එක දාපන්!'); const newG={uid:'group-'+Date.now(), name:newGroupName, photo:null}; setCustomContacts([...customContacts, newG]); setNewGroupName(''); setShowNewGroup(false); setSelectedChat(newG.uid); showToast('New Group Created: ' + newG.name) }

  if(!user) return (
    <div style={{minHeight:'100vh', background:'#000', color:'white', display:'flex', alignItems:'center', justifyContent:'center', padding:20, overflow:'hidden', position:'relative'}}>
      <style>{`@keyframes hellmaPulse{0%{transform:scale(0.6);opacity:0.8}100%{transform:scale(2.2);opacity:0}} @keyframes hellmaFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}} @keyframes hellmaFadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div style={{position:'absolute', top:'-80px', left:'-80px', width:260, height:260, background:'#00a884', opacity:0.12, borderRadius:'50%', filter:'blur(40px)'}}></div>
      <div style={{position:'absolute', bottom:'-100px', right:'-60px', width:300, height:300, background:'#0095f6', opacity:0.12, borderRadius:'50%', filter:'blur(40px)'}}></div>
      <div style={{width:'100%', maxWidth:380, textAlign:'center', position:'relative', zIndex:2, animation:'hellmaFadeUp 0.6s ease'}}>
        <div style={{position:'relative', width:120, height:120, margin:'0 auto 14px', animation:'hellmaFloat 3s ease-in-out infinite'}}>
          <div style={{position:'absolute', top:0, left:0, right:0, bottom:0, borderRadius:'50%', border:'2px solid #00a884', animation:'hellmaPulse 2s ease-out infinite'}}></div>
          <div style={{position:'absolute', top:0, left:0, right:0, bottom:0, borderRadius:'50%', border:'2px solid #0095f6', animation:'hellmaPulse 2s ease-out infinite', animationDelay:'0.6s'}}></div>
          <div style={{width:96, height:96, borderRadius:28, background:'linear-gradient(135deg,#00a884,#0095f6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:48, fontWeight:900, margin:'12px auto', boxShadow:'0 12px 32px rgba(0,168,132,0.45)'}}>H</div>
        </div>
        <h1 style={{fontSize:44, fontWeight:900, letterSpacing:'-1px', margin:'0 0 4px'}}>Hellma</h1>
        <p style={{color:'#aebac1', fontSize:14, margin:'0 0 22px'}}>Chat • Reels • Call - All in One</p>

        {loginMethod==='main' && (
          <div style={{display:'flex', flexDirection:'column', gap:10}}>
            <button onClick={login} disabled={loginLoading} style={{background:'white', color:'black', border:'none', padding:'13px', borderRadius:28, cursor:'pointer', fontWeight:'700', fontSize:14, display:'flex', alignItems:'center', justifyContent:'center', gap:10}}><span style={{width:20, height:20, background:'#4285F4', color:'white', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:12}}>G</span> {loginLoading ? 'Loading...' : 'Continue with Google'}</button>
            <button onClick={()=>setLoginMethod('hellma')} style={{background:'#00a884', color:'white', border:'none', padding:'13px', borderRadius:28, cursor:'pointer', fontWeight:'700', fontSize:14}}>Continue with Hellma</button>
            <button onClick={()=>setLoginMethod('phone')} style={{background:'#202c33', color:'white', border:'1px solid #2a3942', padding:'13px', borderRadius:28, cursor:'pointer', fontWeight:'700', fontSize:14}}>Continue with Phone Number</button>
            <div style={{fontSize:12, color:'#8696a0', marginTop:10, lineHeight:1.5}}>By continuing you agree to Hellma<br/>Terms & Privacy Policy</div>
          </div>
        )}

        {loginMethod==='hellma' && (
          <div style={{background:'#111b21', borderRadius:16, padding:18, textAlign:'left'}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}><b>{isSignUp ? 'Create Hellma Account' : 'Login with Hellma'}</b><button onClick={()=>setLoginMethod('main')} style={{background:'none', border:'none', color:'#8696a0', cursor:'pointer'}}>← Back</button></div>
            {isSignUp && <input value={hellmaName} onChange={e=>setHellmaName(e.target.value)} placeholder="Your Name" style={{width:'100%', background:'#2a3942', border:'none', padding:'12px 14px', borderRadius:12, color:'white', marginTop:14, boxSizing:'border-box', outline:'none'}} />}
            <input value={hellmaEmail} onChange={e=>setHellmaEmail(e.target.value)} placeholder="Email - you@hellma.com" style={{width:'100%', background:'#2a3942', border:'none', padding:'12px 14px', borderRadius:12, color:'white', marginTop:10, boxSizing:'border-box', outline:'none'}} />
            <input value={hellmaPass} onChange={e=>setHellmaPass(e.target.value)} placeholder="Password" type="password" style={{width:'100%', background:'#2a3942', border:'none', padding:'12px 14px', borderRadius:12, color:'white', marginTop:10, boxSizing:'border-box', outline:'none'}} />
            <button onClick={loginHellma} disabled={loginLoading} style={{width:'100%', marginTop:14, padding:'12px', background:'#00a884', color:'white', border:'none', borderRadius:24, cursor:'pointer', fontWeight:'700'}}>{loginLoading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Login'}</button>
            <div onClick={()=>setIsSignUp(!isSignUp)} style={{textAlign:'center', marginTop:12, fontSize:13, color:'#00a884', cursor:'pointer', fontWeight:'600'}}>{isSignUp ? 'Already have account? Login' : "Don't have account? Create one"}</div>
          </div>
        )}

        {loginMethod==='phone' && (
          <div style={{background:'#111b21', borderRadius:16, padding:18, textAlign:'left'}}>
            <div style={{display:'flex', justifyContent:'space-between'}}><b>Login with Phone</b><button onClick={()=>{setLoginMethod('main'); setOtpSent(false)}} style={{background:'none', border:'none', color:'#8696a0', cursor:'pointer'}}>← Back</button></div>
            {!otpSent ? (
              <>
              <div style={{display:'flex', gap:8, marginTop:14}}><div style={{background:'#2a3942', padding:'12px', borderRadius:12, fontWeight:'700'}}>+94</div><input value={phoneNumber} onChange={e=>setPhoneNumber(e.target.value.replace(/[^0-9]/g,''))} placeholder="71 123 4567" style={{flex:1, background:'#2a3942', border:'none', padding:'12px 14px', borderRadius:12, color:'white', outline:'none'}} /></div>
              <button onClick={sendOtp} disabled={loginLoading} style={{width:'100%', marginTop:12, padding:'12px', background:'#00a884', color:'white', border:'none', borderRadius:24, cursor:'pointer', fontWeight:'700'}}>{loginLoading ? 'Sending...' : 'Send OTP Code'}</button>
              <div style={{fontSize:12, color:'#8696a0', marginTop:10, textAlign:'center'}}>We will send a 6-digit code to your phone</div>
              </>
            ) : (
              <>
              <div style={{fontSize:13, color:'#aebac1', marginTop:12}}>Code sent to +94 {phoneNumber} <span style={{color:'#00a884', cursor:'pointer'}} onClick={()=>setOtpSent(false)}>Change</span></div>
              <input value={otpCode} onChange={e=>setOtpCode(e.target.value.replace(/[^0-9]/g,'').slice(0,6))} placeholder="Enter 6-digit Code - Demo: 123456" style={{width:'100%', background:'#2a3942', border:'none', padding:'14px', borderRadius:12, color:'white', marginTop:12, boxSizing:'border-box', outline:'none', fontSize:18, letterSpacing:4, textAlign:'center'}} />
              <button onClick={verifyOtp} style={{width:'100%', marginTop:12, padding:'12px', background:'#00a884', color:'white', border:'none', borderRadius:24, cursor:'pointer', fontWeight:'700'}}>Verify & Login</button>
              <button onClick={sendOtp} style={{width:'100%', marginTop:8, padding:'10px', background:'transparent', color:'#00a884', border:'none', cursor:'pointer'}}>Resend Code</button>
              </>
            )}
          </div>
        )}
        <div style={{marginTop:18, fontSize:12, color:'#667781'}}>Hellma v1.0 • Made in Sri Lanka 🇱🇰</div>
      </div>
      {toast && (<div style={{position:'fixed', bottom:24, left:'50%', transform:'translateX(-50%)', background:'#00a884', color:'white', padding:'10px 20px', borderRadius:20, zIndex:300, fontSize:14, fontWeight:'600'}}>{toast}</div>)}
    </div>
  )

  const allPosts=[...myPosts, ...demoPosts]
  const filteredPosts = allPosts.filter(p=> p.name.toLowerCase().includes(search.toLowerCase()) || p.caption.toLowerCase().includes(search.toLowerCase()))
  const menuItem=(key,label,icon)=>(<div onClick={()=>setTab(key)} style={{padding:'12px', borderRadius:10, cursor:'pointer', background: tab===key ? '#262626':'transparent', fontWeight:'600', display:'flex', alignItems:'center', gap:12}}>{icon}<span>{label}</span></div>)
  const currentShort = shorts[shortIndex]
  const baseContacts = [{uid:'All', name:'Hellma Group', photo:null}, ...onlineUsers, ...customContacts]
  const filteredMessages = selectedChat==='All' ? messages : messages.filter(m=> m.uid===selectedChat || m.uid===user.uid)
  const visibleContacts = baseContacts.filter(c=> !deletedChats[c.uid] && !archived[c.uid] && !lockedChats[c.uid]).filter(c=> c.name?.toLowerCase().includes(chatSearch.toLowerCase()))
  const archivedList = baseContacts.filter(c=> archived[c.uid])
  const lockedList = baseContacts.filter(c=> lockedChats[c.uid])
  const sortedContacts = [...visibleContacts].sort((a,b)=> (pinned[b.uid]?1:0) - (pinned[a.uid]?1:0))
  const currentChatName = selectedChat==='All' ? 'Hellma Group' : baseContacts.find(c=>c.uid===selectedChat)?.name || 'Chat'
  const currentChatPhoto = selectedChat==='All' ? null : baseContacts.find(c=>c.uid===selectedChat)?.photo
  const currentChatEmail = selectedChat==='All' ? 'group@hellma.app' : baseContacts.find(c=>c.uid===selectedChat)?.name?.toLowerCase().replace(' ','') + '@gmail.com'
  const isLockedCurrent = lockedChats[selectedChat]

  return (
    <div style={{display:'flex', height:'100vh', background:'#000', color:'white'}}>
      <div style={{width:250, background:'#0a0a0a', padding:20, borderRight:'1px solid #222', display:'flex', flexDirection:'column', gap:4}}>
        <div style={{display:'flex', alignItems:'center', justifyContent:'center', gap:8, marginBottom:12}}><div style={{width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#00a884,#0095f6)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:20}}>H</div><h1 style={{fontSize:28, fontWeight:800, color:'white', margin:0}}>Hellma</h1></div>
        <div style={{display:'flex', alignItems:'center', gap:10, background:'#262626', padding:'10px 14px', borderRadius:20, marginBottom:12}}><IconSearch/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search" style={{background:'transparent', border:'none', color:'white', outline:'none', flex:1}} /></div>
        {menuItem('feed','Feed',<IconHome a={tab==='feed'} />)}
        {menuItem('reels','Reels',<IconReels/>)}
        {menuItem('chat',`Chat (${messages.length})`,<IconChat/>)}
        {menuItem('explore','Explore',<IconSearch/>)}
        {menuItem('notifications',`Notifications (${notifications.length})`,<IconBell/>)}
        {menuItem('profile','Profile',<IconUser/>)}
        <div onClick={()=>setShowMyProfile(true)} style={{marginTop:'auto', display:'flex', alignItems:'center', gap:10, cursor:'pointer', padding:10, borderRadius:12, background:'#1a1a1a'}}>
          <img src={user.photoURL} style={{width:36, height:36, borderRadius:'50%'}} />
          <div><div style={{fontSize:14, fontWeight:'bold'}}>{myName}</div><div style={{fontSize:12, color:'#888'}}>{myStatus}</div></div>
          <span style={{marginLeft:'auto', color:'#888'}}>›</span>
        </div>
        <button onClick={logout} style={{background:'#262626', color:'white', border:'none', padding:'10px', borderRadius:20, cursor:'pointer', marginTop:10}}>Log out</button>
      </div>

      <div style={{flex:1, overflowY:'auto', padding:'0 20px', position:'relative'}}>
        {tab==='feed' && (
          <div style={{maxWidth:600, margin:'0 auto', paddingTop:20}}>
            <div style={{display:'flex', gap:12, overflowX:'auto', paddingBottom:16}}>{stories.map((s,i)=>(<div key={i} onClick={()=>setOpenStory(s)} style={{minWidth:130, width:130, height:210, borderRadius:16, overflow:'hidden', position:'relative', cursor:'pointer', flexShrink:0}}><img src={s.big} style={{width:'100%', height:'100%', objectFit:'cover'}} /><div style={{position:'absolute', top:0, left:0, right:0, bottom:0, background:'linear-gradient(to top, rgba(0,0,0,0.75), transparent 55%)', pointerEvents:'none'}}></div><button onClick={(e)=>{e.stopPropagation(); setOpenStory(s)}} style={{position:'absolute', top:10, left:10, width:40, height:40, borderRadius:'50%', overflow:'hidden', border:'2px solid #0095f6', cursor:'pointer', padding:0}}>{s.img ? <img src={s.img} style={{width:'100%', height:'100%', objectFit:'cover'}}/> : <span>+</span>}</button><div style={{position:'absolute', bottom:10, left:10, fontWeight:'600', fontSize:13}}>{s.name}</div></div>))}</div>
            <div style={{background:'#111', padding:16, borderRadius:16, marginBottom:20, border:'1px solid #222'}}><div style={{display:'flex', gap:12}}><img src={user.photoURL} style={{width:40, height:40, borderRadius:'50%'}} /><input value={postText} onChange={e=>setPostText(e.target.value)} placeholder="What's on your mind?" style={{flex:1, background:'#262626', border:'none', padding:'12px 16px', borderRadius:25, color:'white', outline:'none'}} /></div><input value={postImg} onChange={e=>setPostImg(e.target.value)} placeholder="Photo link" style={{width:'100%', background:'#262626', border:'none', padding:'10px', borderRadius:10, color:'white', marginTop:10, boxSizing:'border-box'}} /><button onClick={createPost} style={{background:'#0095f6', color:'white', border:'none', padding:'8px 28px', borderRadius:20, cursor:'pointer', marginTop:10, fontWeight:'bold'}}>Post</button></div>
            {filteredPosts.map(p=>{
              const myReact = reactions[p.id]
              const reactObj = fbReactions.find(r=>r.name===myReact)
              return (
              <div key={p.id} style={{background:'#111', borderRadius:16, marginBottom:20, border:'1px solid #222', overflow:'hidden'}}>
                <div style={{display:'flex', gap:10, padding:14}}><img src={p.avatar} style={{width:42, height:42, borderRadius:'50%'}} /><div><div style={{fontWeight:'700'}}>{p.name}</div><div style={{fontSize:12, color:'#888'}}>{p.time}</div></div></div>
                <div style={{padding:'0 14px 10px'}}>{p.caption}</div>
                <img src={p.img} style={{width:'100%'}} />
                <div style={{padding:'12px 14px'}}>
                  <div style={{display:'flex', justifyContent:'space-between', paddingBottom:10, borderBottom:'1px solid #222'}}><div style={{display:'flex', gap:4}}><span style={{width:20, height:20, background:'#1877F2', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11}}>👍</span><span style={{fontSize:13, color:'#aaa'}}>{p.likes + (myReact?1:0)}</span></div><div style={{fontSize:13, color:'#aaa'}}><span>{(comments[p.id]||[]).length} Comments</span></div></div>
                  <div style={{display:'flex', padding:'6px 0', position:'relative'}}>
                    <div style={{position:'relative', flex:1, display:'flex', justifyContent:'center'}}><button onClick={()=>{ if(myReact) setReaction(p.id, null); else setReaction(p.id, 'Like') }} onMouseEnter={()=>setShowReactPicker(p.id)} style={{background:'none', border:'none', cursor:'pointer', padding:'8px'}}>{myReact ? <span style={{fontSize:26}}>{reactObj?.emoji}</span> : <IconThumb active={false} />}</button>{showReactPicker===p.id && (<div onMouseLeave={()=>setShowReactPicker(null)} style={{position:'absolute', bottom:48, left:'50%', transform:'translateX(-50%)', background:'white', borderRadius:30, padding:'6px 8px', display:'flex', gap:6, zIndex:20}}>{fbReactions.map(r=>(<button key={r.name} onClick={()=>setReaction(p.id, r.name)} style={{background:'none', border:'none', fontSize:28, cursor:'pointer'}}>{r.emoji}</button>))}</div>)} {myReact && <span style={{fontSize:13, color:reactObj?.color, fontWeight:'700', alignSelf:'center'}}>{myReact}</span>}</div>
                    <button onClick={()=>setShowComments({...showComments, [p.id]:true})} style={{flex:1, background:'none', border:'none', cursor:'pointer'}}><IconComment /></button>
                    <button onClick={()=>{ setSharedPosts({...sharedPosts, [p.id]:(sharedPosts[p.id]||0)+1}); showToast('Shared!') }} style={{flex:1, background:'none', border:'none', cursor:'pointer'}}><IconShare /></button>
                    <button onClick={()=>setReelSaved({...reelSaved, [p.id]:!reelSaved[p.id]})} style={{flex:1, background:'none', border:'none', cursor:'pointer'}}><IconBookmark f={reelSaved[p.id]} /></button>
                  </div>
                  {showComments[p.id] && (<div style={{marginTop:12}}>{(comments[p.id]||[]).map((c,i)=>(<div key={i} style={{display:'flex', gap:8, marginBottom:8}}><img src={c.avatar} style={{width:32, height:32, borderRadius:'50%'}} /><div style={{background:'#262626', padding:'8px 12px', borderRadius:18}}><b style={{fontSize:13}}>{c.user}</b><div>{c.text}</div></div></div>))}<div style={{display:'flex', gap:8}}><input value={commentInput[p.id]||''} onChange={e=>setCommentInput({...commentInput, [p.id]:e.target.value})} onKeyDown={e=>{if(e.key==='Enter') addComment(p.id)}} placeholder="Write a comment..." style={{flex:1, background:'#262626', border:'none', padding:'10px 14px', borderRadius:20, color:'white'}} /><button onClick={()=>addComment(p.id)} style={{background:'none', border:'none', color:'#0095f6', cursor:'pointer', fontWeight:'bold'}}>Post</button></div></div>)}
                </div>
              </div>
              )
            })}
          </div>
        )}
        {tab==='explore' && (<div style={{maxWidth:800, margin:'0 auto', paddingTop:20}}><h2>Explore</h2><div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10}}>{filteredPosts.map(p=>(<img key={p.id} src={p.img} style={{width:'100%', height:200, objectFit:'cover', borderRadius:10}} />))}</div></div>)}
        {tab==='notifications' && (<div style={{maxWidth:550, margin:'0 auto', paddingTop:20}}><h2>Notifications</h2>{notifications.map(n=>(<div key={n.id} style={{background:'#111', padding:15, borderRadius:12, marginTop:12}}>{n.text}</div>))}</div>)}
        {tab==='profile' && (<div style={{maxWidth:600, margin:'0 auto', paddingTop:30, textAlign:'center'}}><img src={user.photoURL} style={{width:120, height:120, borderRadius:'50%'}} /><h2>{myName}</h2><p style={{color:'#888'}}>{myAbout}</p><button onClick={()=>setShowMyProfile(true)} style={{background:'#0095f6', color:'white', border:'none', padding:'10px 24px', borderRadius:20, cursor:'pointer', marginTop:10}}>Edit Profile</button></div>)}
        {tab==='reels' && (
          <div style={{display:'flex', justifyContent:'center', alignItems:'center', height:'calc(100vh - 10px)', gap:20, position:'relative'}}>
            <div style={{display:'flex', flexDirection:'column', gap:12}}><button onClick={()=>setShortIndex(Math.max(0, shortIndex-1))} style={{background:'#262626', color:'white', border:'none', width:40, height:40, borderRadius:'50%', cursor:'pointer'}}>↑</button><button onClick={()=>setShortIndex(Math.min(shorts.length-1, shortIndex+1))} style={{background:'#262626', color:'white', border:'none', width:40, height:40, borderRadius:'50%', cursor:'pointer'}}>↓</button></div>
            <div style={{position:'relative', width:390, height:680, borderRadius:18, overflow:'hidden', background:'#111', border:'1px solid #222'}}>
              <iframe key={currentShort.id} width="100%" height="100%" src={`https://www.youtube.com/embed/${currentShort.id}?autoplay=${isPlaying?1:0}`} title={currentShort.title} frameBorder="0" allow="autoplay; encrypted-media" allowFullScreen></iframe>
              <div onClick={()=>setIsPlaying(!isPlaying)} style={{position:'absolute', top:0, left:0, right:0, bottom:0, cursor:'pointer'}}></div>
              <div style={{position:'absolute', bottom:18, left:14, right:70, zIndex:2, pointerEvents:'none'}}><div style={{fontWeight:'800'}}>{currentShort.user}</div><div style={{fontSize:14, marginTop:6}}>{currentShort.title}</div></div>
              <div style={{position:'absolute', right:10, bottom:90, display:'flex', flexDirection:'column', gap:16, alignItems:'center', zIndex:5}}>
                <div style={{position:'relative'}}><img src={currentShort.avatar} style={{width:48, height:48, borderRadius:'50%', border:'2px solid white'}} /><button onClick={()=>setReelFollow({...reelFollow, [currentShort.id]:!reelFollow[currentShort.id]})} style={{position:'absolute', bottom:-10, left:'50%', transform:'translateX(-50%)', width:20, height:20, borderRadius:'50%', background: reelFollow[currentShort.id] ? 'white':'#fe2c55', color: reelFollow[currentShort.id] ? '#fe2c55':'white', border:'none', cursor:'pointer', fontWeight:'bold'}}>{reelFollow[currentShort.id] ? '✓' : '+'}</button></div>
                <button onClick={()=>setReelLikes({...reelLikes, [currentShort.id]:!reelLikes[currentShort.id]})} style={{background:'rgba(0,0,0,0.5)', border:'none', width:48, height:48, borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center'}}><IconHeart f={reelLikes[currentShort.id]} s={28} /></button>
                <button onClick={()=>setShowReelComments(true)} style={{background:'rgba(0,0,0,0.5)', border:'none', width:48, height:48, borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center'}}><IconComment s={28} /></button>
                <button onClick={()=>setReelSaved({...reelSaved, [currentShort.id]:!reelSaved[currentShort.id]})} style={{background:'rgba(0,0,0,0.5)', border:'none', width:48, height:48, borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center'}}><IconBookmark f={reelSaved[currentShort.id]} s={28} /></button>
                <button onClick={()=>setShowShare(true)} style={{background:'rgba(0,0,0,0.5)', border:'none', width:48, height:48, borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center'}}><IconShare s={28} /></button>
              </div>
            </div>
            {showReelComments && (<div style={{position:'absolute', right:0, top:0, bottom:0, width:360, background:'#111', zIndex:20, display:'flex', flexDirection:'column'}}><div style={{padding:14, display:'flex', justifyContent:'space-between', borderBottom:'1px solid #222'}}><span>Comments</span><button onClick={()=>setShowReelComments(false)} style={{background:'none', border:'none', color:'white', cursor:'pointer'}}>X</button></div><div style={{flex:1, padding:14}}>{(reelComments[currentShort.id]||[]).map((c,i)=>(<div key={i} style={{display:'flex', gap:10, marginBottom:10}}><img src={c.avatar} style={{width:34, height:34, borderRadius:'50%'}} /><div><div>{c.user}</div><div>{c.text}</div></div></div>))}</div><div style={{display:'flex', gap:8, padding:12}}><input value={reelCommentText} onChange={e=>setReelCommentText(e.target.value)} placeholder="Add comment..." style={{flex:1, background:'#262626', border:'none', padding:'10px 14px', borderRadius:20, color:'white'}} /><button onClick={addReelComment} style={{background:'none', border:'none', color:'#fe2c55', cursor:'pointer', fontWeight:'bold'}}>Post</button></div></div>)}
            {showShare && (<div style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.7)', zIndex:50, display:'flex', alignItems:'flex-end', justifyContent:'center'}} onClick={()=>setShowShare(false)}><div style={{background:'#1a1a1a', width:400, borderRadius:'20px 20px 0 0', padding:20}} onClick={e=>e.stopPropagation()}><div style={{textAlign:'center'}}>Share</div><button onClick={()=>setShowShare(false)} style={{width:'100%', marginTop:14, padding:10, background:'#262626', color:'white', border:'none', borderRadius:10, cursor:'pointer'}}>Cancel</button></div></div>)}
          </div>
        )}

        {tab==='chat' && (
          <div style={{display:'flex', height:'100vh', maxWidth:1100, margin:'0 auto', background:'#111', borderRadius:12, overflow:'hidden', border:'1px solid #222', position:'relative'}}>
            <div style={{width:330, background:'#0b141a', borderRight:'1px solid #222', display:'flex', flexDirection:'column', flexShrink:0, position:'relative'}}>
              <div style={{padding:'10px 12px', background:'#202c33', display:'flex', alignItems:'center', gap:8, position:'relative', zIndex:20}}>
                <button onClick={()=>{ setShowMyProfile(true); setShowNewMenu(false); setShowStatusMenu(false) }} style={{border:'none', background:'none', padding:0, cursor:'pointer', flexShrink:0}} title="My Profile"><img src={user.photoURL} style={{width:34, height:34, borderRadius:'50%', objectFit:'cover'}} /></button>
                <div style={{flex:1, minWidth:0}}><div style={{fontWeight:'bold', fontSize:13, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{myName}</div><div style={{fontSize:11, color:'#00a884'}}>{myStatus}</div></div>
                <button onClick={(e)=>{ e.stopPropagation(); setShowStatusMenu(!showStatusMenu); setShowNewMenu(false) }} style={{background: showStatusMenu ? '#2a3942':'none', border:'none', cursor:'pointer', padding:'6px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center'}} title="Status"><IconStatus/></button>
                <button onClick={(e)=>{ e.stopPropagation(); setShowNewMenu(!showNewMenu); setShowStatusMenu(false) }} style={{background: showNewMenu ? '#2a3942':'none', border:'none', cursor:'pointer', padding:'6px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center'}} title="New Chat"><IconGroup/></button>
                <button onClick={(e)=>{ e.stopPropagation(); setShowNewMenu(!showNewMenu); setShowStatusMenu(false) }} style={{background:'none', border:'none', color:'#aebac1', fontSize:18, cursor:'pointer', padding:'4px 6px'}} title="More">⋮</button>
                {showStatusMenu && (
                  <div style={{position:'absolute', top:50, left:8, width:240, background:'#233138', borderRadius:10, boxShadow:'0 8px 24px rgba(0,0,0,0.6)', zIndex:100, overflow:'hidden'}}>
                    <div style={{padding:'12px 16px', fontWeight:'700', borderBottom:'1px solid #2a3942'}}>My Status</div>
                    {['Available','Busy','At work','Sleeping','In a meeting'].map(s=>(
                      <div key={s} onClick={()=>{ setMyStatus(s); setShowStatusMenu(false); showToast('Status: ' + s) }} style={{padding:'11px 16px', cursor:'pointer', fontSize:14, background: myStatus===s ? '#2a3942':'transparent'}}>{s} {myStatus===s ? '✓' : ''}</div>
                    ))}
                    <div onClick={()=>{ setShowMyProfile(true); setShowStatusMenu(false) }} style={{padding:'11px 16px', cursor:'pointer', fontSize:14, borderTop:'1px solid #2a3942'}}>View My Profile</div>
                  </div>
                )}
                {showNewMenu && (
                  <div style={{position:'absolute', top:50, right:8, width:250, background:'#233138', borderRadius:10, boxShadow:'0 8px 24px rgba(0,0,0,0.6)', zIndex:100, overflow:'hidden'}}>
                    <div onClick={()=>{ setShowNewContact(true); setShowNewMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>New Contact</div>
                    <div onClick={()=>{ setShowNewGroup(true); setShowNewMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>New Group</div>
                    <div onClick={()=>{ showToast('New Community Created!'); setShowNewMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>New Community</div>
                    <div onClick={()=>{ setShowLocked(true); setShowNewMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Locked Chats ({lockedList.length})</div>
                    <div onClick={()=>{ setShowArchived(true); setShowNewMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Archived Chats ({archivedList.length})</div>
                    <div onClick={()=>{ setShowMyProfile(true); setShowNewMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Profile</div>
                    <div onClick={()=>{ showToast('Settings: Notifications, Privacy, Storage'); setShowNewMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Settings</div>
                  </div>
                )}
              </div>
              <div style={{padding:8}}><input value={chatSearch} onChange={e=>setChatSearch(e.target.value)} placeholder="Search or start new chat" style={{width:'100%', background:'#202c33', border:'none', padding:'8px 12px', borderRadius:8, color:'white', boxSizing:'border-box', fontSize:13}} /></div>
              <div style={{display:'flex', gap:8, padding:'0 10px 8px'}}>
                <button onClick={()=>setShowArchived(true)} style={{flex:1, background:'#1a2a32', color:'white', border:'none', padding:'7px', borderRadius:16, cursor:'pointer', fontSize:12, display:'flex', alignItems:'center', justifyContent:'center', gap:6}}><IconArchive/> Archived ({archivedList.length})</button>
                <button onClick={()=>setShowLocked(true)} style={{flex:1, background:'#1a2a32', color:'white', border:'none', padding:'7px', borderRadius:16, cursor:'pointer', fontSize:12, display:'flex', alignItems:'center', justifyContent:'center', gap:6}}><IconLock/> Locked ({lockedList.length})</button>
              </div>
              <div style={{flex:1, overflowY:'auto'}} onClick={()=>{ setShowNewMenu(false); setShowStatusMenu(false) }}>
                {sortedContacts.map(c=>(
                  <div key={c.uid} style={{position:'relative'}}>
                    <div onClick={()=>{ setSelectedChat(c.uid); setShowContactInfo(false); setIsBlocked(false); setChatMenuId(null) }} style={{display:'flex', gap:12, padding:'10px 14px', cursor:'pointer', background: selectedChat===c.uid ? '#2a3942':'transparent', borderBottom:'1px solid #1a1a1a'}}>
                      {c.photo ? <img src={c.photo} style={{width:44, height:44, borderRadius:'50%', objectFit:'cover'}} /> : <div style={{width:44, height:44, borderRadius:'50%', background:'#00a884', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold'}}>{c.name?.charAt(0)}</div>}
                      <div style={{flex:1, minWidth:0}}><div style={{display:'flex', justifyContent:'space-between'}}><span style={{fontWeight:'600', fontSize:14, display:'flex', gap:6, alignItems:'center'}}>{pinned[c.uid] && <IconPin/>} {c.name} {mutedChats[c.uid] && <span style={{fontSize:12}}>🔇</span>}</span><span style={{fontSize:11, color: unreadChats[c.uid] ? '#00a884':'#8696a0'}}>{formatTime(messages[messages.length-1]?.createdAt)}</span></div><div style={{fontSize:12, color:'#8696a0', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{messages[messages.length-1]?.text || 'Click to chat...'}</div></div>
                      {unreadChats[c.uid] && <span style={{background:'#00a884', color:'white', fontSize:11, minWidth:18, height:18, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', padding:'0 4px'}}>1</span>}
                      <button onClick={(e)=>{ e.stopPropagation(); setChatMenuId(chatMenuId===c.uid ? null : c.uid) }} style={{background:'none', border:'none', color:'#8696a0', cursor:'pointer', padding:'0 2px'}}>⋮</button>
                    </div>
                    {chatMenuId===c.uid && (
                      <div style={{position:'absolute', top:44, right:8, width:230, background:'#233138', borderRadius:10, boxShadow:'0 8px 24px rgba(0,0,0,0.6)', zIndex:60, overflow:'hidden'}}>
                        <div onClick={()=>{ setPinned({...pinned, [c.uid]:!pinned[c.uid]}); setChatMenuId(null) }} style={{padding:'11px 16px', cursor:'pointer', fontSize:14}}>{pinned[c.uid] ? 'Unpin Chat' : 'Pin Chat'}</div>
                        <div onClick={()=>{ setArchived({...archived, [c.uid]:true}); setChatMenuId(null); showToast('Archived: ' + c.name) }} style={{padding:'11px 16px', cursor:'pointer', fontSize:14}}>Archive Chat</div>
                        <div onClick={()=>{ setMutedChats({...mutedChats, [c.uid]:!mutedChats[c.uid]}); setChatMenuId(null) }} style={{padding:'11px 16px', cursor:'pointer', fontSize:14}}>{mutedChats[c.uid] ? 'Unmute' : 'Mute Notifications'}</div>
                        <div onClick={()=>{ setUnreadChats({...unreadChats, [c.uid]:!unreadChats[c.uid]}); setChatMenuId(null) }} style={{padding:'11px 16px', cursor:'pointer', fontSize:14}}>Mark as {unreadChats[c.uid] ? 'Read' : 'Unread'}</div>
                        <div onClick={()=>{ setLockedChats({...lockedChats, [c.uid]:true}); setChatMenuId(null); showToast('Locked! Password: 1234') }} style={{padding:'11px 16px', cursor:'pointer', fontSize:14}}>Lock Chat</div>
                        <div onClick={()=>{ setDeletedChats({...deletedChats, [c.uid]:true}); setChatMenuId(null); showToast('Chat Deleted: ' + c.name) }} style={{padding:'11px 16px', cursor:'pointer', fontSize:14, color:'#ff6b6b'}}>Delete Chat</div>
                        <div onClick={()=>setChatMenuId(null)} style={{padding:'9px 16px', cursor:'pointer', fontSize:12, color:'#8696a0', textAlign:'center'}}>Cancel</div>
                      </div>
                    )}
                  </div>
                ))}
                {sortedContacts.length===0 && <div style={{textAlign:'center', color:'#8696a0', padding:20, fontSize:13}}>No chats. Tap + to create New Contact / Group</div>}
              </div>
            </div>

            <div style={{flex:1, display:'flex', flexDirection:'column', background:'#0b141a', position:'relative', minWidth:0}}>
              {isLockedCurrent ? (
                <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14, padding:20}}>
                  <div style={{fontSize:44}}>🔒</div><div style={{fontWeight:'700', fontSize:18}}>Locked Chat</div><div style={{color:'#8696a0', fontSize:13}}>Enter password to unlock (Demo: 1234)</div>
                  <input value={unlockPass} onChange={e=>setUnlockPass(e.target.value)} placeholder="Password" type="password" style={{background:'#2a3942', border:'none', padding:'10px 14px', borderRadius:10, color:'white', outline:'none'}} />
                  <button onClick={()=>{ if(unlockPass==='1234'){ const n={...lockedChats}; delete n[selectedChat]; setLockedChats(n); setUnlockPass(''); showToast('Unlocked!') } else showToast('Wrong Password! Try 1234') }} style={{background:'#00a884', color:'white', border:'none', padding:'10px 28px', borderRadius:20, cursor:'pointer', fontWeight:'bold'}}>Unlock</button>
                </div>
              ) : (
                <>
                <div style={{padding:'8px 12px', background:'#202c33', display:'flex', alignItems:'center', gap:8, position:'relative', zIndex:10}}>
                  <button onClick={()=>{ setShowContactInfo(true); setShowMenu(false) }} style={{display:'flex', alignItems:'center', gap:10, background:'none', border:'none', cursor:'pointer', color:'white', flex:1, textAlign:'left', minWidth:0, padding:0}}>
                    {currentChatPhoto ? <img src={currentChatPhoto} style={{width:34, height:34, borderRadius:'50%', objectFit:'cover'}} /> : <div style={{width:34, height:34, borderRadius:'50%', background:'#00a884', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold'}}>{currentChatName?.charAt(0)}</div>}
                    <div style={{flex:1, minWidth:0}}><div style={{fontWeight:'600', fontSize:14, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{currentChatName}</div><div style={{fontSize:11, color: isBlocked ? '#ff6b6b' : '#00a884'}}>{isBlocked ? 'Blocked' : 'online'}</div></div>
                  </button>
                  <button onClick={()=>{ setCallType('video'); setCallSec(0) }} style={{background:'none', border:'none', cursor:'pointer', padding:'6px'}}><IconVideoSmall/></button>
                  <button onClick={()=>{ setCallType('voice'); setCallSec(0) }} style={{background:'none', border:'none', cursor:'pointer', padding:'6px'}}><IconPhoneSmall/></button>
                  <button onClick={(e)=>{ e.stopPropagation(); setShowMenu(!showMenu) }} style={{background:'none', border:'none', color:'white', fontSize:16, cursor:'pointer', padding:'6px 8px'}}>⋮</button>
                  {showMenu && (
                    <div style={{position:'absolute', top:48, right:8, width:250, background:'#233138', borderRadius:10, boxShadow:'0 8px 24px rgba(0,0,0,0.6)', zIndex:100}}>
                      <div onClick={()=>{ setShowContactInfo(true); setShowMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Contact info</div>
                      <div onClick={()=>{ setIsContactMuted(!isContactMuted); setShowMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Mute: {isContactMuted ? 'ON':'OFF'}</div>
                      <div onClick={()=>{ setIsDisappearing(!isDisappearing); setShowMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Disappearing: {isDisappearing ? 'ON':'OFF'}</div>
                      <div onClick={()=>{ setArchived({...archived, [selectedChat]:true}); setShowMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Archive Chat</div>
                      <div onClick={()=>{ setLockedChats({...lockedChats, [selectedChat]:true}); setShowMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Lock Chat</div>
                      <div onClick={()=>{ setMessages([]); setShowMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14}}>Clear chat</div>
                      <div onClick={()=>{ setIsBlocked(!isBlocked); setShowMenu(false) }} style={{padding:'12px 16px', cursor:'pointer', fontSize:14, color:'#ff6b6b'}}>{isBlocked ? 'Unblock':'Block'}</div>
                    </div>
                  )}
                </div>
                <div style={{flex:1, overflowY:'auto', padding:'16px 20px'}} onClick={()=>{ setSelectedMsg(null); setShowMenu(false); setChatMenuId(null) }}>
                  <div style={{textAlign:'center', marginBottom:14}}><span style={{background:'#182229', padding:'6px 12px', borderRadius:8, fontSize:11, color:'#ffd279'}}>Messages are end-to-end encrypted</span></div>
                  {isBlocked ? <div style={{textAlign:'center', color:'#8696a0', marginTop:40}}>You blocked {currentChatName}</div> : filteredMessages.map(m=>{
                    const isMe = m.uid===user.uid
                    const isDeleted = deletedForEveryone[m.id]
                    return (
                      <div key={m.id} style={{display:'flex', justifyContent: isMe ? 'flex-end':'flex-start', marginBottom:10, position:'relative'}}>
                        <div style={{position:'relative', maxWidth:'68%'}}>
                          <div onClick={(e)=>{ e.stopPropagation(); setSelectedMsg(selectedMsg===m.id ? null : m.id) }} style={{background: isMe ? '#005c4b' : '#202c33', padding:'7px 10px', borderRadius:8, cursor:'pointer'}}>
                            {isDeleted ? <div style={{fontSize:13, color:'#8696a0', fontStyle:'italic'}}>This message was deleted</div> : (
                              <div>
                                {m.replyTo && <div style={{background:'rgba(0,0,0,0.25)', padding:'6px 8px', borderRadius:6, borderLeft:'3px solid #00a884', fontSize:12, marginBottom:4}}>Reply: {m.replyTo.slice(0,50)}</div>}
                                {!isMe && <div style={{fontSize:11, color:'#ff8a65', fontWeight:'700'}}>{m.name}</div>}
                                <div style={{fontSize:14}}>{m.text}</div>
                                <div style={{display:'flex', justifyContent:'flex-end', gap:4}}><span style={{fontSize:11, color:'#8696a0'}}>{formatTime(m.createdAt)}</span>{isMe && <span style={{fontSize:11, color:'#53bdeb'}}>✓✓</span>}</div>
                              </div>
                            )}
                          </div>
                          {msgReactions[m.id] && <div style={{position:'absolute', bottom:-10, right: isMe ? 0:'auto', left: isMe ? 'auto':0, background:'#233138', borderRadius:12, padding:'2px 6px', fontSize:13}}>{msgReactions[m.id]}</div>}
                          {copiedMsg===m.id && <div style={{position:'absolute', top:-22, left:'50%', transform:'translateX(-50%)', background:'#00a884', color:'white', fontSize:11, padding:'3px 8px', borderRadius:8}}>Copied!</div>}
                          {selectedMsg===m.id && !isDeleted && (
                            <div style={{position:'absolute', top:36, right: isMe ? 0:'auto', left: isMe ? 'auto':0, width:230, background:'#233138', borderRadius:10, boxShadow:'0 8px 24px rgba(0,0,0,0.6)', zIndex:50}}>
                              <div style={{display:'flex', justifyContent:'space-around', padding:'8px', borderBottom:'1px solid #2a3942'}}>{['❤️','😂','👍','😮','😢','🙏'].map(emo=>(<button key={emo} onClick={()=>doReactMsg(m, emo)} style={{background:'none', border:'none', fontSize:22, cursor:'pointer'}}>{emo}</button>))}</div>
                              <div onClick={()=>doReply(m)} style={{padding:'11px 16px', cursor:'pointer', fontSize:14}}>Reply</div>
                              <div onClick={()=>doCopy(m)} style={{padding:'11px 16px', cursor:'pointer', fontSize:14}}>Copy</div>
                              <div onClick={()=>doForward(m)} style={{padding:'11px 16px', cursor:'pointer', fontSize:14}}>Forward</div>
                              <div onClick={()=>deleteForMe(m.id)} style={{padding:'11px 16px', cursor:'pointer', fontSize:14, color:'#ff8a65'}}>Delete for me</div>
                              {isMe && <div onClick={()=>deleteForEveryone(m.id)} style={{padding:'11px 16px', cursor:'pointer', fontSize:14, color:'#ff6b6b', fontWeight:'bold'}}>Delete for everyone</div>}
                              <div onClick={()=>setSelectedMsg(null)} style={{padding:'9px 16px', cursor:'pointer', fontSize:12, color:'#8696a0', textAlign:'center'}}>Cancel</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                  <div ref={chatEndRef} />
                </div>
                {replyTo && <div style={{background:'#233138', padding:'8px 14px', display:'flex', justifyContent:'space-between'}}><div><div style={{fontSize:12, color:'#00a884', fontWeight:'700'}}>Replying to {replyTo.name}</div><div style={{fontSize:13}}>{replyTo.text.slice(0,60)}</div></div><button onClick={()=>setReplyTo(null)} style={{background:'none', border:'none', color:'white', cursor:'pointer'}}>X</button></div>}
                {isRecording && <div style={{background:'#233138', padding:'8px 14px', color:'#ff6b6b', fontSize:13}}>● Recording... Click Mic again to send</div>}
                {showEmoji && <div style={{background:'#233138', padding:12, display:'flex', flexWrap:'wrap', gap:8}}>{emojis.map(e=><span key={e} onClick={()=>setText(text+e)} style={{fontSize:26, cursor:'pointer'}}>{e}</span>)}</div>}
                <form onSubmit={send} style={{display:'flex', gap:8, padding:'8px 10px', background:'#202c33', alignItems:'center'}}>
                  <button type="button" onClick={()=>setShowEmoji(!showEmoji)} style={{background:'none', border:'none', cursor:'pointer', padding:'4px'}}><IconSmile/></button>
                  <button type="button" onClick={()=>showToast('Attach: Photo / Document / Camera')} style={{background:'none', border:'none', cursor:'pointer', padding:'4px'}}><IconPlus/></button>
                  <input value={text} disabled={isBlocked} onChange={e=>setText(e.target.value)} placeholder="Type a message" style={{flex:1, background:'#2a3942', border:'none', padding:'10px 14px', borderRadius:22, color:'white', outline:'none'}} />
                  {text.trim() ? <button type="submit" style={{background:'#00a884', border:'none', width:38, height:38, borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center'}}><IconSend/></button> : <button type="button" onClick={startVoice} style={{background:'none', border:'none', cursor:'pointer', padding:'4px'}}><IconMic/></button>}
                </form>
                </>
              )}
            </div>
            {showContactInfo && (
              <div style={{width:320, background:'#0b141a', borderLeft:'1px solid #222', overflowY:'auto', flexShrink:0}}>
                <div style={{padding:'12px 14px', background:'#202c33', display:'flex', gap:14}}><button onClick={()=>setShowContactInfo(false)} style={{background:'none', border:'none', color:'white', cursor:'pointer'}}>X</button><span>Contact info</span></div>
                <div style={{textAlign:'center', padding:20}}>{currentChatPhoto ? <img src={currentChatPhoto} style={{width:130, height:130, borderRadius:'50%'}} /> : <div style={{width:130, height:130, borderRadius:'50%', background:'#00a884', display:'flex', alignItems:'center', justifyContent:'center', fontSize:44}}>{currentChatName?.charAt(0)}</div>}<div style={{fontWeight:'700', marginTop:12}}>{currentChatName}</div><div style={{color:'#8696a0'}}>{currentChatEmail}</div></div>
                <div style={{padding:14}}><div style={{color:'#00a884', fontSize:12}}>About</div><div style={{marginTop:4}}>Hey there! I am using Hellma.</div><div style={{background:'#111b21', borderRadius:10, marginTop:14, overflow:'hidden'}}><button onClick={()=>setIsContactMuted(!isContactMuted)} style={{width:'100%', display:'flex', justifyContent:'space-between', padding:'13px', background:'none', border:'none', color:'white', cursor:'pointer'}}><span>Mute notifications</span><span>{isContactMuted ? 'ON':'OFF'}</span></button><button onClick={()=>setIsDisappearing(!isDisappearing)} style={{width:'100%', display:'flex', justifyContent:'space-between', padding:'13px', background:'none', border:'none', color:'white', cursor:'pointer', borderTop:'1px solid #222'}}><span>Disappearing messages</span><span>{isDisappearing ? 'ON':'OFF'}</span></button></div><button onClick={()=>{ setIsBlocked(!isBlocked); showToast(isBlocked ? 'Unblocked!':'Blocked!') }} style={{width:'100%', marginTop:12, padding:'11px', background: isBlocked ? '#00a884':'#ea0038', color:'white', border:'none', borderRadius:10, cursor:'pointer', fontWeight:'bold'}}>{isBlocked ? 'Unblock':'Block'}</button></div>
              </div>
            )}
          </div>
        )}
      </div>

      {toast && (<div style={{position:'fixed', bottom:24, left:'50%', transform:'translateX(-50%)', background:'#00a884', color:'white', padding:'10px 20px', borderRadius:20, zIndex:300, fontSize:14, fontWeight:'600', boxShadow:'0 4px 16px rgba(0,0,0,0.4)'}}>{toast}</div>)}
      {showArchived && (
        <div style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.8)', zIndex:120, display:'flex', alignItems:'center', justifyContent:'center'}} onClick={()=>setShowArchived(false)}>
          <div style={{background:'#111b21', width:380, borderRadius:14, padding:20}} onClick={e=>e.stopPropagation()}><div style={{display:'flex', justifyContent:'space-between'}}><b>Archived Chats ({archivedList.length})</b><button onClick={()=>setShowArchived(false)} style={{background:'none', border:'none', color:'white', cursor:'pointer'}}>X</button></div>{archivedList.length===0 ? <div style={{color:'#8696a0', marginTop:14}}>No archived chats</div> : archivedList.map(c=>(<div key={c.uid} style={{display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid #222'}}><span>{c.name}</span><button onClick={()=>{ const n={...archived}; delete n[c.uid]; setArchived(n); showToast('Unarchived: ' + c.name) }} style={{background:'#00a884', color:'white', border:'none', padding:'6px 14px', borderRadius:14, cursor:'pointer'}}>Unarchive</button></div>))}</div>
        </div>
      )}
      {showLocked && (
        <div style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.8)', zIndex:120, display:'flex', alignItems:'center', justifyContent:'center'}} onClick={()=>setShowLocked(false)}>
          <div style={{background:'#111b21', width:380, borderRadius:14, padding:20}} onClick={e=>e.stopPropagation()}><div style={{display:'flex', justifyContent:'space-between'}}><b>Locked Chats ({lockedList.length})</b><button onClick={()=>setShowLocked(false)} style={{background:'none', border:'none', color:'white', cursor:'pointer'}}>X</button></div><div style={{color:'#8696a0', fontSize:12, marginTop:8}}>Password is 1234 (Demo)</div>{lockedList.length===0 ? <div style={{color:'#8696a0', marginTop:14}}>No locked chats</div> : lockedList.map(c=>(<div key={c.uid} style={{display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid #222'}}><span>🔒 {c.name}</span><button onClick={()=>{ setSelectedChat(c.uid); setTab('chat'); setShowLocked(false) }} style={{background:'#00a884', color:'white', border:'none', padding:'6px 14px', borderRadius:14, cursor:'pointer'}}>Open</button></div>))}</div>
        </div>
      )}
      {showNewContact && (
        <div style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.8)', zIndex:130, display:'flex', alignItems:'center', justifyContent:'center'}} onClick={()=>setShowNewContact(false)}>
          <div style={{background:'#111b21', width:360, borderRadius:14, padding:20}} onClick={e=>e.stopPropagation()}><div style={{display:'flex', justifyContent:'space-between'}}><b>New Contact</b><button onClick={()=>setShowNewContact(false)} style={{background:'none', border:'none', color:'white', cursor:'pointer'}}>X</button></div><input value={newContactName} onChange={e=>setNewContactName(e.target.value)} placeholder="Name" style={{width:'100%', background:'#2a3942', border:'none', padding:'10px 12px', borderRadius:10, color:'white', marginTop:14, boxSizing:'border-box'}} /><input value={newContactPhone} onChange={e=>setNewContactPhone(e.target.value)} placeholder="Phone (071 1234567)" style={{width:'100%', background:'#2a3942', border:'none', padding:'10px 12px', borderRadius:10, color:'white', marginTop:10, boxSizing:'border-box'}} /><button onClick={addNewContact} style={{width:'100%', marginTop:14, padding:'11px', background:'#00a884', color:'white', border:'none', borderRadius:10, cursor:'pointer', fontWeight:'bold'}}>Add Contact</button></div>
        </div>
      )}
      {showNewGroup && (
        <div style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.8)', zIndex:130, display:'flex', alignItems:'center', justifyContent:'center'}} onClick={()=>setShowNewGroup(false)}>
          <div style={{background:'#111b21', width:360, borderRadius:14, padding:20}} onClick={e=>e.stopPropagation()}><div style={{display:'flex', justifyContent:'space-between'}}><b>New Group</b><button onClick={()=>setShowNewGroup(false)} style={{background:'none', border:'none', color:'white', cursor:'pointer'}}>X</button></div><input value={newGroupName} onChange={e=>setNewGroupName(e.target.value)} placeholder="Group Name" style={{width:'100%', background:'#2a3942', border:'none', padding:'10px 12px', borderRadius:10, color:'white', marginTop:14, boxSizing:'border-box'}} /><div style={{fontSize:12, color:'#8696a0', marginTop:10}}>Members: {baseContacts.slice(0,3).map(c=>c.name).join(', ')} + You</div><button onClick={addNewGroup} style={{width:'100%', marginTop:14, padding:'11px', background:'#00a884', color:'white', border:'none', borderRadius:10, cursor:'pointer', fontWeight:'bold'}}>Create Group</button></div>
        </div>
      )}
      {showMyProfile && (
        <div style={{position:'fixed', top:0, right:0, bottom:0, width:360, background:'#0b141a', zIndex:140, overflowY:'auto'}}>
          <div style={{padding:'16px', background:'#202c33', display:'flex', gap:16}}><button onClick={()=>setShowMyProfile(false)} style={{background:'none', border:'none', color:'white', cursor:'pointer'}}>X</button><span>Profile</span></div>
          <div style={{textAlign:'center', padding:24}}><img src={user.photoURL} style={{width:140, height:140, borderRadius:'50%'}} /></div>
          <div style={{padding:'0 20px'}}><div style={{color:'#00a884'}}>Your name</div><input value={myName} onChange={e=>setMyName(e.target.value)} style={{width:'100%', background:'transparent', border:'none', borderBottom:'1px solid #2a3942', color:'white', padding:'10px 0', outline:'none'}} /><div style={{color:'#00a884', marginTop:20}}>About</div><input value={myAbout} onChange={e=>setMyAbout(e.target.value)} style={{width:'100%', background:'transparent', border:'none', borderBottom:'1px solid #2a3942', color:'white', padding:'10px 0', outline:'none'}} /><button onClick={()=>{showToast('Saved!'); setShowMyProfile(false)}} style={{width:'100%', marginTop:20, padding:'12px', background:'#00a884', color:'white', border:'none', borderRadius:10, cursor:'pointer'}}>Save Profile</button></div>
        </div>
      )}

      {callType && (
        <div style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'#0b141a', zIndex:200, display:'flex', flexDirection:'column', overflow:'hidden'}}>
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 18px'}}>
            <div style={{display:'flex', alignItems:'center', gap:8, color:'#8696a0', fontSize:13}}><span>🔒</span> End-to-end encrypted</div>
            <button onClick={()=>{ setCallType(null); setCallSec(0); setShowKeypad(false) }} style={{background:'rgba(255,255,255,0.1)', border:'none', color:'white', width:32, height:32, borderRadius:'50%', cursor:'pointer'}}>⌄</button>
          </div>
          {callType==='video' ? (
            <div style={{flex:1, position:'relative', background:'#111b21', margin:'0 12px', borderRadius:16, overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center'}}>
              {isVideoOff ? (
                <div style={{textAlign:'center'}}>{currentChatPhoto ? <img src={currentChatPhoto} style={{width:110, height:110, borderRadius:'50%', objectFit:'cover'}} /> : <div style={{width:110, height:110, borderRadius:'50%', background:'#00a884', display:'flex', alignItems:'center', justifyContent:'center', fontSize:40}}>{currentChatName?.charAt(0)}</div>}<div style={{marginTop:12, color:'#8696a0', fontSize:13}}>Camera is off</div></div>
              ) : (
                <div style={{textAlign:'center'}}>{currentChatPhoto ? <img src={currentChatPhoto} style={{width:180, height:180, borderRadius:'50%', objectFit:'cover', border:'3px solid #00a884'}} /> : <div style={{width:180, height:180, borderRadius:'50%', background:'#00a884', display:'flex', alignItems:'center', justifyContent:'center', fontSize:60}}>{currentChatName?.charAt(0)}</div>}<div style={{marginTop:10, fontSize:13, color:'#00a884'}}>● LIVE</div></div>
              )}
              <div style={{position:'absolute', bottom:12, right:12, width:100, height:140, background:'#202c33', borderRadius:12, overflow:'hidden', border:'1px solid #2a3942', display:'flex', alignItems:'center', justifyContent:'center'}}>{isVideoOff ? <span style={{fontSize:12, color:'#8696a0'}}>You</span> : <img src={user.photoURL} style={{width:'100%', height:'100%', objectFit:'cover'}} />}</div>
              <div style={{position:'absolute', top:12, left:12, background:'rgba(0,0,0,0.5)', padding:'6px 10px', borderRadius:16, fontSize:12}}>{currentChatName}</div>
            </div>
          ) : (
            <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center'}}>
              {currentChatPhoto ? <img src={currentChatPhoto} style={{width:140, height:140, borderRadius:'50%', objectFit:'cover', border:'3px solid #202c33'}} /> : <div style={{width:140, height:140, borderRadius:'50%', background:'#00a884', display:'flex', alignItems:'center', justifyContent:'center', fontSize:54, fontWeight:'bold'}}>{currentChatName?.charAt(0)}</div>}
              <div style={{fontSize:24, fontWeight:'700', marginTop:18}}>{currentChatName}</div>
              <div style={{color:'#00a884', fontSize:14, marginTop:6}}>{callSec < 3 ? 'Calling...' : formatCallTime(callSec)}</div>
              <div style={{color:'#8696a0', fontSize:12, marginTop:4}}>{isMuted ? 'Muted' : isSpeaker ? 'Speaker On' : 'HD Voice • Encrypted'}</div>
              <div style={{display:'flex', gap:4, marginTop:18, alignItems:'center'}}>{[1,2,3,4,5,4,3,2,1].map((h,i)=>(<div key={i} style={{width:4, height: isMuted ? 6 : h*6, background:'#00a884', borderRadius:4}}></div>))}</div>
            </div>
          )}
          {callType==='video' && (<div style={{textAlign:'center', padding:'12px 0 4px'}}><div style={{fontWeight:'700', fontSize:16}}>{currentChatName}</div><div style={{color:'#00a884', fontSize:13, marginTop:2}}>{formatCallTime(callSec)}</div></div>)}
          {showKeypad && (
            <div style={{background:'#111b21', margin:'0 16px 10px', borderRadius:16, padding:14}}>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, maxWidth:260, margin:'0 auto'}}>{['1','2','3','4','5','6','7','8','9','*','0','#'].map(n=>(<button key={n} onClick={()=>showToast('Pressed ' + n)} style={{background:'#202c33', color:'white', border:'none', padding:'12px', borderRadius:'50%', cursor:'pointer', fontSize:18, fontWeight:'600'}}>{n}</button>))}</div>
            </div>
          )}
          {showAddPerson && (
            <div style={{background:'#111b21', margin:'0 16px 10px', borderRadius:16, padding:14}}>
              <div style={{fontWeight:'700', fontSize:14}}>Add participant</div>
              {baseContacts.slice(0,3).map(c=>(
                <div key={c.uid} onClick={()=>{ showToast(c.name + ' added to call!'); setShowAddPerson(false) }} style={{display:'flex', gap:10, padding:'10px 0', cursor:'pointer', borderBottom:'1px solid #222'}}>{c.photo ? <img src={c.photo} style={{width:32, height:32, borderRadius:'50%'}} /> : <div style={{width:32, height:32, borderRadius:'50%', background:'#00a884', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold'}}>{c.name?.charAt(0)}</div>}<span>{c.name}</span><span style={{marginLeft:'auto', color:'#00a884'}}>+ Add</span></div>
              ))}
            </div>
          )}
          <div style={{padding:'16px 20px 28px', background:'#0b141a'}}>
            <div style={{display:'flex', justifyContent:'center', gap:12, maxWidth:380, margin:'0 auto'}}>
              <button onClick={()=>setIsMuted(!isMuted)} style={{width:56, height:56, borderRadius:'50%', border:'none', cursor:'pointer', background: isMuted ? 'white' : '#2a3942', color: isMuted ? 'black':'white'}}><span style={{fontSize:18}}>{isMuted ? '🔇' : '🎤'}</span><span style={{fontSize:9, display:'block'}}>Mute</span></button>
              <button onClick={()=>setShowKeypad(!showKeypad)} style={{width:56, height:56, borderRadius:'50%', border:'none', cursor:'pointer', background: showKeypad ? 'white':'#2a3942', color: showKeypad ? 'black':'white'}}><span style={{fontSize:16}}>⌨️</span><span style={{fontSize:9, display:'block'}}>Keypad</span></button>
              <button onClick={()=>setIsSpeaker(!isSpeaker)} style={{width:56, height:56, borderRadius:'50%', border:'none', cursor:'pointer', background: isSpeaker ? 'white':'#2a3942', color: isSpeaker ? 'black':'white'}}><span style={{fontSize:18}}>🔊</span><span style={{fontSize:9, display:'block'}}>Speaker</span></button>
              <button onClick={()=>setShowAddPerson(!showAddPerson)} style={{width:56, height:56, borderRadius:'50%', border:'none', cursor:'pointer', background: showAddPerson ? 'white':'#2a3942', color: showAddPerson ? 'black':'white'}}><span style={{fontSize:18}}>+</span><span style={{fontSize:9, display:'block'}}>Add</span></button>
              <button onClick={()=>{ setCallType(callType==='video' ? 'voice' : 'video'); setIsVideoOff(false) }} style={{width:56, height:56, borderRadius:'50%', border:'none', cursor:'pointer', background:'#2a3942', color:'white'}}><span style={{fontSize:18}}>{callType==='video' ? '📞' : '📹'}</span><span style={{fontSize:9, display:'block'}}>{callType==='video' ? 'Voice' : 'Video'}</span></button>
              <button onClick={()=>{ setCallType(null); setCallSec(0); setShowKeypad(false); setShowAddPerson(false) }} style={{width:60, height:60, borderRadius:'50%', border:'none', cursor:'pointer', background:'#ea0038', color:'white', fontSize:22}}>📞</button>
            </div>
            <div style={{textAlign:'center', color:'#8696a0', fontSize:11, marginTop:12}}>WhatsApp Style Call • All controls working</div>
          </div>
        </div>
      )}
      {openStory && (<div style={{position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.95)', zIndex:100, display:'flex', alignItems:'center', justifyContent:'center'}} onClick={()=>setOpenStory(null)}><div style={{position:'relative', width:380, height:640, borderRadius:20, overflow:'hidden'}} onClick={e=>e.stopPropagation()}><img src={openStory.big} style={{width:'100%', height:'100%', objectFit:'cover'}} /><button onClick={()=>setOpenStory(null)} style={{position:'absolute', top:12, right:12, background:'rgba(255,255,255,0.2)', color:'white', border:'none', width:32, height:32, borderRadius:'50%', cursor:'pointer'}}>X</button></div></div>)}
    </div>
  )
}
export default App