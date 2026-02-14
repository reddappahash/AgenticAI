import React, { useState, useEffect } from 'react';
import { Activity, Workflow, CheckSquare, Brain, TrendingUp } from 'lucide-react';
import { api } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe'];

function Dashboard() {
  const [stats, setStats] = useState({
    workflows: 0,
    tasks: 0,
    rules: 0,
    decisions: 0
  });
  const [taskStats, setTaskStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [recentDecisions, setRecentDecisions] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [workflows, tasks, rules, decisions] = await Promise.all([
        api.get('/workflows'),
        api.get('/tasks'),
        api.get('/rules'),
        api.get('/decisions')
      ]);

      setStats({
        workflows: workflows.data.length,
        tasks: tasks.data.length,
        rules: rules.data.length,
        decisions: decisions.data.length
      });

      // Calculate task statistics
      const taskData = tasks.data;
      const byStatus = {
        pending: taskData.filter(t => t.status === 'pending').length,
        in_progress: taskData.filter(t => t.status === 'in_progress').length,
        completed: taskData.filter(t => t.status === 'completed').length,
        cancelled: taskData.filter(t => t.status === 'cancelled').length
      };

      const byPriority = {
        high: taskData.filter(t => t.priority === 'high').length,
        medium: taskData.filter(t => t.priority === 'medium').length,
        low: taskData.filter(t => t.priority === 'low').length
      };

      setTaskStats({ byStatus, byPriority });
      setRecentTasks(taskData.slice(0, 5));
      setRecentDecisions(decisions.data.slice(-5).reverse());
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const statusData = taskStats ? Object.entries(taskStats.byStatus).map(([name, value]) => ({ name, value })) : [];
  const priorityData = taskStats ? Object.entries(taskStats.byPriority).map(([name, value]) => ({ name, value })) : [];

  return (
    <div>
      <div className="card-header">
        <h2 className="card-title">Dashboard</h2>
        <TrendingUp className="nav-icon" />
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Workflow size={32} color="#667eea" />
          <div className="stat-value">{stats.workflows}</div>
          <div className="stat-label">Active Workflows</div>
        </div>
        <div className="stat-card">
          <CheckSquare size={32} color="#764ba2" />
          <div className="stat-value">{stats.tasks}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <Brain size={32} color="#f093fb" />
          <div className="stat-value">{stats.rules}</div>
          <div className="stat-label">Decision Rules</div>
        </div>
        <div className="stat-card">
          <Activity size={32} color="#4facfe" />
          <div className="stat-value">{stats.decisions}</div>
          <div className="stat-label">Decisions Made</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 className="card-title">Tasks by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="card-title">Tasks by Priority</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 className="card-title">Recent Tasks</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentTasks.map(task => (
                <tr key={task.id}>
                  <td>{task.title}</td>
                  <td>
                    <span className={`badge badge-${task.priority}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${task.status.replace('_', '-')}`}>
                      {task.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 className="card-title">Recent Decisions</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Confidence</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {recentDecisions.map(decision => (
                <tr key={decision.id}>
                  <td>{decision.action?.type || 'N/A'}</td>
                  <td>{(decision.confidence * 100).toFixed(0)}%</td>
                  <td>{new Date(decision.timestamp).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
