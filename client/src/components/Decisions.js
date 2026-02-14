import React, { useState, useEffect } from 'react';
import { Plus, Brain, TrendingUp } from 'lucide-react';
import { api } from '../services/api';

function Decisions() {
  const [decisions, setDecisions] = useState([]);
  const [rules, setRules] = useState([]);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [testContext, setTestContext] = useState({
    priority: 'high',
    orderValue: 150,
    deadline: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString()
  });

  useEffect(() => {
    loadDecisions();
    loadRules();
  }, []);

  const loadDecisions = async () => {
    try {
      const response = await api.get('/decisions');
      setDecisions(response.data);
    } catch (error) {
      console.error('Failed to load decisions:', error);
    }
  };

  const loadRules = async () => {
    try {
      const response = await api.get('/rules');
      setRules(response.data);
    } catch (error) {
      console.error('Failed to load rules:', error);
    }
  };

  const handleEvaluateDecision = async () => {
    try {
      const response = await api.post('/decisions/evaluate', testContext);
      loadDecisions();
      alert(`Decision made: ${response.data.action.type} (Confidence: ${(response.data.confidence * 100).toFixed(0)}%)`);
    } catch (error) {
      console.error('Failed to evaluate decision:', error);
      alert('Failed to evaluate decision');
    }
  };

  const handleCreateRule = async (ruleData) => {
    try {
      await api.post('/rules', ruleData);
      loadRules();
      setShowRuleModal(false);
    } catch (error) {
      console.error('Failed to create rule:', error);
      alert('Failed to create rule');
    }
  };

  return (
    <div>
      <div className="card-header">
        <h2 className="card-title">Decision Engine</h2>
        <button className="btn btn-primary" onClick={() => setShowRuleModal(true)}>
          <Plus size={20} />
          Add Rule
        </button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 className="card-title" style={{ marginBottom: '1rem' }}>Test Decision Making</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="form-select"
              value={testContext.priority}
              onChange={(e) => setTestContext({ ...testContext, priority: e.target.value })}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Order Value</label>
            <input
              type="number"
              className="form-input"
              value={testContext.orderValue}
              onChange={(e) => setTestContext({ ...testContext, orderValue: parseInt(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Deadline (hours from now)</label>
            <input
              type="number"
              className="form-input"
              value={Math.round((new Date(testContext.deadline) - new Date()) / (1000 * 60 * 60))}
              onChange={(e) => {
                const hours = parseInt(e.target.value);
                const deadline = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
                setTestContext({ ...testContext, deadline });
              }}
            />
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleEvaluateDecision}>
          <Brain size={20} />
          Evaluate Decision
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 className="card-title">Active Rules</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Condition</th>
                <th>Action</th>
                <th>Priority</th>
              </tr>
            </thead>
            <tbody>
              {rules.map(rule => (
                <tr key={rule.id}>
                  <td>{rule.name}</td>
                  <td>
                    {rule.condition.field} {rule.condition.operator} {rule.condition.value}
                  </td>
                  <td>{rule.action.type}</td>
                  <td>{rule.priority}</td>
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
                <th>Matched Rules</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {decisions.slice(-10).reverse().map(decision => (
                <tr key={decision.id}>
                  <td>
                    <strong>{decision.action?.type || 'N/A'}</strong>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{
                        width: '60px',
                        height: '8px',
                        background: '#e0e0e0',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${decision.confidence * 100}%`,
                          height: '100%',
                          background: decision.confidence > 0.7 ? '#10b981' : decision.confidence > 0.4 ? '#f59e0b' : '#ef4444'
                        }} />
                      </div>
                      {(decision.confidence * 100).toFixed(0)}%
                    </div>
                  </td>
                  <td>{decision.matchedRules?.length || 0}</td>
                  <td>{new Date(decision.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showRuleModal && (
        <RuleModal
          onClose={() => setShowRuleModal(false)}
          onSave={handleCreateRule}
        />
      )}
    </div>
  );
}

function RuleModal({ onClose, onSave }) {
  const [rule, setRule] = useState({
    name: '',
    condition: { field: '', operator: 'equals', value: '' },
    action: { type: 'route', target: '' },
    priority: 10
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(rule);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Create Decision Rule</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Rule Name</label>
            <input
              type="text"
              className="form-input"
              value={rule.name}
              onChange={(e) => setRule({ ...rule, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Condition Field</label>
            <input
              type="text"
              className="form-input"
              value={rule.condition.field}
              onChange={(e) => setRule({
                ...rule,
                condition: { ...rule.condition, field: e.target.value }
              })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Operator</label>
            <select
              className="form-select"
              value={rule.condition.operator}
              onChange={(e) => setRule({
                ...rule,
                condition: { ...rule.condition, operator: e.target.value }
              })}
            >
              <option value="equals">Equals</option>
              <option value="notEquals">Not Equals</option>
              <option value="greaterThan">Greater Than</option>
              <option value="lessThan">Less Than</option>
              <option value="contains">Contains</option>
              <option value="exists">Exists</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Value</label>
            <input
              type="text"
              className="form-input"
              value={rule.condition.value}
              onChange={(e) => setRule({
                ...rule,
                condition: { ...rule.condition, value: e.target.value }
              })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Action Type</label>
            <input
              type="text"
              className="form-input"
              value={rule.action.type}
              onChange={(e) => setRule({
                ...rule,
                action: { ...rule.action, type: e.target.value }
              })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Priority (lower = higher priority)</label>
            <input
              type="number"
              className="form-input"
              value={rule.priority}
              onChange={(e) => setRule({ ...rule, priority: parseInt(e.target.value) })}
              required
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Rule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Decisions;
