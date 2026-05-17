'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CalendarIcon, ExternalLinkIcon, PencilIcon, StarIcon, Trash2Icon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { StageDialog } from './stage-dialog'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { STAGE_STATUS_LABELS, type InterviewStage, type StageStatus } from '@/lib/types/database'
import { cn } from '@/lib/utils'

const STATUS_COLORS: Record<StageStatus, string> = {
  pending:   'bg-slate-100 text-slate-700',
  scheduled: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

interface Props {
  stage: InterviewStage
  index: number
}

export function StageCard({ stage, index }: Props) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()

  async function handleDelete() {
    setDeleting(true)
    const supabase = createClient()
    const { error } = await supabase.from('interview_stages').delete().eq('id', stage.id)
    setDeleting(false)
    if (error) {
      toast.error('Erro ao excluir etapa.')
      return
    }
    toast.success('Etapa excluída.')
    setDeleteOpen(false)
    router.refresh()
  }

  return (
    <>
      <Card>
        <CardContent className="py-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-mono text-muted-foreground shrink-0">
                #{index + 1}
              </span>
              <p className="font-semibold truncate">{stage.stage_name}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Badge className={STATUS_COLORS[stage.status as StageStatus]}>
                {STAGE_STATUS_LABELS[stage.status as StageStatus]}
              </Badge>
              <StageDialog processId={stage.process_id} stage={stage}>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  <PencilIcon className="h-3.5 w-3.5" />
                </Button>
              </StageDialog>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2Icon className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
            {stage.scheduled_at && (
              <span className="flex items-center gap-1">
                <CalendarIcon className="h-3.5 w-3.5" />
                {format(new Date(stage.scheduled_at), "dd MMM yyyy 'às' HH:mm", { locale: ptBR })}
              </span>
            )}
            {stage.interviewer && (
              <span>Entrevistador: {stage.interviewer}</span>
            )}
            {stage.meeting_link && (
              <a
                href={stage.meeting_link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-primary hover:underline"
              >
                Link <ExternalLinkIcon className="h-3 w-3" />
              </a>
            )}
          </div>

          {stage.your_score && (
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <StarIcon
                  key={i}
                  className={cn(
                    'h-4 w-4',
                    i < stage.your_score!
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-slate-200'
                  )}
                />
              ))}
            </div>
          )}

          {stage.feedback && (
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Feedback</p>
              <p className="text-sm whitespace-pre-wrap">{stage.feedback}</p>
            </div>
          )}

          {stage.notes && (
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Anotações</p>
              <p className="text-sm whitespace-pre-wrap text-muted-foreground">{stage.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir etapa</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir "{stage.stage_name}"? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Excluindo...' : 'Excluir'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
