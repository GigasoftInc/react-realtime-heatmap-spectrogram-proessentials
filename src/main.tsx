import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { setAssetPath } from 'proessentials-react';
import { App } from './App';
import './styles.css';

setAssetPath('./proessentials/');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
