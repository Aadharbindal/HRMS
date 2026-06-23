export const mockAnalytics = {
  headcount: {
    total: 142,
    growth: '+12%',
    byDepartment: [
      { name: 'Engineering', count: 65, color: '#3b82f6' },
      { name: 'Sales', count: 32, color: '#10b981' },
      { name: 'Marketing', count: 20, color: '#8b5cf6' },
      { name: 'Product', count: 15, color: '#f59e0b' },
      { name: 'HR & Admin', count: 10, color: '#ef4444' }
    ]
  },
  attrition: {
    rate: '4.2%',
    trend: '-1.1%',
    monthly: [
      { month: 'Jan', rate: 4.5 },
      { month: 'Feb', rate: 4.2 },
      { month: 'Mar', rate: 4.8 },
      { month: 'Apr', rate: 4.0 },
      { month: 'May', rate: 3.9 },
      { month: 'Jun', rate: 4.2 },
    ]
  },
  diversity: {
    gender: [
      { label: 'Female', value: 45 },
      { label: 'Male', value: 52 },
      { label: 'Non-binary', value: 3 }
    ]
  },
  attendance: {
    average: '96%',
    today: {
      present: 135,
      absent: 3,
      onLeave: 4
    }
  }
};
