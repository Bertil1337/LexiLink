import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { Auth0Provider } from '@auth0/auth0-react';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Auth0Provider
      domain="dev-jhuq05hampl3uyht.eu.auth0.com"
      clientId="A22P7I746pXe1Y02wUzczzKkD62ElrF3"
      authorizationParams={{
        redirect_uri: window.location.origin,
      }}
      cacheLocation="localstorage" // To ensure the user stays logged in after a page refresh,
    >
      <App />
    </Auth0Provider>
  </StrictMode>
);
