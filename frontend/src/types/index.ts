// User and Auth types
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'ROLE_USER' | 'ROLE_ADMIN';
  isActive: boolean;
  createdAt: string;
  totalScans?: number;
}

export interface JwtResponse {
  token: string;
  tokenType: string;
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface ContactRequest {
  name: string;
  email: string;
  phone: string;
  organization?: string;
  inquiryType?: string;
  subject?: string;
  query: string;
}

// URL Feature types
export interface URLFeature {
  urlLength: number;
  domainLength: number;
  pathLength: number;
  queryLength: number;
  dotCount: number;
  hyphenCount: number;
  specialCharacterCount: number;
  subdomainCount: number;
  hasIp: boolean;
  hasHttps: boolean;
  hasAtSymbol: boolean;
  redirectCount: number;
  digitCount: number;
  keywordCount: number;
  detectedKeywords: string[];
}

// Domain Intelligence types
export interface DomainIntelligence {
  domain: string;
  tld: string;
  ipAddress: string;
  dnsResolution: string;
  domainAge: string;
  registrar: string;
  nameservers: string;
  country: string;
  asn: string;
  domainReputation: string;
}

// Connection Security types
export interface ConnectionSecurity {
  httpsEnabled: boolean;
  certificateValid: boolean;
  issuer: string;
  expiration: string;
  status: string;
  tlsVersion: string;
  explanation: string;
}

// Website Analysis types
export interface WebsiteAnalysis {
  formCount: number;
  hasPasswordField: boolean;
  hasEmailField: boolean;
  hasPaymentField: boolean;
  hasCrossDomainForm: boolean;
  internalLinkCount: number;
  externalLinkCount: number;
  iframeCount: number;
  hasObfuscatedScript: boolean;
  isLoginOrVerificationPage: boolean;
  statusText: string;
}

// ML Analysis types
export interface MlAnalysis {
  prediction: string;
  probability: number;
  modelVersion: string;
  featureImportance?: Record<string, number>;
  statusText: string;
}

// Threat Indicator types
export type ThreatSeverity = 'POSITIVE' | 'WARNING' | 'CRITICAL';

export interface ThreatIndicator {
  id?: number;
  indicator: string;
  severity: ThreatSeverity;
  description: string;
}

// Scan result types
export type Classification = 'SAFE' | 'SUSPICIOUS' | 'PHISHING' | 'UNKNOWN';

export interface ScanResult {
  id: number;
  url: string;
  domain: string;
  classification: Classification;
  riskScore: number;
  confidence: number;
  modelPrediction: string;
  modelVersion: string;
  summaryText: string;
  recommendation: string;
  createdAt: string;

  urlFeatures?: URLFeature;
  domainIntelligence?: DomainIntelligence;
  connectionSecurity?: ConnectionSecurity;
  websiteAnalysis?: WebsiteAnalysis;
  mlAnalysis?: MlAnalysis;

  positiveSignals: ThreatIndicator[];
  warningSignals: ThreatIndicator[];
  criticalSignals: ThreatIndicator[];
}

export interface CompareResult {
  scanA: ScanResult;
  scanB: ScanResult;
  comparisonSummary: string;
}

export interface BulkScanResult {
  url: string;
  domain?: string;
  prediction: string;
  probability?: number;
  modelVersion?: string;
  message: string;
}

export interface ScanFeedback {
  id: number;
  scanId: number;
  url: string;
  predictedClassification: Classification;
  reportedClassification: Classification;
  details: string;
  status: 'PENDING' | 'REVIEWED';
  submittedBy: string;
  createdAt: string;
  reviewedAt?: string;
}

// Dashboard types
export interface DashboardStats {
  totalScans: number;
  safeCount: number;
  suspiciousCount: number;
  phishingCount: number;
  unknownCount: number;
  recentScans: ScanResult[];
  threatCategories: Record<string, number>;
  scanVolumeByDay: Record<string, number>;
}

export interface ModelMetricsSummary {
  accuracy?: number;
  status?: string;
}

// Admin types
export interface AdminDashboardStats {
  totalUsers: number;
  totalScans: number;
  phishingDetections: number;
  suspiciousDetections: number;
  safeDetections: number;
  threatIntelEntries: number;
  scanVolumeByDay: Record<string, number>;
  threatDistribution: Record<string, number>;
}

export interface SystemLog {
  id: number;
  action: string;
  details: string;
  userEmail: string;
  ipAddress: string;
  createdAt: string;
}

// Threat Database types
export interface ThreatEntry {
  id?: number;
  url: string;
  domain: string;
  classification: string;
  category: string;
  source: string;
  notes: string;
  createdAt?: string;
}

// Paginated result
export interface PageResult<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// Scan step for animated timeline UI
export interface ScanStep {
  id: string;
  label: string;
  status: 'pending' | 'loading' | 'done' | 'error' | 'unavailable';
}
