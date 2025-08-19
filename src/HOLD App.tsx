import { useState } from 'react'
import './App.css'

function App() {

  return (
    <div className="app">
      <header className="app-header">
        <h1>Sense Editor App</h1>
        <p>A powerful sensory experience editor</p>
      </header>
      
      <main className="app-main">
        <div className="editor-container">
          <h2>Welcome to your Sense Editor</h2>
          <p>Start building your sensory experience here.</p>
        </div>
      </main>
    </div>
  )
}

export default App