import React from 'react';
import './Popup.css';


//Popup component that displays a message and a close button
const Popup = ({ message, onClose }) => {
  return (
    <div className="popup">
      <p>{message}</p>
      <button onClick={onClose}>Close</button>
    </div>
  );
};

export default Popup;