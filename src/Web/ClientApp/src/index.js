import React from 'react';
import './styles/globals.css';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import './styles/globals.css';
import ReactDOM from 'react-dom/client';

const root = document.getElementById('root');
const reactRoot = ReactDOM.createRoot(root);

reactRoot.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
