import React from 'react';

const LoadingSpinner = () => {
    return (
        <div style={styles.overlay}>
            <div style={styles.spinner}></div>
            <p style={{ marginTop: '10px', color: '#4e73df', fontWeight: 'bold' }}>Fetching Data...</p>
        </div>
    );
};

const styles = {
    overlay: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        width: '100%',
        padding: '50px'
    },
    spinner: {
        width: '50px',
        height: '50px',
        border: '5px solid #f3f3f3',
        borderTop: '5px solid #4e73df',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
    }
};

export default LoadingSpinner;