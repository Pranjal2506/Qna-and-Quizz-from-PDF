import React from 'react'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'
import Quizz from './components/Quizz'
import Qnabot from './components/Qnabot'
const App = () => {
  return (
    <Router>
      <Routes>
        <Route path='/' element={<Login />}></Route>
        <Route path='/register' element={<Register />}></Route>
        <Route path='/dashboard' element={<Dashboard />}></Route>
        <Route path='/quizz' element={<Quizz />}></Route>
        <Route path='/qnabot' element={<Qnabot />}>
        </Route>
      </Routes>
    </Router>
  );
}

export default App