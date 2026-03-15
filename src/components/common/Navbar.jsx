import React, { useEffect, useState } from 'react';
import API from '../services/api'; 

const Navbar = () => {
    const [user, setUser] = useState({ name: 'Admin User' });

    useEffect(() => {
        const fetchUser = async () => {
            try {
        
                const res = await API.get('/user'); 
                setUser(res.data);
            } catch (err) {
                console.error("Dili ka-fetch sa user data:", err);
            
            }
        };
        fetchUser();
    }, []);

    const initial = user.name ? user.name.charAt(0).toUpperCase() : 'A';

    return (
        <nav style={styles.navbar}>
            <div style={styles.searchPlaceholder}>
                <span style={{ color: '#858796' }}>Search for...</span>
            </div>
            <div style={styles.userProfile}>
                <span style={{ marginRight: '10px', color: '#5a5c69', fontWeight: '600' }}>
                    Admin {user.name}
                </span>
                <div style={styles.avatar}>{initial}</div>
            </div>
        </nav>
    );
};

const styles = {
    navbar: {
        height: '70px',
        backgroundColor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 30px',
        marginBottom: '30px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
        borderRadius: '10px'
    },
    searchPlaceholder: {
        backgroundColor: '#f8f9fc',
        padding: '10px 20px',
        borderRadius: '20px',
        width: '250px',
        border: '1px solid #e3e6f0'
    },
    userProfile: { display: 'flex', alignItems: 'center' },
    avatar: {
        width: '35px',
        height: '35px',
        backgroundColor: '#4e73df',
        color: 'white',
        borderRadius: '50%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontWeight: 'bold'
    }
};

export default Navbar;