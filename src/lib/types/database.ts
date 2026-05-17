export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type ProcessStatus =
  | 'bookmarked'
  | 'applied'
  | 'screening'
  | 'interviewing'
  | 'offer'
  | 'rejected'
  | 'withdrawn'
  | 'accepted'

export type RemoteType = 'remote' | 'hybrid' | 'onsite'

export type StageStatus = 'pending' | 'scheduled' | 'completed' | 'cancelled'

export interface Company {
  id: string
  user_id: string
  name: string
  website: string | null
  recruiter_name: string | null
  recruiter_contact: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface InterviewProcess {
  id: string
  user_id: string
  company_id: string
  role_title: string
  status: ProcessStatus
  salary_min: number | null
  salary_max: number | null
  currency: string | null
  location: string | null
  remote_type: RemoteType | null
  source_link: string | null
  notes: string | null
  created_at: string
  updated_at: string
  companies?: Company
  interview_stages?: InterviewStage[]
}

export interface InterviewStage {
  id: string
  user_id: string
  process_id: string
  stage_name: string
  stage_order: number
  scheduled_at: string | null
  status: StageStatus
  interviewer: string | null
  meeting_link: string | null
  feedback: string | null
  your_score: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

export const PROCESS_STATUS_LABELS: Record<ProcessStatus, string> = {
  bookmarked:   'Salvo',
  applied:      'Aplicado',
  screening:    'Triagem',
  interviewing: 'Entrevistando',
  offer:        'Oferta',
  rejected:     'Rejeitado',
  withdrawn:    'Desistido',
  accepted:     'Aceito',
}

export const STAGE_STATUS_LABELS: Record<StageStatus, string> = {
  pending:   'Pendente',
  scheduled: 'Agendado',
  completed: 'Concluído',
  cancelled: 'Cancelado',
}

export const REMOTE_TYPE_LABELS: Record<RemoteType, string> = {
  remote:  'Remoto',
  hybrid:  'Híbrido',
  onsite:  'Presencial',
}

export const PROCESS_STATUS_COLORS: Record<ProcessStatus, string> = {
  bookmarked:   'bg-slate-100 text-slate-700',
  applied:      'bg-blue-100 text-blue-700',
  screening:    'bg-purple-100 text-purple-700',
  interviewing: 'bg-yellow-100 text-yellow-700',
  offer:        'bg-green-100 text-green-700',
  rejected:     'bg-red-100 text-red-700',
  withdrawn:    'bg-gray-100 text-gray-600',
  accepted:     'bg-emerald-100 text-emerald-700',
}
