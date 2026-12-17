import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { LangProvider } from './context/Lang.jsx';
import { CompareProvider } from './context/Compare.jsx';
import { ComboProvider } from './context/Combo.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LangProvider>
        <CompareProvider>
          <ComboProvider>
            <App />
          </ComboProvider>
        </CompareProvider>
      </LangProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
