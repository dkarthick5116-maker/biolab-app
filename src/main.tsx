
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '../style.css';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('BioLab PWA registered:', registration.scope);
      })
      .catch((error) => {
        console.error('BioLab PWA registration failed:', error);
      });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
