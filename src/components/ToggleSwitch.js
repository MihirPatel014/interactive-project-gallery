import React from 'react';
import './ToggleSwitch.css';

const ToggleSwitch = ({ isOn, handleToggle, label }) => {
    return (
        <div className="toggle-container">
            {label && <span className="toggle-label">{label}</span>}
            <div
                className={`toggle-switch ${isOn ? 'on' : 'off'}`}
                onClick={handleToggle}
                role="button"
                tabIndex={0}
            >
                <div className="toggle-ball" />
            </div>
        </div>
    );
};

export default ToggleSwitch;
