import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function TicketLifecycle() {
  const steps = [
    {
      number: 1,
      title: 'Subscriber Reports Issue',
      description: 'A customer reports a problem or requests support',
      icon: AlertCircle,
      color: 'bg-red-100 text-red-600'
    },
    {
      number: 2,
      title: 'Ticket Created with Priority',
      description: 'System automatically creates a ticket and assigns priority level',
      icon: Clock,
      color: 'bg-yellow-100 text-yellow-600'
    },
    {
      number: 3,
      title: 'Assigned to Employee',
      description: 'Ticket is routed to the appropriate support team member',
      icon: Clock,
      color: 'bg-blue-100 text-blue-600'
    },
    {
      number: 4,
      title: 'Status Changes: To Do → In Progress → Closed',
      description: 'Support team tracks ticket progress through workflow stages',
      icon: Clock,
      color: 'bg-purple-100 text-purple-600'
    },
    {
      number: 5,
      title: 'Resolution Recorded',
      description: 'Final resolution and notes are documented in the ticket',
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600'
    }
  ];

  const statuses = [
    {
      name: 'To Do',
      color: 'bg-yellow-50 border-yellow-200',
      description: 'Ticket created and pending initial review',
      icon: 'bg-yellow-100 text-yellow-700'
    },
    {
      name: 'In Progress',
      color: 'bg-blue-50 border-blue-200',
      description: 'Support team actively working on the issue',
      icon: 'bg-blue-100 text-blue-700'
    },
    {
      name: 'Closed',
      color: 'bg-green-50 border-green-200',
      description: 'Issue resolved and ticket completed',
      icon: 'bg-green-100 text-green-700'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Ticket Lifecycle</h1>
        <p className="text-slate-500 text-sm mt-1">Understand the complete ticket workflow from creation to resolution</p>
      </div>

      {/* Business Flow */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-8">Business Flow</h2>
        <div className="space-y-6">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="flex gap-6">
                <div className="flex flex-col items-center">
                  <div className={`${step.color} rounded-full p-3 mb-2`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  {index < steps.length - 1 && (
                    <div className="w-1 h-16 bg-gradient-to-b from-slate-300 to-slate-200"></div>
                  )}
                </div>
                <div className="flex-1 pt-2">
                  <h3 className="text-lg font-bold text-slate-800 mb-2">
                    Step {step.number}: {step.title}
                  </h3>
                  <p className="text-slate-600">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Status Types */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-8">Status Types</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {statuses.map((status) => (
            <div key={status.name} className={`${status.color} border rounded-lg p-6`}>
              <div className={`${status.icon} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                {status.name === 'To Do' && <AlertCircle className="w-6 h-6" />}
                {status.name === 'In Progress' && <Clock className="w-6 h-6" />}
                {status.name === 'Closed' && <CheckCircle className="w-6 h-6" />}
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">{status.name}</h3>
              <p className="text-slate-600 text-sm">{status.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Priority Levels */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-8">Priority Levels</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="bg-red-100 text-red-700 w-12 h-12 rounded-lg flex items-center justify-center mb-4 font-bold text-lg">
              ⚡
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">High</h3>
            <p className="text-slate-600 text-sm">Critical issues requiring immediate attention and resolution</p>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
            <div className="bg-orange-100 text-orange-700 w-12 h-12 rounded-lg flex items-center justify-center mb-4 font-bold text-lg">
              ⚠️
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Medium</h3>
            <p className="text-slate-600 text-sm">Standard issues that should be resolved in normal timeframe</p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <div className="bg-green-100 text-green-700 w-12 h-12 rounded-lg flex items-center justify-center mb-4 font-bold text-lg">
              ℹ️
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Low</h3>
            <p className="text-slate-600 text-sm">Minor issues that can be addressed when resources permit</p>
          </div>
        </div>
      </div>

      {/* Timeline Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-8">
        <h3 className="text-lg font-bold text-blue-900 mb-4">Response Time Guidelines</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="font-semibold text-blue-900">High Priority</p>
            <p className="text-blue-800 text-sm mt-1">Initial response: 30 minutes</p>
            <p className="text-blue-800 text-sm">Resolution target: 4 hours</p>
          </div>
          <div>
            <p className="font-semibold text-blue-900">Medium Priority</p>
            <p className="text-blue-800 text-sm mt-1">Initial response: 2 hours</p>
            <p className="text-blue-800 text-sm">Resolution target: 24 hours</p>
          </div>
          <div>
            <p className="font-semibold text-blue-900">Low Priority</p>
            <p className="text-blue-800 text-sm mt-1">Initial response: 8 hours</p>
            <p className="text-blue-800 text-sm">Resolution target: 3-5 days</p>
          </div>
        </div>
      </div>

      {/* Workflow Diagram */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-8">Ticket Flow Diagram</h2>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="bg-yellow-100 text-yellow-800 rounded-lg px-6 py-3 font-semibold text-center flex-1">
            To Do
            <div className="text-xs font-normal mt-1">Pending</div>
          </div>
          <div className="hidden md:block text-slate-400 text-2xl">→</div>
          <div className="bg-blue-100 text-blue-800 rounded-lg px-6 py-3 font-semibold text-center flex-1">
            In Progress
            <div className="text-xs font-normal mt-1">Working</div>
          </div>
          <div className="hidden md:block text-slate-400 text-2xl">→</div>
          <div className="bg-green-100 text-green-800 rounded-lg px-6 py-3 font-semibold text-center flex-1">
            Closed
            <div className="text-xs font-normal mt-1">Resolved</div>
          </div>
        </div>
      </div>

      {/* Key Tips */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-8">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Key Tips for Efficient Ticket Management</h3>
        <ul className="space-y-3 text-slate-700">
          <li className="flex gap-3">
            <span className="text-blue-600 font-bold">✓</span>
            <span>Always set appropriate priority based on issue impact and urgency</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-600 font-bold">✓</span>
            <span>Assign tickets to the most qualified team member immediately</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-600 font-bold">✓</span>
            <span>Update ticket status regularly to maintain transparency</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-600 font-bold">✓</span>
            <span>Document detailed resolution notes for future reference</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-600 font-bold">✓</span>
            <span>Close tickets only after confirming subscriber satisfaction</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
