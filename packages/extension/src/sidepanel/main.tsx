import { createRoot } from 'react-dom/client';
import { StrictMode } from 'react';

import { App } from '~/sidepanel/app';
import '~/globals.css';

const rootElement = document.querySelector('#root')!;
const root = createRoot(rootElement);

root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
