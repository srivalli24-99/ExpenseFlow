import React, { useState } from 'react';
import './Forgotpassword.css';
import { Link } from 'react-router-dom';

const Forgotpassword = () => {

    const[email, setEmail] = useState('');
    const[isOTPSent, setIsOTPSent] = useState(false);
    const[resetToken, setResetToken] = useState('');
    const[isOTPVerified, setIsOTPVerified] = useState(false);
    const[newPassword, setNewPassword] = useState('');
    const[confirmPassword, setConfirmPassword] = useState('');
    const[isPasswordReset, setIsPasswordReset] = useState(false);
    const[otp, setOtp] = useState('');

    const handleSendOTP = async(e) => {
        e.preventDefault();

        if(!email){
            alert('Please enter your email address');
            return;
        }

        try{
            const response = await fetch(
                'http://127.0.0.1:8000/api/users/forgot-password/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email }),
                }
            );
            const data = await response.json();
            if(response.ok){
                alert(data.message);
                setIsOTPSent(true);
            } else {
                alert(data.error || 'Something went wrong');
            }
        } catch(error){
            console.error('Forgot password Error:', error);
            alert('Unable to send OTP. Please try again');
        }
    };

    const handleVerifyOTP = async() => {

        if(!otp || otp.length !==6){
            alert('Please enter a 6-digit otp');
            return;
        }

        try{
            const response = await fetch(
                'http://127.0.0.1:8000/api/users/verify-otp/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({email, otp,}),
                }
            );

            const data = await response.json();
            if(response.ok){
                alert(data.message);
                setResetToken(data.reset_token);
                setIsOTPVerified(true);
            } else{
                alert(data.error || 'OTP verification failed');
            }
        } catch (error){
            console.error('OTP Verification Error:', error);
            alert('Unable to verify OTP. Please try again');
        }
    };

    const handleResetPassword = async() => {

        if(!newPassword || !confirmPassword){
            alert('Please enter both password fields');
            return;
        }
        if(newPassword !== confirmPassword){
            alert('Passwords do not match');
            return;
        }
        try{
            const response = await fetch(
                'http://127.0.0.1:8000/api/users/reset-password/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({email, reset_token: resetToken, new_password: newPassword,}),
                }
            );
            const data = await response.json();
            if(response.ok){
                alert(data.message);
                setIsPasswordReset(true);
            } else{
                alert(data.error || 'Password reset failed');
            }
        } catch(error){
            console.error('Reset Password Error:', error);
            alert('Unable to reset password. Please try again.');
        }
    };
  return (
    <div className='forgot-password-container'>
      <div className="forgot-password-card">
        <h2>Forgot Password</h2>
        <p>Enter your registered email to reset your password.</p>

        <form onSubmit={handleSendOTP}>
            {isPasswordReset ? (
                <div className="forgot-password-success">
                    <h3>Password Reset Successful</h3>
                    <p>Your password has been changed successfully</p>
                    <Link to='/login' className='forgot-password-link'>Back to Login</Link> 
                </div>
            ) : !isOTPSent ? (
            <>    
            <div className="forgot-password-field">
                <label>Email Address</label>
                <input type='email' value={email} onChange={(e) => setEmail(e.target.value)} placeholder='Enter your email' required/> 
            </div>

            <button type='submit'>Send OTP</button>
           </>
        ) : !isOTPVerified ? ( 
            <>
            <div className="forgot-password-field">
                <label>Enter OTP</label>
                <input type='text' value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} placeholder='Enter 6-digit OTP' maxLength='6' required />
            </div>
            <button type='button' onClick={handleVerifyOTP}>Verify OTP</button>
            </>   
            
        ) : (
            <>
            <div className="forgot-password-field">
                <label>New Password</label>
                <input type='password' value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder='Enter new password' required />
            </div>

            <div className="forgot-password-field">
                <label>Confirm Password</label>
                <input type='password' value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder='Enter confirm password' required />
            </div>
            <button type='button' onClick={handleResetPassword}>Reset Password</button>
            </>
        )}
        </form>
      </div>
    </div>
  );
}

export default Forgotpassword;
