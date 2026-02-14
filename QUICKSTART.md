# Quick Start Guide

## Installation

1. **Install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Start the application:**
   ```bash
   npm run dev
   ```
   
   This will start:
   - Backend server on `http://localhost:3001`
   - Frontend application on `http://localhost:3000`

## First Steps

1. **Open the application** in your browser at `http://localhost:3000`

2. **Explore the Dashboard** - View system statistics and recent activity

3. **Create a Workflow:**
   - Navigate to "Workflows"
   - Click "Create Workflow"
   - Fill in the details and save
   - Click the play button to execute

4. **Manage Tasks:**
   - Go to "Tasks" section
   - Create new tasks with priorities and due dates
   - Filter by status or priority
   - Update task status as work progresses

5. **Configure Decision Rules:**
   - Visit "Decisions" section
   - View existing rules
   - Create new rules for automated decision-making
   - Test decisions with different contexts

## Key Features

### Workflow Automation
- Create multi-step workflows with conditional logic
- Execute workflows with custom context
- Track workflow execution in real-time

### Task Management
- Organize tasks by priority and status
- Assign tasks to team members
- Set due dates and track progress
- Filter and search tasks

### Decision Engine
- Define rules for automated decision-making
- Test decisions with different scenarios
- View decision history and confidence scores
- Priority-based rule evaluation

## API Examples

### Create a Workflow
```bash
curl -X POST http://localhost:3001/api/workflows \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Customer Onboarding",
    "description": "Automated customer onboarding process",
    "status": "active"
  }'
```

### Execute a Workflow
```bash
curl -X POST http://localhost:3001/api/workflows/{workflowId}/execute \
  -H "Content-Type: application/json" \
  -d '{
    "context": {
      "orderId": "ORD-12345",
      "customerId": "CUST-001",
      "orderValue": 250
    }
  }'
```

### Create a Task
```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Review Quarterly Report",
    "description": "Analyze Q4 financial data",
    "priority": "high",
    "dueDate": "2026-02-20T00:00:00.000Z"
  }'
```

### Evaluate a Decision
```bash
curl -X POST http://localhost:3001/api/decisions/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "priority": "high",
    "orderValue": 150,
    "deadline": "2026-02-14T12:00:00.000Z"
  }'
```

## Architecture

- **Backend**: Express.js server with WebSocket support for real-time updates
- **Frontend**: React application with modern UI components
- **Engines**: 
  - WorkflowEngine: Manages workflow execution
  - DecisionEngine: Handles rule-based decision making
  - TaskManager: Organizes and tracks tasks

## Next Steps

- Customize workflows for your specific use cases
- Add more decision rules based on your business logic
- Integrate with external APIs and services
- Extend the system with additional automation features
