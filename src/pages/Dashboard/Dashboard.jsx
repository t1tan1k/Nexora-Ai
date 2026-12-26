import "./Dashboard.scss"
import { MessageSquare, Zap, Bookmark } from 'lucide-react'

function Dashboard() {
  return (
    <div className="dashboard">
      <h1>Welcome back Baiel</h1>
      <p>Your AI workspace at a glance.</p>

      <div className="dashboard-cards">
        <div className="start-card">
          <h3>Total Chats <MessageSquare/></h3>
          <h2>128</h2>
          <p>All conversations</p>
        </div>
        <div className="start-card">
          <h3>AI Requests <Zap/></h3>
          <h2>1,240</h2>
          <p>Total AI requests</p>
        </div>
        <div className="start-card">
          <h3>Saved Prompts <Bookmark/></h3>
          <h2>24</h2>
          <p>Your saved prompts</p>
        </div>
      </div>

      <div className="recent-activity">
       <h2>Recent Activity</h2>

        <div className="activity-list">
         <div className="activity-item">
             <h3>Created a new AI chat</h3>
             <p>2 min ago</p>
         </div>

    <div className="activity-item">
      <h3>Generated a response</h3>
      <p>15 min ago</p>
    </div>

    <div className="activity-item">
      <h3>Saved a prompt</h3>
      <p>1 hour ago</p>
    </div>
  </div>
</div>

       <div className="quick-actions">
        <h2>Quick Actions</h2>

        <div className="quick-actions-list">
          <div className="quick-action-card">
             <h3>New Chat</h3>
             <p>Start a new conversation</p>
          </div>
          <div className="quick-action-card">
              <h3>Explore AI</h3>
              <p>Discover AI tools</p>
         </div>
            <div className="quick-action-card">
             <h3>My Prompts</h3>
             <p>View your saved prompts</p>
         </div>
        </div>
       </div>

       <div className="recent-chats">
        <h2>Recent Chats</h2>

        <div className="chats-list">
        <div className="chat-item">
          <h3>React coding help</h3>
          <p>5 min ago</p>
        </div>
        <div className="chat-item">
          <h3>JavaScript questions</h3>
          <p>1 hour ago</p>
        </div>
        <div className="chat-item">
          <h3>Website design ideas</h3>
          <p>Yesterday</p>
        </div>
        </div>
       </div>
    </div>
  )
}

export default Dashboard
