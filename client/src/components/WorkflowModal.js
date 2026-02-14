import React, { useState } from 'react';

function WorkflowModal({ onClose, onSave }) {
  const [workflow, setWorkflow] = useState({
    name: '',
    description: '',
    status: 'draft',
    steps: []
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(workflow);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Create Workflow</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Workflow Name</label>
            <input
              type="text"
              className="form-input"
              value={workflow.name}
              onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={workflow.description}
              onChange={(e) => setWorkflow({ ...workflow, description: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={workflow.status}
              onChange={(e) => setWorkflow({ ...workflow, status: e.target.value })}
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
            </select>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Workflow
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default WorkflowModal;
