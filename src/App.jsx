import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './Loyouts/MainLayout'
import Home from './pages/Home/Home'
import Login from './pages/Login/Login'
import Signup from './pages/Singup/Signup'
import Dashboard from './pages/Dashboard/Dashboard'
import Chat from './pages/Chat/Chat'

function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route element={<MainLayout/>}>
      <Route path='/' element={<Home/>}/>
      <Route path='/login' element={<Login/>}/>
      <Route path='/signup' element={<Signup/>}/>
      <Route path='/dashboard' element={<Dashboard/>}/>
      <Route path='/chat' element={<Chat/>}/>
      </Route>
    </Routes>
    </BrowserRouter>
  )
}

export default App
