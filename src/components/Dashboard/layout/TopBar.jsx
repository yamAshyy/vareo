import React from 'react';

export default function TopBar({ userDisplayName, title, subtitle }) {
    return (
        <header className="topbar">
            <div className="page-title">
                <h1>{title}</h1>
                <span>{subtitle}</span>
            </div>
            
            <div className="user-badge">
                <div className="avatar-circle">
                    {userDisplayName ? userDisplayName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div style={{display:'flex', flexDirection:'column', paddingRight:'10px'}}>
                    <span style={{fontSize:'0.85rem', fontWeight:'700', color:'#333'}}>
                        {userDisplayName || 'Admin'}
                    </span>
                </div>
            </div>
        </header>
    );
}