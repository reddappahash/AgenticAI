import React, { useState, useEffect } from 'react';
import { Plus, Play, Trash2, Eye } from 'lucide-react';
import { api } from '../services/api';
import WorkflowModal from './WorkflowModal';

function Workflows() {
  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [executing, setExecuting] = useState(new Set());

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      const response = await api.get('/workflows');
      setWorkflows(response.data);
    } catch (error) {
      console.error('Failed to load workflows:', error);
    }
  };

  const handleCreateWorkflow = async (workflowData) => {
    try {
      await api.post('/workflows', workflowData);
      loadWorkflows();
      setShowModal(false);
    } catch (error) {
      console.error('Failed to create workflow:', error);
      alert('Failed to create workflow');
    }
  };

  const handleExecuteWorkflow = async (workflowId) => {
    setExecuting(prev => new Set(prev).add(workflowId));
    try {
      const response = await api.post(`/workflows/${workflowId}/execute`, {
        context: {
          orderId: `ORD-${Date.now()}`,
          customerId: 'CUST-123',
          orderValue: 150
        }
      });
      alert(`Workflow executed! Execution ID: ${response.data.id}`);
    } catch (error) {
      console.error('Failed to execute workflow:', error);
      alert('Failed to execute workflow');
    } finally {
      setExecuting(prev => {
        const newSet = new Set(prev);
        newSet.delete(workflowId);
        return newSet;
      });
    }
  };

  const handleDeleteWorkflow = async (workflowId) => {
    if (!window.confirm('Are you sure you want to delete this workflow?')) {
      return;
    }
    try {
      await api.delete(`/workflows/${workflowId}`);
      loadWorkflows();
    } catch (error) {
      console.error('Failed to delete workflow:', error);
      alert('Failed to delete workflow');
    }
  };

  return (
    <div>
      <div className="card-header">
        <h2 className="card-title">Workflows</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={20} />
          Create Workflow
        </button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Steps</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {workflows.map(workflow => (
              <tr key={workflow.id}>
                <td>{workflow.name}</td>
                <td>{workflow.description || 'No description'}</td>
                <td>{workflow.steps?.length || 0}</td>
                <td>
                  <span className={`badge badge-${workflow.status === 'active' ? 'completed' : 'pending'}`}>
                    {workflow.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="btn btn-secondary"
                      onClick={() => setSelectedWorkflow(workflow)}
                      title="View Details"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleExecuteWorkflow(workflow.id)}
                      disabled={executing.has(workflow.id)}
                      title="Execute"
                    >
                      <Play size={16} />
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDeleteWorkflow(workflow.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <WorkflowModal
          onClose={() => setShowModal(false)}
          onSave={handleCreateWorkflow}
        />
      )}

      {selectedWorkflow && (
        <div className="modal-overlay" onClick={() => setSelectedWorkflow(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{selectedWorkflow.name}</h3>
              <button className="close-btn" onClick={() => setSelectedWorkflow(null)}>×</button>
            </div>
            <div>
              <p><strong>Description:</strong> {selectedWorkflow.description || 'No description'}</p>
              <p><strong>Status:</strong> {selectedWorkflow.status}</p>
              <p><strong>Steps:</strong></p>
              <ol style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                {selectedWorkflow.steps?.map((step, idx) => (
                  <li key={idx} style={{ marginBottom: '0.5rem' }}>
                    <strong>{step.name}</strong> ({step.type})
                    {step.onSuccess && <span> → {step.onSuccess}</span>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Workflows;
