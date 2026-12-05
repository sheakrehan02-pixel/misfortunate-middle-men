import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import '@fontsource/reenie-beanie/400.css';

import './styles/tokens.css';
import './styles/base.css';
import App from './App';
import { HouseProvider } from './data/store';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HouseProvider>
      <App />
    </HouseProvider>
  </StrictMode>,
);
