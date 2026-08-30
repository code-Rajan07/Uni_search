export type ApplicationStage = 'wishlist' | 'drafting' | 'submitted' | 'interview' | 'decided';

export type DecisionStatus = 'accepted' | 'rejected' | 'waitlisted' | 'deferred' | 'pending';

export type Tier = 'reach' | 'target' | 'safety';

export type DegreeLevel = "Bachelor's" | "Master's" | "Ph.D." | "MBA" | "Postdoc";

export type TermIntake = 'Fall 2026' | 'Spring 2027' | 'Fall 2027' | 'Winter 2027';

export type RoundType = 'Early Action' | 'Early Decision I' | 'Early Decision II' | 'Regular Decision' | 'Rolling' | 'Priority';

export type RequirementCategory = 'transcript' | 'essay' | 'lor' | 'scores' | 'portfolio' | 'fee' | 'custom';

export interface FileAttachment {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
  type: string;
  downloadUrl?: string;
}

export interface RequirementItem {
  id: string;
  title: string;
  category: RequirementCategory;
  completed: boolean;
  dueDate?: string;
  notes?: string;
  attachment?: FileAttachment;
  refereeName?: string;
  refereeEmail?: string;
  refereeStatus?: 'pending' | 'requested' | 'submitted';
}

export interface FinancialDetails {
  appFee: number;
  appFeePaid: boolean;
  tuitionPerYear?: number;
  currency: string;
  scholarshipApplied?: number;
  scholarshipAwarded?: number;
  financialAidStatus?: 'not_applying' | 'in_progress' | 'submitted' | 'awarded' | 'denied';
}

export interface Application {
  id: string;
  universityName: string;
  campus?: string;
  country: string;
  logoBadgeText: string;
  logoBadgeColor: string;
  programName: string;
  department?: string;
  degree: DegreeLevel;
  intake: TermIntake;
  round: RoundType;
  deadlineDate: string; // ISO date string YYYY-MM-DD
  decisionDate?: string;
  stage: ApplicationStage;
  decision?: DecisionStatus;
  tier: Tier;
  ranking?: number;
  portalUrl?: string;
  applicationId?: string;
  requirements: RequirementItem[];
  financials: FinancialDetails;
  notes: string;
  interviewDate?: string;
  interviewNotes?: string;
  createdAt: string;
  updatedAt: string;
  orderIndex: number;
}

export interface UniversalDoc {
  id: string;
  name: string;
  category: 'Transcript' | 'SOP / Essay' | 'Resume / CV' | 'Score Report' | 'Portfolio' | 'Reference Letter';
  fileSize: string;
  updatedAt: string;
  type: string;
  notes?: string;
}

export interface StageColumnConfig {
  id: ApplicationStage;
  title: string;
  description: string;
  color: string;
  dotColor: string;
}

export interface ScholarshipInfo {
  name: string;
  amount: string;
  coverage: string; // e.g. "Partial Tuition", "Full Tuition + Stipend", "Merit Award"
  eligibility: string;
  deadline?: string;
}

export interface ProgramRequirement {
  title: string;
  category: RequirementCategory;
  description: string;
  mandatory: boolean;
  minScoreOrGpa?: string;
}

export interface UniversityProgramDetail {
  id: string;
  name: string;
  degree: DegreeLevel;
  department: string;
  duration: string; // e.g., "2 Years (Full-time)"
  deadlineDate: string; // YYYY-MM-DD
  earlyDeadline?: string;
  round: RoundType;
  appFee: number;
  currency: string;
  tuitionPerYear: number;
  acceptanceRate: number; // e.g. 5.5 (%)
  acceptanceRateLevel: 'Extremely Competitive (<10%)' | 'Highly Competitive (10-25%)' | 'Competitive (25-45%)' | 'Moderate (>45%)';
  recommendedTier: Tier;
  curriculumHighlights: string[];
  scholarships: ScholarshipInfo[];
  requirements: ProgramRequirement[];
  overview: string;
  keyFacultyOrLabs?: string[];
  careerOutcomes?: string;
}

export interface UniversityProfile {
  id: string;
  name: string;
  short: string;
  campus: string;
  country: string;
  globalRanking: number;
  overallAcceptanceRate: number; // e.g. 4.0 (%)
  acceptanceRateLabel: string;
  badgeColor: string;
  portalUrl: string;
  websiteUrl: string;
  institutionType: 'Public Research' | 'Private Research' | 'National University' | 'Institute of Technology';
  studentBodySize?: string;
  cityType?: string;
  description: string;
  programs: UniversityProgramDetail[];
}

