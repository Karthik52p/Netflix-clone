import React, { useEffect } from 'react'
import Home from './pages/Home/Home'
import {Routes, Route, useNavigate} from 'react-router-dom'
import Login from './pages/Login/Login'
import Player from './pages/Player/Player'
import { isLoggedIn } from './api'

const App = () => {
  const navigate=useNavigate();
  useEffect(()=>{
    const checkAuth = () => {
      const onLogin = window.location.pathname === '/login';
      if (isLoggedIn() && onLogin) navigate('/');
      if (!isLoggedIn() && !onLogin) navigate('/login');
    };
    checkAuth();                                        // when the page loads
    window.addEventListener('auth-change', checkAuth);  // on login / logout
    return () => window.removeEventListener('auth-change', checkAuth);
  },[navigate])

  return (
    <div>
      <Routes>
        <Route path='/' element={<Home/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route path='/player/:id' element={<Player/>}/>
      </Routes>
    </div>
  )
}

export default App
