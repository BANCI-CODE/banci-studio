import React from 'react';
import { createRoot } from 'react-dom/client';
import WhaleExperience from './WhaleExperience';
import './base.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><WhaleExperience /></React.StrictMode>
);
