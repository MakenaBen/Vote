export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  is_staff: boolean
}

export interface Election {
  id: number
  title: string
  description: string
  start_date: string
  end_date: string
  is_active: boolean
  candidates: Candidate[]
  total_votes: number
  blockchain_hash?: string
}

export interface Candidate {
  id: number
  name: string
  description: string
  party: string
  image_url?: string
  vote_count: number
}

export interface Vote {
  id: number
  election: number
  candidate: number
  voter: number
  timestamp: string
  blockchain_hash: string
  is_verified: boolean
}

export interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<void>
  register: (userData: RegisterData) => Promise<void>
  logout: () => void
  loading: boolean
}

export interface RegisterData {
  username: string
  email: string
  password: string
  first_name: string
  last_name: string
}

export interface ApiResponse<T> {
  data: T
  message?: string
  success: boolean
}

export interface VoteRequest {
  election_id: number
  candidate_id: number
}