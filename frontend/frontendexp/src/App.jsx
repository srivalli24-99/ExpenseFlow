import React from 'react';
import './App.css';
import Register from './pages/Register/Register';
import Login from './pages/Login/Login';
import { Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard/Dashboard';
import Income from './pages/Income/Income';
import Layout from './components/Layout/Layout';
import Expenses from './pages/Expenses/Expenses';
import Budgets from './pages/Budgets/Budgets';
import Analytics from './pages/Analytics/Analytics';
import Reports from './pages/Reports/Reports';
import Profile from './pages/Profile/Profile';
import Forgotpassword from './pages/Forgotpassword/Forgotpassword';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

const App = () => {
  return (
    <div className='app'>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace/>} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/dashboard' element={
                                         <ProtectedRoute>
                                            <Layout> <Dashboard /></Layout>
                                         </ProtectedRoute>} />
      
        <Route path='/income' element={
                                      <ProtectedRoute>
                                         <Layout><Income /></Layout>
                                      </ProtectedRoute>} />
        
        <Route path='/expenses' element={
                                         <ProtectedRoute>
                                           <Layout><Expenses /></Layout>
                                         </ProtectedRoute>} />
        
        <Route path='/budgets' element={
                                        <ProtectedRoute>
                                           <Layout><Budgets /></Layout>
                                        </ProtectedRoute>} />
         
        <Route  path='/analytics' element={
                                            <ProtectedRoute>
                                              <Layout><Analytics /></Layout>
                                            </ProtectedRoute>} />
          
        <Route path='/reports' element={
                                          <ProtectedRoute>
                                            <Layout><Reports /></Layout>   
                                          </ProtectedRoute>} />
        
        <Route path='/profile' element={
                                        <ProtectedRoute>
                                          <Layout><Profile /></Layout>
                                        </ProtectedRoute>} />  
       
        <Route path='/forgot-password' element={<Forgotpassword />}></Route>
      </Routes>
    </div>
  );
}

export default App;
