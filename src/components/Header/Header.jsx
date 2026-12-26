import { Bell, Moon, Search, Sun, UserRound, } from "lucide-react"
import "./Header.scss"

function Header() {
  return (
    <div className="header">
      <div className="header-left">
        <Search/>
        <input type="text" placeholder="Search anything..."/>
      </div>
      <div className="header-right">
        <Bell className="right-bell"/>
        <div className="right-1">
            <Sun className="right-sun"/>
            <Moon className="right-moon"/>
        </div>
        <div className="right-2">
            <UserRound className="right-user"/>
            <h3>Baiel</h3>
        </div>
      </div>
    </div>
  )
}

export default Header
