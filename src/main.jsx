import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

// No StrictMode: the 3D scene owns a WebGL context and should be created once.
createRoot(document.getElementById('root')).render(<App />)
