import { v4 as uuidv4 } from 'uuid';

export class TaskManager {
  constructor() {
    this.tasks = new Map();
    this.initializeSampleTasks();
  }

  initializeSampleTasks() {
    // Sample tasks
    const sampleTasks = [
      {
        id: uuidv4(),
        title: 'Review Q4 Financial Report',
        description: 'Analyze and validate quarterly financial data',
        priority: 'high',
        status: 'pending',
        assignee: null,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ['finance', 'review'],
        dependencies: [],
        createdAt: new Date().toISOString()
      },
      {
        id: uuidv4(),
        title: 'Update Customer Database',
        description: 'Sync customer records with latest information',
        priority: 'medium',
        status: 'in_progress',
        assignee: 'system',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ['data', 'maintenance'],
        dependencies: [],
        createdAt: new Date().toISOString()
      },
      {
        id: uuidv4(),
        title: 'Deploy New Feature',
        description: 'Release v2.1.0 to production',
        priority: 'high',
        status: 'pending',
        assignee: null,
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ['deployment', 'feature'],
        dependencies: ['test_feature'],
        createdAt: new Date().toISOString()
      }
    ];

    sampleTasks.forEach(task => this.tasks.set(task.id, task));
  }

  createTask(taskData) {
    const task = {
      id: uuidv4(),
      title: taskData.title || 'Untitled Task',
      description: taskData.description || '',
      priority: taskData.priority || 'medium',
      status: taskData.status || 'pending',
      assignee: taskData.assignee || null,
      dueDate: taskData.dueDate || null,
      tags: taskData.tags || [],
      dependencies: taskData.dependencies || [],
      metadata: taskData.metadata || {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.tasks.set(task.id, task);
    return task;
  }

  getTask(id) {
    return this.tasks.get(id);
  }

  getAllTasks(filters = {}) {
    let tasks = Array.from(this.tasks.values());

    if (filters.status) {
      tasks = tasks.filter(t => t.status === filters.status);
    }

    if (filters.priority) {
      tasks = tasks.filter(t => t.priority === filters.priority);
    }

    if (filters.assignee) {
      tasks = tasks.filter(t => t.assignee === filters.assignee);
    }

    if (filters.tag) {
      tasks = tasks.filter(t => t.tags.includes(filters.tag));
    }

    // Sort by priority and due date
    tasks.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      return 0;
    });

    return tasks;
  }

  updateTask(id, updates) {
    const task = this.tasks.get(id);
    if (!task) {
      return null;
    }

    const updatedTask = {
      ...task,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  deleteTask(id) {
    return this.tasks.delete(id);
  }

  getTasksByStatus(status) {
    return this.getAllTasks({ status });
  }

  getTasksByPriority(priority) {
    return this.getAllTasks({ priority });
  }

  getOverdueTasks() {
    const now = new Date();
    return Array.from(this.tasks.values()).filter(task => {
      if (!task.dueDate) return false;
      return new Date(task.dueDate) < now && task.status !== 'completed';
    });
  }

  getTaskStatistics() {
    const tasks = Array.from(this.tasks.values());
    return {
      total: tasks.length,
      byStatus: {
        pending: tasks.filter(t => t.status === 'pending').length,
        in_progress: tasks.filter(t => t.status === 'in_progress').length,
        completed: tasks.filter(t => t.status === 'completed').length,
        cancelled: tasks.filter(t => t.status === 'cancelled').length
      },
      byPriority: {
        high: tasks.filter(t => t.priority === 'high').length,
        medium: tasks.filter(t => t.priority === 'medium').length,
        low: tasks.filter(t => t.priority === 'low').length
      },
      overdue: this.getOverdueTasks().length
    };
  }
}
