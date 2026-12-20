import React, {useState, useEffect} from 'react';
import './Profile.css';

const Profile = () => {

    const [profile, setProfile] = useState({
        id: '',
        username: '',
        email: ''
    });
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [originalProfile, setOriginalProfile] = useState(null);
    const [passwordMessage, setPasswordMessage] = useState('');
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    });
    const [loading, setLoading] = useState(true);
    const [successMessage, setSuccessMessage] = useState('');
    const [showPasswords, setShowPassword] = useState({
        current: false,
        new: false,
        confirm: false
    });

    useEffect(() => {
        const fetchProfile = async() => {
            setLoading(true);
            try{
                const token = sessionStorage.getItem('access');

                const response = await fetch(
                    'http://127.0.0.1:8000/api/users/profile/',
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`,
                        }
                    }
                );

                const data = await response.json();
                if(response.ok){
                    setProfile(data);
                    setError('');
                } else{
                    setError('Unable to fetch profile details');
                }
            } catch(error){
                console.error('Profile fetch error:', error)
                setError('Something went wrong while fetching profile');
            }finally{
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);


    const handleUpdate = async() => {
        setSuccessMessage('');

        if(!profile.username.trim()){
            setError('Username is required')
            return;
        }
        if(!profile.email.trim()){
            setError('Email is required')
            return;
        }
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(!emailPattern.test(profile.email)){
            setError('Please enter a valid email address');
            return;
        }
        try{
            const token = sessionStorage.getItem('access');

            const response = await fetch(
                'http://127.0.0.1:8000/api/users/profile/',
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        username: profile.username,
                        email: profile.email
                    })
                }
            );
            const data = await response.json();

            if(response.ok){
                setProfile(data);
                setOriginalProfile(data);
                setIsEditing(false);
                setError('');
                setSuccessMessage('Profile updated successfully');
            } else{
                setError('Unable to update profile');
            }
        } catch(error){
            console.error('Profile update error:', error);
            setError('Something went wrong while updating profile');
        }
    };


    const handleChangePassword = async() => {

        if(
            !passwordData.current_password ||
            !passwordData.new_password ||
            !passwordData.confirm_password
        ){
            setPasswordMessage('All password fields are required');
            return;
        }
        if(passwordData.new_password.length < 8){
            setPasswordMessage('New password must contain at least 8 characters');
            return;
        }
        if(passwordData.new_password !== passwordData.confirm_password){
            setPasswordMessage('New password and confirm password do not match');
            return;
        }
        try{
            const token = sessionStorage.getItem('access');

            const response = await fetch(
                'http://127.0.0.1:8000/api/users/change-password/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        current_password: passwordData.current_password,
                        new_password: passwordData.new_password
                    })
                }
            );
            const data = await response.json();
            if(response.ok){
                setPasswordMessage(data.message);
                setPasswordData({
                    current_password: '',
                    new_password: '',
                    confirm_password: ''
                });
                setShowPasswordForm(false);
            } else{
                setPasswordMessage(Array.isArray(data.error) ? data.error.join(',') : data.error);

            }
        }catch(error){
            console.error('Change password error:', error);
            setPasswordMessage('Something went wrong while changing password');
        }
    };
  return (
    <div className='profile-container'>

        {loading ? (
            <p className="profile-loading">Loading profile...</p>    
        ) : (
            <>

        <div className="profile-header">
            <h1>Profile</h1>
            <p>Manage your personal account information</p>
        </div>

        <div className="profile-card">
            <div className="profile-card-header">
                <h2>Personal Information</h2>
            </div>

            <div className="profile-details">
                <div className='profile-field'>
                    <label>User ID</label>
                    <p>{profile.id}</p>
                </div>
                <div className='profile-field'>
                    <label>Username</label>
                    {isEditing ? (
                        <input type='text' value={profile.username} 
                        onChange={(e) => {
                            setProfile({...profile, username:e.target.value});
                            setError('')}} />
                    ) : (        
                    <p>{profile.username}</p>
                    )}
                </div>
                <div className='profile-field'>
                    <label>Email Address</label>
                    {isEditing ? (
                        <input type='email' value={profile.email}
                        onChange={(e) => {
                            setProfile({...profile, email:e.target.value});
                            setError('')}} />
                        
                    ) : (        
                    <p>{profile.email}</p>
                    )}
                </div>
            </div>

            {error && <p className='profile-error'>{error}</p>}

            {successMessage && (
                <p className="profile-success">{successMessage}</p>
            )}        

            <div className="change-password-section">
                <button type='button' onClick={() => {
                    setShowPasswordForm(!showPasswordForm);
                    setPasswordMessage('');
                }}>Change Password</button>

                {showPasswordForm && (
                    <div className="change-password-form">
                        <div className="profile-field">
                            <label>Current Password</label>
                            <input type={showPasswords.current ? 'text' : 'password'} 
                            value={passwordData.current_password}
                                onChange={(e) => setPasswordData({
                                    ...passwordData,
                                    current_password: e.target.value
                                })} />
                             <button type='button' onClick={() => setShowPasswords({
                            ...showPasswords, current: !showPasswords.current
                            })}>
                            {showPasswords.current ? 'Hide' : 'Show'}
                            </button>    
                        </div>
                       

                        <div className="profile-field">
                            <label>New Password</label>
                            <input type={showPasswords.new ? 'text' : 'password'}
                             value={passwordData.new_password}
                                onChange={(e) => setPasswordData({
                                    ...passwordData,
                                    new_password: e.target.value
                                })} />
                                <button type='button' onClick={() => setShowPasswords({
                                    ...showPasswords, new: !showPasswords.new
                                })}>{showPasswords.new ? 'Hide' : 'Show'}</button>
                        </div>

                        <div className="profile-field">
                            <label>Confirm New Password</label>
                            <input type={showPasswords.confirm ? 'text' : 'password'} value={passwordData.confirm_password}
                                onChange={(e) => setPasswordData({
                                    ...passwordData,
                                    confirm_password: e.target.value
                                })} />
                                <button type='button' onClick={() => setShowPasswords({
                                    ...showPasswords, confirm: !showPasswords.confirm
                                })}>{showPasswords.confirm ? 'Hide' : 'Show'}</button>
                        </div>

                        <button type='button' onClick={handleChangePassword}>Update Password</button>
                    </div>
                )}

                {passwordMessage && (
                    <p>{passwordMessage}</p>
                )}
            </div>

            <div className="profile-actions">
                {isEditing ? (
                    <>
                    <button type='button' onClick={handleUpdate}>Save Changes</button>
                    <button onClick={() => {
                        setProfile(originalProfile); 
                        setIsEditing(false)}}>Cancel</button>
                </>
                ) :(
                <button onClick={() => {
                    setOriginalProfile({...profile});
                    setIsEditing(true)}}>Edit Profile</button>
                )}
            </div>

        </div>
     </>
        )}
    </div>
  );
}

export default Profile;
