import { BrainCircuit,UserRound } from "lucide-react"
import { LayoutDashboard,LogOut } from "lucide-react"
import { MessageCircle } from "lucide-react"
import { Sparkles } from "lucide-react"
import { History } from "lucide-react"
import { CreditCard } from "lucide-react"
import { Settings } from "lucide-react"
import { NavLink } from "react-router-dom"
import "./Sidebar.scss"

function Sidebar() {
  return (
    <div className="sidebar">
       <div className="sidebar-logo">
        <BrainCircuit className="logo-icon"/>
        <h2>Nexora <span>AI</span></h2>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/dashboard"><LayoutDashboard /> Dashboard</NavLink>
        <NavLink to="/chat"><MessageCircle/> Chat</NavLink>
        <NavLink to="/tools"><Sparkles/> Tools</NavLink>
        <NavLink to="/history"><History/> History</NavLink>
        <NavLink to="/pricing"><CreditCard/> Pricing</NavLink>
        <NavLink to="/settings"><Settings/> Settings</NavLink>
      </nav>
      <div className="sidebar-bottom">
        <NavLink to="/profile"><UserRound/> Profile</NavLink>
        <button className="logout-btn"><LogOut/>Logout</button>
      </div>
    </div>
  )
}

export default Sidebar
