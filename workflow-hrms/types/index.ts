// ─── Roles ───────────────────────────────────────────────────────────────────
export type Role = 'employee' | 'manager' | 'hr' | 'admin';

// ─── Employee ─────────────────────────────────────────────────────────────────
export interface Employee {
  id: string;
  name: string;
  email: string;
  designation: string;
  department: string;
  location: string;
  managerId: string | null;
  reportingManagerId: string | null;
  joinDate: string;
  status: 'active' | 'on-leave' | 'offboarded';
  country: 'IN' | 'US';
  avatar?: string;
}

// ─── Attendance ───────────────────────────────────────────────────────────────
export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  clockIn: string | null;
  clockOut: string | null;
  productiveHours: number;
  breakHours: number;
  overtimeHours: number;
  totalHours: number;
  method: 'selfie' | 'biometric' | 'manual' | 'ip';
  locationVerified: boolean;
  ipValidated: boolean;
  status: 'present' | 'absent' | 'late' | 'half-day' | 'on-leave';
  shiftId: string;
}

// ─── Leave ────────────────────────────────────────────────────────────────────
export type LeaveType = 'casual' | 'sick' | 'personal' | 'maternity' | 'paternity' | 'lwp' | 'comp-off';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface LeaveBalance {
  type: LeaveType;
  label: string;
  total: number;
  used: number;
  pending: number;
  available: number;
  carriedForward: number;
  encashed: number;
}

export interface LeaveApprovalStep {
  level: number;
  role: string;
  approverId: string;
  approverName: string;
  status: LeaveStatus | 'pending';
  comment?: string;
  actionDate?: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  appliedDate: string;
  approvalFlow: LeaveApprovalStep[];
}

// ─── Payroll ──────────────────────────────────────────────────────────────────
export interface PayrollEarning {
  label: string;
  amount: number;
}

export interface PayrollDeduction {
  label: string;
  amount: number;
  taxable: boolean;
}

export interface PayrollEmployerContribution {
  label: string;
  amount: number;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  payPeriod: string;
  payDate: string;
  country: 'IN' | 'US';
  status: 'draft' | 'processing' | 'approved' | 'paid';
  earnings: PayrollEarning[];
  deductions: PayrollDeduction[];
  employerContributions: PayrollEmployerContribution[];
  grossPay: number;
  totalDeductions: number;
  netPay: number;
}

// ─── Documents ────────────────────────────────────────────────────────────────
export type DocumentCategory = 'identity' | 'employment' | 'work-auth' | 'tax' | 'education' | 'other';
export type DocumentStatus = 'missing' | 'uploaded' | 'verified' | 'rejected';

export interface EmployeeDocument {
  id: string;
  employeeId: string;
  name: string;
  category: DocumentCategory;
  status: DocumentStatus;
  uploadedAt?: string;
  verifiedAt?: string;
  expiryDate?: string;
  rejectionReason?: string;
  fileSize?: string;
  fileType?: string;
}

// ─── Expenses ─────────────────────────────────────────────────────────────────
export type ExpenseCategory = 'travel' | 'food' | 'accommodation' | 'communication' | 'medical' | 'office-supplies' | 'other';
export type ExpenseStatus = 'draft' | 'submitted' | 'pending-approval' | 'approved' | 'rejected' | 'paid';

export interface Reimbursement {
  id: string;
  employeeId: string;
  employeeName: string;
  category: ExpenseCategory;
  amount: number;
  currency: string;
  description: string;
  date: string;
  receiptAttached: boolean;
  taxable: boolean;
  status: ExpenseStatus;
  policyCompliant: boolean;
  policyMessage?: string;
  submittedAt?: string;
  approvedAt?: string;
  paidAt?: string;
  approverComment?: string;
  mileage?: {
    fromLocation: string;
    toLocation: string;
    distanceKm: number;
    vehicleType: string;
    ratePerKm: number;
  };
}

// ─── Performance ──────────────────────────────────────────────────────────────
export type GoalCategory = 'individual' | 'team' | 'departmental' | 'organizational';
export type GoalType = 'quarterly' | 'annual' | 'project';
export type GoalStatus = 'not-started' | 'in-progress' | 'on-track' | 'at-risk' | 'completed' | 'cancelled';

export interface KeyResult {
  id: string;
  title: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  category: GoalCategory;
  type: GoalType;
  weight: number;
  dueDate: string;
  status: GoalStatus;
  progress: number;
  keyResults: KeyResult[];
}

export interface CategoryRating {
  category: string;
  rating: number;
  maxRating: number;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewType: 'quarterly' | 'annual' | 'probation' | 'project' | '360-degree';
  period: string;
  overallRating: number;
  categoryRatings: CategoryRating[];
  strengths: string[];
  areasOfImprovement: string[];
  goalsAchieved: number;
  totalGoals: number;
  recommendations: string;
  employeeComment: string;
  reviewerId: string;
}

export interface Feedback {
  id: string;
  fromEmployeeId: string;
  fromEmployeeName: string;
  toEmployeeId: string;
  type: 'peer' | 'manager' | 'upward' | 'self';
  content: string;
  rating: number;
  submittedAt: string;
}

// ─── Contributions ────────────────────────────────────────────────────────────
export type ContributionType = 'self-initiated' | 'committed' | 'assigned';
export type ContributionCategory = 'innovation' | 'process-improvement' | 'cost-saving' | 'revenue-generation' | 'quality' | 'customer-satisfaction' | 'team-building' | 'other';
export type ContributionStatus = 'draft' | 'proposal-pending' | 'approved-to-start' | 'in-progress' | 'under-review' | 'completed' | 'rejected';

export interface ValueContribution {
  id: string;
  employeeId: string;
  employeeName: string;
  title: string;
  description: string;
  type: ContributionType;
  category: ContributionCategory;
  suggestedPoints: number;
  awardedPoints?: number;
  impactLevel: 'low' | 'medium' | 'high' | 'critical';
  tags: string[];
  status: ContributionStatus;
  evidenceAttached: boolean;
  approvalFlow: Array<{ role: string; status: string; comment?: string }>;
}

export interface ContributionItem {
  id: string;
  title: string;
  description: string;
  category: ContributionCategory;
  suggestedPoints: number;
  status: 'available' | 'claimed' | 'completed';
  claimedBy?: string;
}

export interface LeaderboardEntry {
  rank: number;
  employeeId: string;
  employeeName: string;
  totalPoints: number;
  badges: string[];
  averageRating: number;
  avatar?: string;
}

// ─── Training ─────────────────────────────────────────────────────────────────
export type TrainingCategory = 'orientation' | 'technical' | 'compliance' | 'soft-skills' | 'product';
export type TrainingStatus = 'not-started' | 'in-progress' | 'completed';
export type ContentType = 'video' | 'document' | 'quiz' | 'interactive';

export interface TrainingContent {
  id: string;
  title: string;
  type: ContentType;
  durationMinutes: number;
  completed: boolean;
}

export interface TrainingModule {
  id: string;
  title: string;
  description: string;
  category: TrainingCategory;
  durationMinutes: number;
  dueDate: string;
  mandatory: boolean;
  certificateEligible: boolean;
  status: TrainingStatus;
  progress: number;
  contents: TrainingContent[];
  completedAt?: string;
}

// ─── Recruitment ──────────────────────────────────────────────────────────────
export type CandidateStatus = 'new' | 'screening' | 'shortlisted' | 'interview-scheduled' | 'interviewed' | 'offer-extended' | 'hired' | 'rejected';

export interface JobPosting {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: 'full-time' | 'part-time' | 'contract' | 'internship';
  experienceYears: string;
  salaryRange: string;
  requirements: string[];
  responsibilities: string[];
  status: 'open' | 'closed' | 'on-hold';
  postedDate: string;
  applicantCount: number;
  shortlistedCount: number;
  interviewingCount: number;
}

export interface Candidate {
  id: string;
  jobId: string;
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experienceYears: number;
  expectedSalary: string;
  noticePeriodDays: number;
  currentCompany: string;
  rating: number;
  status: CandidateStatus;
  notes: string;
  appliedDate: string;
  interviewDate?: string;
}

// ─── Recognition ──────────────────────────────────────────────────────────────
export type RecognitionCategory = 'excellence' | 'team-player' | 'innovation' | 'leadership' | 'customer-focus';

export interface Recognition {
  id: string;
  fromEmployeeId: string;
  fromEmployeeName: string;
  toEmployeeId: string;
  toEmployeeName: string;
  category: RecognitionCategory;
  message: string;
  visibility: 'public' | 'private';
  likes: number;
  comments: number;
  createdAt: string;
  liked: boolean;
}

// ─── Announcements ────────────────────────────────────────────────────────────
export type AnnouncementCategory = 'hr-update' | 'event' | 'policy' | 'celebration' | 'compliance' | 'general';
export type AnnouncementPriority = 'low' | 'medium' | 'high' | 'urgent';
export type VisibilityScope = 'global' | 'department' | 'location';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  scope: VisibilityScope;
  targetDepartment?: string;
  targetLocation?: string;
  authorId: string;
  authorName: string;
  attachmentUrl?: string;
  expiryDate?: string;
  views: number;
  likes: number;
  acknowledgments: number;
  comments: number;
  acknowledged: boolean;
  publishedAt: string;
}

// ─── Onboarding ───────────────────────────────────────────────────────────────
export type OnboardingPhase = 'pre-joining' | 'day-1' | 'week-1' | 'week-2' | 'month-1';
export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'overdue';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface OnboardingTask {
  id: string;
  phase: OnboardingPhase;
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  assignee: 'employee' | 'hr' | 'it' | 'manager' | 'buddy';
  status: TaskStatus;
  completedAt?: string;
}

export interface WelcomeMessage {
  id: string;
  senderName: string;
  senderRole: string;
  message: string;
  videoUrl?: string;
}

export interface TeamIntroduction {
  id: string;
  name: string;
  designation: string;
  department: string;
  bio: string;
  expertise: string[];
  funFact: string;
  introduced: boolean;
}

export interface OnboardingMilestone {
  id: string;
  title: string;
  scheduledDate: string;
  completed: boolean;
  completedDate?: string;
}

export interface RelocationSupport {
  visaStatus: string;
  accommodationStatus: string;
  travelStatus: string;
  relocationAllowance: number;
  localBuddyName: string;
  localBuddyContact: string;
  openTickets: Array<{ id: string; title: string; status: string }>;
}

export interface OnboardingEmployee {
  employeeId: string;
  name: string;
  designation: string;
  department: string;
  managerName: string;
  buddyName: string;
  joiningDate: string;
  overallProgress: number;
  currentPhase: OnboardingPhase;
  tasks: OnboardingTask[];
  welcomeMessages: WelcomeMessage[];
  teamIntroductions: TeamIntroduction[];
  milestones: OnboardingMilestone[];
  relocationSupport?: RelocationSupport;
  completed: boolean;
}
