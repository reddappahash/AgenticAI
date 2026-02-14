import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Workflows from './components/Workflows';
import Tasks from './components/Tasks';
import Decisions from './components/Decisions';
import { Activity, Workflow, CheckSquare, Brain } from 'lucide-react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="nav-brand">
            <Brain className="nav-icon" />
            <h1>Agentic AI</h1>
          </div>
          <div className="nav-links">
            <Link 
              to="/" 
              className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <Activity size={20} />
              Dashboard
            </Link>
            <Link 
              to="/workflows" 
              className={`nav-link ${activeTab === 'workflows' ? 'active' : ''}`}
              onClick={() => setActiveTab('workflows')}
            >
              <Workflow size={20} />
              Workflows
            </Link>
            <Link 
              to="/tasks" 
              className={`nav-link ${activeTab === 'tasks' ? 'active' : ''}`}
              onClick={() => setActiveTab('tasks')}
            >
              <CheckSquare size={20} />
              Tasks
            </Link>
            <Link 
              to="/decisions" 
              className={`nav-link ${activeTab === 'decisions' ? 'active' : ''}`}
              onClick={() => setActiveTab('decisions')}
            >
              <Brain size={20} />
              Decisions
            </Link>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/workflows" element={<Workflows />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/decisions" element={<Decisions />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
