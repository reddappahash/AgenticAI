import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { WorkflowEngine } from './engine/WorkflowEngine.js';
import { DecisionEngine } from './engine/DecisionEngine.js';
import { TaskManager } from './engine/TaskManager.js';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

// Initialize engines
const workflowEngine = new WorkflowEngine();
const decisionEngine = new DecisionEngine();
const taskManager = new TaskManager();

// WebSocket for real-time updates
const clients = new Set();
wss.on('connection', (ws) => {
  clients.add(ws);
  ws.on('close', () => clients.delete(ws));
});

function broadcast(data) {
  clients.forEach(client => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
}

// API Routes

// Workflows
app.get('/api/workflows', (req, res) => {
  res.json(workflowEngine.getAllWorkflows());
});

app.post('/api/workflows', (req, res) => {
  const workflow = workflowEngine.createWorkflow(req.body);
  broadcast({ type: 'workflow_created', data: workflow });
  res.json(workflow);
});

app.get('/api/workflows/:id', (req, res) => {
  const workflow = workflowEngine.getWorkflow(req.params.id);
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }
  res.json(workflow);
});

app.post('/api/workflows/:id/execute', async (req, res) => {
  try {
    const result = await workflowEngine.executeWorkflow(req.params.id, req.body.context || {});
    broadcast({ type: 'workflow_executed', data: result });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/workflows/:id', (req, res) => {
  workflowEngine.deleteWorkflow(req.params.id);
  broadcast({ type: 'workflow_deleted', data: { id: req.params.id } });
  res.json({ success: true });
});

// Tasks
app.get('/api/tasks', (req, res) => {
  res.json(taskManager.getAllTasks());
});

app.post('/api/tasks', (req, res) => {
  const task = taskManager.createTask(req.body);
  broadcast({ type: 'task_created', data: task });
  res.json(task);
});

app.get('/api/tasks/:id', (req, res) => {
  const task = taskManager.getTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

app.put('/api/tasks/:id', (req, res) => {
  const task = taskManager.updateTask(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  broadcast({ type: 'task_updated', data: task });
  res.json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
  const deleted = taskManager.deleteTask(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Task not found' });
  }
  broadcast({ type: 'task_deleted', data: { id: req.params.id } });
  res.json({ success: true });
});

// Decisions
app.get('/api/decisions', (req, res) => {
  res.json(decisionEngine.getDecisionHistory());
});

app.post('/api/decisions/evaluate', (req, res) => {
  const decision = decisionEngine.evaluate(req.body);
  broadcast({ type: 'decision_made', data: decision });
  res.json(decision);
});

// Rules
app.get('/api/rules', (req, res) => {
  res.json(decisionEngine.getAllRules());
});

app.post('/api/rules', (req, res) => {
  const rule = decisionEngine.addRule(req.body);
  broadcast({ type: 'rule_added', data: rule });
  res.json(rule);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    workflows: workflowEngine.getAllWorkflows().length,
    tasks: taskManager.getAllTasks().length,
    rules: decisionEngine.getAllRules().length
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Agentic AI Server running on http://localhost:${PORT}`);
});
