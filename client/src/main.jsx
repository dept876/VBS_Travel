import React from 'react' // Import React core
import ReactDOM from 'react-dom/client' // Import ReactDOM để render vào DOM
import App from './App' // Import component chính của ứng dụng
import './index.css' // Import global styles

// Render ứng dụng vào DOM
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
