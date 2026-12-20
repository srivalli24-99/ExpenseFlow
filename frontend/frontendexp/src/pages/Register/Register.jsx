import React, {useState} from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import './Register.css';

const Register = () => {

    const [password, setPassword] = useState('');
    const [showPasswordRules, setShowPasswordRules] = useState(false);
    const hasMinLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
    const isStrongPassword = 
        hasMinLength &&
        hasUppercase &&
        hasLowercase &&
        hasNumber &&
        hasSpecialChar;
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');  
    const navigate = useNavigate();


    const handleRegister = async(e) => {
        e.preventDefault();
        
        const userData = {
            username: username,
            email: email,
            password: password
        }
        try{
            
            const response = await fetch(
                'http://127.0.0.1:8000/api/users/register/',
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
                alert('Registration Successful');
                navigate('/login');
            } else{
                console.log('Registration failed:', data);
                alert('Registration failed. Check the entered details.');
            }
        } catch(error){
            console.error('Registration error:', error);
            alert('Unable to connect to the server.');
        }
    };    
    
    
  
  return (
    <div className='register-container'>
      <div className="register-card">
        <h1>Expenseflow</h1>
        <h3>Create account</h3>

        <form onSubmit={handleRegister}>
            <div className="form-group">
                <label>Username</label>
                <input type='text' placeholder='Enter your username' value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="form-group">
                <label>Email</label>
                <input type='email' placeholder='Enter your email' value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
                <label>Password</label>
                <input type='password' placeholder='Enter your password' value={password}
                onChange={(e) =>setPassword(e.target.value)}
                onFocus={() => setShowPasswordRules(true)}
                onBlur={() => setShowPasswordRules(false)}  minLength={8}
                pattern='(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}'
                title='Password must contain 8 characters, one uppercase, one lowercase, one number and one special character.'
                required />

                {showPasswordRules && (
                    <div className="password-rules">
                        <p>Password must be strong:</p>
                        <p className={hasMinLength ? 'valid' : 'invalid'}>{hasMinLength ? '✓' : 'o'}  At least 8 characters</p>
                        <p className={hasUppercase ? 'valid' : 'invalid'}>{hasUppercase ? '✓' : 'o'}  One uppercase letter(A-Z)</p>
                        <p className={hasLowercase ? 'valid' : 'invalid'}>{hasLowercase ? '✓' : 'o'}  One lowercase letter(a-z)</p>
                        <p className={hasNumber ? 'valid' : 'invalid'}>{hasNumber ? '✓' : 'o' }  One number(0-9)</p>
                        <p className={hasSpecialChar ? 'valid' : 'invalid'}>{hasSpecialChar? '✓' : 'o'}  One special character(@,#,$)</p>
                   
                        {isStrongPassword && (
                            <p className='strong-password'>✓ Strong Password</p>
                        )}
                    </div>
                )}
            </div>

           
            <button type='submit'>Register</button>
        </form>

        <p>Already you have an account?<Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

export default Register;
