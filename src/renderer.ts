import './index.css';
import { createRoot } from 'react-dom/client';
import { createElement } from 'react';
import { App } from './renderer/App';

const rootEl = document.getElementById('root');
console.log('Root element:', rootEl);

if (rootEl) {
  const root = createRoot(rootEl);
  root.render(createElement(App));
} else {
  document.body.innerHTML = '<h1 style="color:red;padding:40px">Root element not found!</h1>';
}
