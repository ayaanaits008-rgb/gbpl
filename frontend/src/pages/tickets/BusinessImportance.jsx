import { TrendingUp, Users, Clock, Zap, BarChart3, Archive } from 'lucide-react';

export default function BusinessImportance() {
  const benefits = [
    {
      icon: TrendingUp,
      title: 'Organized Tracking',
      description: 'Centralized system to track all customer issues and requests',
      color: 'bg-blue-100 text-blue-600'
    },
    {
      icon: Clock,
      title: 'Faster Resolution',
      description: 'Streamlined workflow reduces time to resolve customer issues',
      color: 'bg-green-100 text-green-600'
    },
    {
      icon: Zap,
      title: 'Priority Handling',
      description: 'Smart prioritization ensures critical issues get immediate attention',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Users,
      title: 'Employee Accountability',
      description: 'Clear assignment and tracking of responsibility for ticket resolution',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      icon: BarChart3,
      title: 'Quality Monitoring',
      description: 'Track metrics and performance to continuously improve service quality',
      color: 'bg-orange-100 text-orange-600'
    },
    {
      icon: Archive,
      title: 'History Tracking',
      description: 'Maintain complete audit trail of all tickets and resolutions',
      color: 'bg-indigo-100 text-indigo-600'
    }
  ];

  const userRoles = [
    {
      role: 'ISP Support Teams',
      tasks: [
        'Receive and categorize incoming tickets',
        'Prioritize issues based on impact',
        'Communicate with customers',
        'Track ticket progress'
      ]
    },
    {
      role: 'Field Engineers',
      tasks: [
        'Handle technical troubleshooting',
        'Visit sites for on-site repairs',
        'Update ticket status in real-time',
        'Document technical solutions'
      ]
    },
    {
      role: 'Billing Support',
      tasks: [
        'Address billing-related complaints',
        'Process refunds and adjustments',
        'Update subscription details',
        'Resolve payment issues'
      ]
    },
    {
      role: 'Customer Service Desk',
      tasks: [
        'First point of contact for customers',
        'Create tickets for new issues',
        'Provide status updates',
        'Follow up with customers'
      ]
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Business Importance</h1>
        <p className="text-slate-500 text-sm mt-1">Why Ticket Management is essential for modern ISP operations</p>
      </div>

      {/* Key Benefits Grid */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Key Benefits</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <div key={idx} className="bg-white rounded-lg shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow">
                <div className={`${benefit.color} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{benefit.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{benefit.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Impact Overview */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-8">
        <h2 className="text-2xl font-bold text-blue-900 mb-6">Impact on Business Operations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2">
              <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm">1</span>
              Improved Customer Satisfaction
            </h3>
            <p className="text-blue-700">Quick ticket resolution and transparent communication increase customer trust and loyalty. Customers appreciate knowing their issues are being tracked and prioritized.</p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2">
              <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm">2</span>
              Operational Efficiency
            </h3>
            <p className="text-blue-700">Systematic ticket management reduces manual overhead, minimizes duplicate efforts, and ensures no customer issue falls through the cracks.</p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2">
              <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm">3</span>
              Data-Driven Insights
            </h3>
            <p className="text-blue-700">Analyze ticket patterns to identify common issues, peak hours, and team performance metrics. Use insights to improve services and allocate resources effectively.</p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2">
              <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm">4</span>
              Compliance & Accountability
            </h3>
            <p className="text-blue-700">Maintain audit trails for regulatory compliance. Track who handled each ticket, what actions were taken, and when issues were resolved for complete accountability.</p>
          </div>
        </div>
      </div>

      {/* User Roles */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Essential For</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {userRoles.map((item, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                {item.role}
              </h3>
              <ul className="space-y-3">
                {item.tasks.map((task, tidx) => (
                  <li key={tidx} className="flex gap-3 text-slate-600 text-sm">
                    <span className="text-blue-600 font-bold mt-0.5">✓</span>
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ROI Section */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Return on Investment (ROI)</h2>
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="bg-green-100 text-green-700 rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">↓</div>
            <div>
              <p className="font-semibold text-slate-800">Reduced Mean Time to Resolution (MTTR)</p>
              <p className="text-slate-600 text-sm">Faster problem-solving with systematic approach and clear ownership</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="bg-green-100 text-green-700 rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">↓</div>
            <div>
              <p className="font-semibold text-slate-800">Lower Support Costs</p>
              <p className="text-slate-600 text-sm">Eliminate redundant work and optimize resource utilization across teams</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="bg-green-100 text-green-700 rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">↑</div>
            <div>
              <p className="font-semibold text-slate-800">Increased Customer Retention</p>
              <p className="text-slate-600 text-sm">Better service quality leads to higher customer satisfaction and loyalty</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="bg-green-100 text-green-700 rounded-full w-10 h-10 flex items-center justify-center font-bold flex-shrink-0">↑</div>
            <div>
              <p className="font-semibold text-slate-800">Better Team Morale</p>
              <p className="text-slate-600 text-sm">Clear workflows and tracking improve job satisfaction and employee retention</p>
            </div>
          </div>
        </div>
      </div>

      {/* Use Cases */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Real-World Use Cases</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border-l-4 border-blue-600 pl-4">
            <h3 className="font-bold text-slate-800 mb-2">Fiber Cut Emergency</h3>
            <p className="text-slate-600 text-sm">A major fiber line is cut affecting 50+ customers. Ticket system immediately routes this high-priority issue to field engineers, tracks their response, and keeps customers informed.</p>
          </div>

          <div className="border-l-4 border-green-600 pl-4">
            <h3 className="font-bold text-slate-800 mb-2">Billing Dispute Resolution</h3>
            <p className="text-slate-600 text-sm">Customer disputes an unexpected charge. Support team creates a ticket, investigates billing history, and documents the resolution with evidence attached for audit purposes.</p>
          </div>

          <div className="border-l-4 border-purple-600 pl-4">
            <h3 className="font-bold text-slate-800 mb-2">Network Congestion Pattern</h3>
            <p className="text-slate-600 text-sm">Analysis of tickets reveals network congestion during peak hours in a specific area. Management uses this data to plan infrastructure upgrades.</p>
          </div>

          <div className="border-l-4 border-orange-600 pl-4">
            <h3 className="font-bold text-slate-800 mb-2">Service Quality Improvement</h3>
            <p className="text-slate-600 text-sm">Ticket metrics show that field engineer A resolves 30% faster than others. His techniques are documented and shared as best practices across the team.</p>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-8 text-white text-center">
        <h2 className="text-2xl font-bold mb-4">Ready to Streamline Your Support Operations?</h2>
        <p className="mb-6 text-blue-100">Start using the Ticket Management System to deliver faster, better customer service</p>
        <div className="flex flex-col md:flex-row gap-4 justify-center">
          <a href="/tickets/create" className="bg-white text-blue-600 font-bold px-8 py-3 rounded-lg hover:bg-blue-50 transition">
            Create New Ticket
          </a>
          <a href="/tickets" className="border-2 border-white text-white font-bold px-8 py-3 rounded-lg hover:bg-blue-800 transition">
            View All Tickets
          </a>
        </div>
      </div>
    </div>
  );
}
