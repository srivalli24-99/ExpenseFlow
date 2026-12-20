import { useState }  from 'react';
import './Login.css';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async(e) => {
        e.preventDefault();

        const userData = {
            email: email,
            password: password
        };
        try{
            const response = await fetch(
                'http://127.0.0.1:8000/api/users/login/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(userData)
                }
            );

            const data = await response.json();
            if(response.ok){
                sessionStorage.setItem('access', data.access);
                sessionStorage.setItem('refresh', data.refresh);
                navigate('/dashboard', {replace: true});
            } else{
                alert('Login failed. Check your email and password');
            } 
            }catch(error){
                console.error('Login request failed:', error);
                alert('Unable to connect to the server');
        }
    }
  return (
    <div className='login-container'>
        <div className="login-card">
            <h1>Expenseflow</h1>
            <h3>Login</h3>

            <form onSubmit={handleLogin}>
                <div className="form-group">
                    <label>Email</label>
                    <input type='email' placeholder='Enter your email' value={email} onChange={(e) => setEmail(e.target.value)} required/>
                </div>

                <div className="form-group">
                    <label>Password</label>
                    <input type='password' placeholder='Enter your password' value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>

                <div className="forgot-password-link">
                    <Link to='/forgot-password'>Forgot Password</Link>
                </div>
                <button type='submit'>Login</button>
            </form>

            <p>Don't have an account?<Link to="/register">Register</Link></p>
      
        </div>

       
    </div>
  );
}

export default Login;
