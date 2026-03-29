import { Dispatch, ReactNode, SetStateAction } from 'react';

export interface NavItem {
  name: string;
  icon: string;
  subModules: string[];
}

export interface QuickStat {
  title: string;
  thisMonth: string;
  icon: string;
  color: string;
  today?: string;
  thisWeek?: string;
  reportUrl?: string;
}

export interface RecentActivity {
  category: string;
  description: string;
  time: string;
  color: string;
  link?: string;
}

export interface UpcomingPayment {
  id: string;
  name: string;
  unit: string;
  amount: string;
  dueDate: string;
  status: 'Overdue' | 'Due Soon';
}

export const TaskStatus = {
  Issued: 'Issued',
  InProgress: 'In Progress',
  Pending: 'Pending',
  Completed: 'Completed',
  Closed: 'Closed',
  Escalated: 'Escalated',
  Received: 'Received'
} as const;

export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];

export const TaskPriority = {
  Low: 'Low',
  Medium: 'Medium',
  High: 'High',
  VeryHigh: 'Very High'
} as const;

export type TaskPriority = typeof TaskPriority[keyof typeof TaskPriority];

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  sla?: number;
  assignedTo?: string;
  tenant: { name: string; unit: string };
  property: string;
  comments?: Array<{ user: string; text: string; date: string }>;
  history: Array<{ id: string; timestamp: string; event: string }>;
  attachments?: string[];
  source?: 'Internal' | 'External' | 'Preventive';
  costs?: { labor: number; materials: number; travel: number };
  completionAttachments?: string[];
}

export interface TenantProfile {
  id: string;
  name: string;
  username?: string;
  email: string;
  phone: string;
  idNumber: string;
  status: 'Active' | 'Overdue' | 'Notice' | 'Vacated' | 'Evicted' | 'Blacklisted' | 'Pending';
  propertyId?: string;
  propertyName?: string;
  unitId?: string;
  unit: string;
  rentAmount: number;
  rentDueDate?: number; // Day of month (1-31, defaults to 5th if not specified)
  gracePeriodDays?: number; // Number of days after due date before marking as overdue (defaults to 0)
  depositPaid?: number;
  onboardingDate: string;
  leaseEnd?: string;
  leaseType?: 'Fixed' | 'Open';
  paymentHistory: {
    date: string;
    amount: string;
    status: 'Paid' | 'Pending' | 'Failed';
    method: string;
    reference: string;
    day?: number; // Derived often
  }[];
  outstandingBills: BillItem[];
  outstandingFines: FineItem[];
  maintenanceRequests: string[]; // IDs
  notes?: string[];
  notices?: Notice[];
  requests?: TenantRequest[];
  dateRegistered?: string;
  houseStatus?: string[];
  collectionHistory?: CollectionLog[];
  recurringBills?: RecurringBillSettings;
  avatar?: string;
  profilePicture?: string; // Alias for avatar sometimes used
  kraPin?: string;
  arrears?: number;
  role?: string; // Optional for unification
  passwordHash?: string;
  referrerId?: string; // ID of who referred this tenant
  referralConfig?: {
      rateType: '%' | 'KES';
      rateValue: number;
  };
}

export interface Property {
  id: string;
  name: string;
  type: string; // Residential, Commercial, Mixed-Use
  ownership: string; // In-house, Affiliate
  branch: string;
  status: 'Active' | 'Suspended' | 'Decommissioned';
  landlordId: string;
  assignedAgentId?: string;
  location?: string;
  defaultMonthlyRent?: number;
  floors?: number;
  units: Unit[];
  assets?: PropertyAsset[];
  defaultUnitType?: string;
  rentIsUniform?: boolean;
  rentType?: 'Inclusive' | 'Exclusive';
  deposit?: { required: boolean; months: number };
  placementFee?: boolean; // If true, first month rent goes to agency
  bills?: {
      [key: string]: { applicable: boolean; amount: number };
  };
  remittanceType?: 'Collection Based' | 'Occupancy Based';
  remittanceCutoffDay?: number;
  nearestLandmark?: string;
  county?: string;
  subCounty?: string;
  zone?: string;
  subLocation?: string;
  profilePictureUrl?: string;
  rentByType?: Record<string, number>;
  floorplan?: FloorPlan[];
}

export interface Unit {
  id: string;
  unitNumber: string;
  floor: number;
  bedrooms: number;
  bathrooms: number;
  status: 'Vacant' | 'Occupied' | 'Under Maintenance' | 'Reserved' | 'Distressed' | 'Unhabitable';
  rent?: number;
  unitType?: string;
  amenities?: string[];
  isLocked?: boolean; // New: For tracking 'Vacant Locked' KPI
}

export interface User {
  id: string;
  name: string;
  username?: string;
  email: string;
  phone: string;
  idNumber: string;
  kraPin?: string;
  role: UserRole | string;
  status: 'Active' | 'Inactive' | 'Suspended';
  branch?: string;
  avatarUrl?: string;
  passwordHash?: string;
  referralConfig?: {
      rateType: '%' | 'KES';
      rateValue: number;
  };
}

export type UserRole = 'Super Admin' | 'Branch Manager' | 'Field Agent' | 'Accountant' | 'Caretaker' | 'Landlord' | 'Tenant' | 'Contractor' | 'Affiliate' | 'Investor';

export interface FieldAgentProfile {
  id: string;
  created_by?: string;
  name: string;
  email: string;
  phone?: string;
  branch?: string;
  status: 'Active' | 'Inactive';
  assigned_properties?: string[];
  commission_rate?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ContractorProfile {
  id: string;
  created_by?: string;
  name: string;
  email: string;
  phone?: string;
  specialty?: string;
  rating?: number;
  status: 'Active' | 'Inactive';
  created_at?: string;
  updated_at?: string;
}

export interface CaretakerProfile {
  id: string;
  created_by?: string;
  name: string;
  email: string;
  phone?: string;
  assigned_properties?: string[];
  status: 'Active' | 'Inactive';
  created_at?: string;
  updated_at?: string;
}

export interface Quotation {
  id: string;
  taskId: string;
  contractorName: string;
  totalAmount: number;
  items: QuotationItem[];
  status: 'Pending' | 'Approved' | 'Rejected';
  notes?: string;
  submittedDate: string;
}

export interface QuotationItem {
  description: string;
  amount: number;
  type: 'Labor' | 'Materials' | 'Travel';
}

export interface TenantApplication {
  id: string;
  name: string;
  phone: string;
  email: string;
  idNumber?: string;
  kraPin?: string;
  property?: string; // Legacy/Display
  propertyId?: string;
  propertyName?: string;
  unit?: string; // Legacy/Display
  unitId?: string;
  status: 'New' | 'Under Review' | 'Approved' | 'Rejected';
  submittedDate: string;
  source?: string;
  rentStartDate?: string;
  rentAmount?: number;
  depositPaid?: number;
  documents?: Array<{ name: string; type: string; url: string }>;
  recurringBills?: RecurringBillSettings;
  avatar?: string;
  profilePicture?: string;
  referrerId?: string;
}

export interface LandlordApplication {
  id: string;
  name: string;
  email: string;
  phone?: string;
  idNumber?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  date: string;
  proposedProperties: string[];
  notes?: string;
  location?: string;
  propertyIds?: string[];
  paymentConfig?: {
      method: string;
      details: any;
  };
}

export type BusinessUnit = 'Management' | 'Administration' | 'Security' | 'Rental Management' | 'R-Reits' | 'Cleaning' | 'Maintenance';
export type SalaryType = 'Monthly' | 'Target Based' | 'Commission' | 'Per Project';

export interface StaffProfile {
  id: string;
  name: string;
  username?: string;
  role: UserRole;
  email: string;
  phone: string;
  branch: string;
  status: 'Active' | 'On Leave' | 'Terminated';
  avatar?: string;
  department?: BusinessUnit | string;
  salaryConfig?: {
      type: SalaryType;
      amount: number;
      commissionRate?: number;
      activeTargets?: string[]; // New: List of enabled KPIs for Target Based salary
  };
  bankDetails?: {
      bankName?: string;
      accountNumber?: string;
      kraPin?: string;
      defaultMethod: 'Bank' | 'M-Pesa';
      mpesaNumber?: string;
  };
  payrollInfo: {
      baseSalary: number;
      nextPaymentDate: string;
  };
  leaveBalance: {
      annual: number;
  };
  commissions?: Array<{ date: string; amount: number; source: string }>;
  deductions?: StaffDeduction[];
  attendanceRecord?: Record<string, number[]>; // YYYY-MM -> array of absent days
  businessUnitAssignment?: string;
  passwordHash?: string;
  assignedPropertyId?: string;
  referralConfig?: {
      rateType: '%' | 'KES';
      rateValue: number;
  };
}

export interface StaffDeduction {
  id: string;
  name: string;
  amount: number;
  type: 'Recurring' | 'One-Off';
  category: 'Sacco' | 'Chama' | 'Fine' | 'Lost Item' | 'Other';
  dateAdded: string;
}

export interface FineRule {
  id: string;
  type: string;
  basis: 'Fixed Fee' | 'Percentage';
  value: number;
  description: string;
  appliesTo: string;
}

export interface OffboardingRecord {
  id: string;
  tenantId: string;
  tenantName: string;
  unit: string;
  noticeDate: string;
  moveOutDate: string;
  status: 'Notice Given' | 'Inspection Pending' | 'Completed' | 'Cancelled';
  inspectionStatus: 'Pending' | 'Passed' | 'Failed';
  utilityClearance: boolean;
  depositRefunded: boolean;
  keysReturned: boolean;
  finalBillAmount?: number;
}

export interface GeospatialData {
  [county: string]: {
      [subCounty: string]: {
          [location: string]: {
              [zone: string]: string[]; // villages/sub-locations
          }
      }
  };
}

export type CommissionTrigger = 'Rent Collection' | 'Tenancy Referral' | 'Property Management Referral' | 'Property Sale';

export interface CommissionRule {
  id: string;
  trigger: CommissionTrigger;
  rateType: '%' | 'KES';
  rateValue: number;
  description: string;
  appliesTo: string;
  deadlineDay?: number;
}

export interface DeductionRule {
  id: string;
  name: string;
  type: 'Percentage' | 'Fixed';
  value: number;
  frequency: 'Monthly' | 'Yearly' | 'One-Off';
  applicability: 'Global' | 'Specific Landlord' | 'Specific Property';
  targetId?: string;
  status: 'Active' | 'Inactive';
  description?: string;
}

export interface Bill {
  id: string;
  vendor: string;
  category: string;
  amount: number;
  invoiceDate: string;
  dueDate: string;
  status: 'Paid' | 'Unpaid' | 'Overdue' | 'Initiated' | 'Under Review';
  propertyId: string;
  description?: string;
  metadata?: any;
}

export interface BillItem {
  id: string;
  type: string;
  amount: number;
  date: string;
  status: 'Pending' | 'Paid';
  description?: string;
  meterReadings?: {
      previous: number;
      current: number;
      units: number;
      rate: number;
      period: string;
  };
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  category: 'Inbound' | 'Outbound';
  tenantName: string; // Or Recipient/Vendor
  unit?: string;
  amount: number;
  dueDate: string;
  status: 'Due' | 'Paid' | 'Overdue';
  items?: Array<{ description: string; amount: number; quantity?: number; unitPrice?: number }>;
  email?: string;
  phone?: string;
  billingAddress?: string;
  attachmentUrl?: string;
}

export interface Vendor {
  id: string;
  name: string;
  username?: string;
  specialty: string;
  rating: number;
  email?: string;
  phone?: string;
  passwordHash?: string;
  // Fundi Hub specific fields
  location?: string;
  dailyRate?: number;
  verified?: boolean;
  completedJobs?: number;
  avatarUrl?: string;
  summary?: string;
  certifications?: string[];
  eta?: string;
  available?: boolean;
  portfolioImages?: string[]; // Added portfolio images
}

export interface FundiJob {
    id: string;
    fundiId: string;
    fundiName: string;
    clientName: string;
    clientPhone: string;
    location: string;
    description: string;
    status: 'Pending' | 'Accepted' | 'Completed' | 'Declined';
    date: string;
    amount?: number;
    source: 'Website' | 'App';
}

export interface Message {
  id: string;
  recipient: { name: string; contact: string };
  content: string;
  channel: 'SMS' | 'Email' | 'WhatsApp' | 'App';
  status: 'Sent' | 'Delivered' | 'Read' | 'Failed';
  timestamp: string;
  priority: 'Normal' | 'High';
  isIncoming?: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'Success' | 'Warning' | 'Alert' | 'Info';
  recipientRole: string;
}

export interface CommunicationTemplate {
  id: string;
  name: string;
  type: 'SMS' | 'Email' | 'WhatsApp' | 'App';
  content: string;
}

export interface Workflow {
  id: string;
  name: string;
  trigger: string;
  steps: string[];
}

export interface CommunicationAutomationRule {
  id: string;
  name: string;
  trigger: string;
  templateName: string;
  channels: string[];
  enabled: boolean;
}

export interface EscalationRule {
  id: string;
  condition: string;
  action: string;
  assignedTo?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface Report {
  id: string;
  name: string;
  type: 'Financial' | 'Operational' | 'Custom';
  generatedDate: string;
  data: any;
}

export interface DashboardLayout {
  id: string;
  userId: string;
  layout: any;
}

export interface SystemSettings {
  id: string;
  settingKey: string;
  value: any;
}

export interface PropertyAsset {
  id: string;
  name: string;
  type: string;
  purchaseDate: string;
  value: number;
  condition: string;
}

export interface FloorPlan {
  floor: number;
  layoutUrl: string;
}

export interface FineItem {
  id: string;
  description: string;
  amount: number;
  date: string;
  status: 'Pending' | 'Paid';
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  date: string;
  type: 'General' | 'Eviction' | 'Lease Renewal';
}

export type LeaseStatus = 'Active' | 'Expired' | 'Terminated' | 'Pending' | 'Renewed';

export interface Lease {
  id: string;
  tenantId: string;
  propertyId: string;
  unitId: string;
  startDate: string;
  endDate: string;
  rentAmount: number;
  depositAmount: number;
  status: LeaseStatus;
  leaseType: 'Fixed' | 'Open';
  terms?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TenantRequest {
  id: string;
  type: string;
  description: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  date: string;
}

export interface CollectionLog {
  date: string;
  amount: number;
  collector: string;
}

export interface RecurringBillSettings {
  [billType: string]: {
    isApplicable: boolean;
    amount: number;
  };
}

export interface DataContextType {
  app: any;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  tenants: TenantProfile[];
  setTenants: Dispatch<SetStateAction<TenantProfile[]>>;
  properties: Property[];
  setProperties: Dispatch<SetStateAction<Property[]>>;
  users: User[];
  setUsers: Dispatch<SetStateAction<User[]>>;
  invoices: Invoice[];
  setInvoices: Dispatch<SetStateAction<Invoice[]>>;
  vendors: Vendor[];
  setVendors: Dispatch<SetStateAction<Vendor[]>>;
  jobs: FundiJob[];
  setJobs: Dispatch<SetStateAction<FundiJob[]>>;
  messages: Message[];
  setMessages: Dispatch<SetStateAction<Message[]>>;
  notifications: Notification[];
  setNotifications: Dispatch<SetStateAction<Notification[]>>;
  settings: SystemSettings[];
  setSettings: Dispatch<SetStateAction<SystemSettings[]>>;
  auditLogs: AuditLogEntry[];
  setAuditLogs: Dispatch<SetStateAction<AuditLogEntry[]>>;
  reports: Report[];
  setReports: Dispatch<SetStateAction<Report[]>>;
  applications: TenantApplication[];
  setApplications: Dispatch<SetStateAction<TenantApplication[]>>;
  landlordApplications: LandlordApplication[];
  setLandlordApplications: Dispatch<SetStateAction<LandlordApplication[]>>;
  staff: StaffProfile[];
  setStaff: Dispatch<SetStateAction<StaffProfile[]>>;
  fieldAgents: FieldAgentProfile[];
  setFieldAgents: Dispatch<SetStateAction<FieldAgentProfile[]>>;
  contractors: ContractorProfile[];
  setContractors: Dispatch<SetStateAction<ContractorProfile[]>>;
  caretakers: CaretakerProfile[];
  setCaretakers: Dispatch<SetStateAction<CaretakerProfile[]>>;
  loading: boolean;
  error: any;
  fetchData: (tables: string[]) => Promise<void>; 
}

export interface DataProviderProps {
  children: ReactNode;
}
