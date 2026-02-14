import { v4 as uuidv4 } from 'uuid';

export class DecisionEngine {
  constructor() {
    this.rules = [];
    this.decisionHistory = [];
    this.initializeDefaultRules();
  }

  initializeDefaultRules() {
    // Default rules for automated decision-making
    this.rules = [
      {
        id: uuidv4(),
        name: 'High Priority Task Rule',
        condition: {
          field: 'priority',
          operator: 'equals',
          value: 'high'
        },
        action: {
          type: 'route',
          target: 'immediate_processing',
          assignTo: 'senior_agent'
        },
        priority: 1,
        active: true
      },
      {
        id: uuidv4(),
        name: 'Low Value Order Rule',
        condition: {
          field: 'orderValue',
          operator: 'lessThan',
          value: 100
        },
        action: {
          type: 'auto_approve',
          workflow: 'standard_fulfillment'
        },
        priority: 2,
        active: true
      },
      {
        id: uuidv4(),
        name: 'Urgent Deadline Rule',
        condition: {
          field: 'deadline',
          operator: 'withinHours',
          value: 24
        },
        action: {
          type: 'escalate',
          notify: ['manager', 'team_lead']
        },
        priority: 1,
        active: true
      }
    ];
  }

  addRule(ruleData) {
    const rule = {
      id: uuidv4(),
      name: ruleData.name || 'Untitled Rule',
      condition: ruleData.condition,
      action: ruleData.action,
      priority: ruleData.priority || 10,
      active: ruleData.active !== undefined ? ruleData.active : true,
      createdAt: new Date().toISOString()
    };

    this.rules.push(rule);
    this.rules.sort((a, b) => a.priority - b.priority);
    return rule;
  }

  getAllRules() {
    return this.rules.filter(r => r.active);
  }

  evaluate(context) {
    const decision = {
      id: uuidv4(),
      context,
      matchedRules: [],
      action: null,
      confidence: 0,
      timestamp: new Date().toISOString()
    };

    // Evaluate rules in priority order
    for (const rule of this.rules) {
      if (!rule.active) continue;

      if (this.evaluateCondition(rule.condition, context)) {
        decision.matchedRules.push(rule.id);
        decision.action = rule.action;
        decision.confidence = 1 - (rule.priority / 100);
        break; // Use first matching rule
      }
    }

    // If no rule matched, use default action
    if (!decision.action) {
      decision.action = {
        type: 'manual_review',
        reason: 'No matching rule found'
      };
      decision.confidence = 0.5;
    }

    this.decisionHistory.push(decision);
    
    // Keep only last 1000 decisions
    if (this.decisionHistory.length > 1000) {
      this.decisionHistory.shift();
    }

    return decision;
  }

  evaluateCondition(condition, context) {
    const { field, operator, value } = condition;
    const fieldValue = this.getNestedValue(context, field);

    switch (operator) {
      case 'equals':
        return fieldValue === value;
      case 'notEquals':
        return fieldValue !== value;
      case 'greaterThan':
        return Number(fieldValue) > Number(value);
      case 'lessThan':
        return Number(fieldValue) < Number(value);
      case 'greaterThanOrEqual':
        return Number(fieldValue) >= Number(value);
      case 'lessThanOrEqual':
        return Number(fieldValue) <= Number(value);
      case 'contains':
        return String(fieldValue).includes(String(value));
      case 'exists':
        return fieldValue !== undefined && fieldValue !== null;
      case 'withinHours':
        if (!fieldValue) return false;
        const deadline = new Date(fieldValue);
        const now = new Date();
        const hoursUntil = (deadline - now) / (1000 * 60 * 60);
        return hoursUntil <= Number(value) && hoursUntil > 0;
      default:
        return false;
    }
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((current, prop) => current?.[prop], obj);
  }

  getDecisionHistory(limit = 100) {
    return this.decisionHistory.slice(-limit);
  }

  deleteRule(ruleId) {
    const index = this.rules.findIndex(r => r.id === ruleId);
    if (index !== -1) {
      this.rules.splice(index, 1);
      return true;
    }
    return false;
  }
}
