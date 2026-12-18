import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'lxgw-wenkai-webfont/lxgwwenkai-regular.css';
import 'lxgw-wenkai-webfont/lxgwwenkai-bold.css';
import App from './App';
import './styles/global.css';
import './styles/reader.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
