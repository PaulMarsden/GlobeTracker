// API Response types
export interface ApiResponse<T> {
  data: T
  meta?: {
    count?: number
  }
}

export interface ApiError {
  error: {
    message: string
    details?: unknown
  }
}

// Prisma enums
export enum TransportMode {
  PLANE = 'PLANE',
  CAR = 'CAR',
  TRAIN = 'TRAIN',
  BOAT = 'BOAT',
  OTHER = 'OTHER'
}

export enum TripStatus {
  DRAFT = 'DRAFT',
  IN_PROGRESS = 'IN_PROGRESS',
  PENDING_REVIEW = 'PENDING_REVIEW',
  COMPLETE = 'COMPLETE'
}

export enum EvidenceType {
  PHOTO = 'PHOTO',
  PDF = 'PDF',
  SCREENSHOT = 'SCREENSHOT',
  EMAIL = 'EMAIL',
  OTHER = 'OTHER'
}

export enum EvidenceSource {
  MANUAL = 'MANUAL',
  SHARE_EXTENSION = 'SHARE_EXTENSION',
  OCR_PARSED = 'OCR_PARSED'
}

// Entity types
export interface User {
  id: string
  name: string
  email?: string
  createdAt: string
}

export interface TripParticipant {
  id: string
  tripId: string
  userId: string
  role?: string
  createdAt: string
  user?: User
}

export interface Trip {
  id: string
  startDate: string
  endDate: string
  countryCode: string
  countryName: string
  transportMode: TransportMode
  notes: string | null
  status: TripStatus
  createdAt: string
  updatedAt: string
  evidence?: Evidence[]
  participants?: TripParticipant[]
}

export interface Evidence {
  id: string
  type: EvidenceType
  source: EvidenceSource
  storageUri: string | null
  parsedData: string | null
  linkedTripId: string | null
  createdAt: string
  updatedAt: string
  linkedTrip?: Trip | null
}

// Form types
export interface CreateTripRequest {
  startDate: string
  endDate: string
  countryCode: string
  countryName: string
  transportMode: TransportMode
  notes?: string | null
  participantUserIds?: string[]
}

export interface UpdateTripRequest {
  startDate?: string
  endDate?: string
  countryCode?: string
  countryName?: string
  transportMode?: TransportMode
  notes?: string | null
  participantUserIds?: string[]
}

export interface CreateEvidenceRequest {
  type: EvidenceType
  source: EvidenceSource
  storageUri?: string | null
  parsedData?: string | null
  linkedTripId?: string | null
}

export interface UpdateEvidenceRequest {
  type?: EvidenceType
  source?: EvidenceSource
  storageUri?: string | null
  parsedData?: string | null
  linkedTripId?: string | null
}

