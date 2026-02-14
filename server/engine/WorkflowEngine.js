import { v4 as uuidv4 } from 'uuid';

export class WorkflowEngine {
  constructor() {
    this.workflows = new Map();
    this.executions = new Map();
    this.initializeSampleWorkflows();
  }

  initializeSampleWorkflows() {
    // Sample workflow: Order Processing
    const orderWorkflow = {
      id: uuidv4(),
      name: 'Order Processing Workflow',
      description: 'Automated order processing with validation and fulfillment',
      steps: [
        {
          id: 'validate',
          name: 'Validate Order',
          type: 'validation',
          action: 'validateOrder',
          conditions: [],
          onSuccess: 'process_payment',
          onFailure: 'reject_order'
        },
        {
          id: 'process_payment',
          name: 'Process Payment',
          type: 'payment',
          action: 'processPayment',
          conditions: [{ field: 'paymentMethod', operator: 'exists' }],
          onSuccess: 'fulfill_order',
          onFailure: 'payment_failed'
        },
        {
          id: 'fulfill_order',
          name: 'Fulfill Order',
          type: 'fulfillment',
          action: 'fulfillOrder',
          conditions: [],
          onSuccess: 'send_notification',
          onFailure: 'escalate'
        },
        {
          id: 'send_notification',
          name: 'Send Notification',
          type: 'notification',
          action: 'sendEmail',
          conditions: [],
          onSuccess: null,
          onFailure: null
        }
      ],
      status: 'active',
      createdAt: new Date().toISOString()
    };

    this.workflows.set(orderWorkflow.id, orderWorkflow);
  }

  createWorkflow(data) {
    const workflow = {
      id: uuidv4(),
      name: data.name || 'Untitled Workflow',
      description: data.description || '',
      steps: data.steps || [],
      status: data.status || 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.workflows.set(workflow.id, workflow);
    return workflow;
  }

  getWorkflow(id) {
    return this.workflows.get(id);
  }

  getAllWorkflows() {
    return Array.from(this.workflows.values());
  }

  deleteWorkflow(id) {
    return this.workflows.delete(id);
  }

  async executeWorkflow(workflowId, context = {}) {
    const workflow = this.workflows.get(workflowId);
    if (!workflow) {
      throw new Error('Workflow not found');
    }

    const executionId = uuidv4();
    const execution = {
      id: executionId,
      workflowId,
      status: 'running',
      currentStep: null,
      completedSteps: [],
      context,
      startedAt: new Date().toISOString(),
      logs: []
    };

    this.executions.set(executionId, execution);

    try {
      // Execute workflow steps sequentially
      let currentStepIndex = 0;
      let shouldContinue = true;

      while (shouldContinue && currentStepIndex < workflow.steps.length) {
        const step = workflow.steps[currentStepIndex];
        execution.currentStep = step.id;
        
        execution.logs.push({
          timestamp: new Date().toISOString(),
          step: step.id,
          message: `Executing step: ${step.name}`,
          level: 'info'
        });

        // Simulate step execution
        const stepResult = await this.executeStep(step, context);

        execution.completedSteps.push({
          stepId: step.id,
          result: stepResult,
          completedAt: new Date().toISOString()
        });

        // Determine next step based on result
        if (stepResult.success) {
          if (step.onSuccess) {
            const nextStepIndex = workflow.steps.findIndex(s => s.id === step.onSuccess);
            if (nextStepIndex !== -1) {
              currentStepIndex = nextStepIndex;
            } else {
              shouldContinue = false;
            }
          } else {
            shouldContinue = false;
          }
        } else {
          if (step.onFailure) {
            const nextStepIndex = workflow.steps.findIndex(s => s.id === step.onFailure);
            if (nextStepIndex !== -1) {
              currentStepIndex = nextStepIndex;
            } else {
              shouldContinue = false;
            }
          } else {
            shouldContinue = false;
          }
        }
      }

      execution.status = 'completed';
      execution.completedAt = new Date().toISOString();
      execution.logs.push({
        timestamp: new Date().toISOString(),
        message: 'Workflow execution completed',
        level: 'success'
      });

    } catch (error) {
      execution.status = 'failed';
      execution.error = error.message;
      execution.completedAt = new Date().toISOString();
      execution.logs.push({
        timestamp: new Date().toISOString(),
        message: `Workflow execution failed: ${error.message}`,
        level: 'error'
      });
    }

    return execution;
  }

  async executeStep(step, context) {
    // Simulate step execution with delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    // Simulate different outcomes based on step type
    let success = true;
    if (step.type === 'validation') {
      success = context.orderId && context.orderId.length > 0;
    } else if (step.type === 'payment') {
      success = Math.random() > 0.1; // 90% success rate
    }

    return {
      success,
      output: {
        stepId: step.id,
        timestamp: new Date().toISOString(),
        data: context
      }
    };
  }

  getExecution(id) {
    return this.executions.get(id);
  }

  getAllExecutions() {
    return Array.from(this.executions.values());
  }
}
