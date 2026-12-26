import { useState, useRef, useEffect } from "react"
import "./Chat.scss"

function Chat() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [chats, setChats] = useState([])
  const [activeChatId, setActiveChatId] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const chatEndRef = useRef(null)

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView()
    }
  }, [messages])

  function handleSend() {
    if (!message.trim()) return

    setMessages([...messages, {
      id: Date.now(),
      text: message,
      sender: "user",
    },
    {
      id: Date.now() + 1,
      text: 'Салам! Мен NexoraAI жардамчысымын.',
      sender: "AI"
    }
  
  ])
    setMessage('')
  }

    function handleNewChat() {
      const newChat = {
         id: Date.now(),
         title: 'New Chat',
         messages: []
      }

    setChats([...chats, newChat])
    setActiveChatId(newChat.id)

    setMessage('')
    }


  return (
    <div className="chat">
      <header className="chat-header">
        <div>
        <button onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        <h2>NexoraAI</h2>
        <p>AI Assistant</p>
        </div>
        <div className="chat-btn">
          <button onClick={handleNewChat}>+ New Chat</button>
        </div>
      </header>
      <div className="chat-body">
        <aside className={`chat-sidebar ${menuOpen ? 'open' : ''}`}>
        <h2>Nexora AI</h2>

        <button onClick={handleNewChat}>+ New Chat</button>

        <h4>Recent Chats</h4>

        <div className="chat-list">
          {chats.map((item) => (
          <p className="chat-item" key={item.id}>{item.title}</p>
        ))}
        </div>
      </aside>

      <main className="chat-main">
        <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-welcome">
          <h1>How can I help you?</h1>
          <p>Start a conversation with HexoraAI</p>
        </div>
        ) : (
          messages.map((item) => (
            <div className={item.sender === 'user' 
            ? 'message user-message' 
            : 'message ai-message'
            } 
            key={item.id}
          >
            {item.text}
            </div>
          ))
        )}
        <div ref={chatEndRef}>

        </div>
      </div>

      <div className="chat-input">
        <input 
        type="text" 
        value={message}
        placeholder="Message HexoraAI..."
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />

        <button onClick={handleSend}>Send</button>
      </div>
      </main>
      </div>

    </div>
  )
}

export default Chat
