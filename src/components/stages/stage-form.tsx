'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { STAGE_STATUS_LABELS, type InterviewStage } from '@/lib/types/database'

const schema = z.object({
  stage_name:   z.string().min(1, 'Nome da etapa é obrigatório'),
  stage_order:  z.number().int().min(1),
  status:       z.string().min(1),
  scheduled_at: z.string().optional(),
  interviewer:  z.string().optional(),
  meeting_link: z.string().url('URL inválida').or(z.literal('')).optional(),
  feedback:     z.string().optional(),
  your_score:   z.string().optional(),
  notes:        z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  processId: string
  stage?: InterviewStage
  nextOrder?: number
  onSuccess?: () => void
}

const SCORE_LABELS: Record<number, string> = {
  1: '1 — Muito ruim',
  2: '2 — Ruim',
  3: '3 — Neutro',
  4: '4 — Bom',
  5: '5 — Excelente',
}

const STAGE_SUGGESTIONS = [
  'Triagem RH',
  'Teste técnico',
  'Entrevista técnica',
  'Entrevista com gestor',
  'Entrevista cultural',
  'Painel de entrevistas',
  'Proposta de oferta',
]

export function StageForm({ processId, stage, nextOrder = 1, onSuccess }: Props) {
  const router = useRouter()
  const isEditing = !!stage

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      stage_name:   stage?.stage_name ?? '',
      stage_order:  stage?.stage_order ?? nextOrder,
      status:       stage?.status ?? 'pending',
      scheduled_at: stage?.scheduled_at
        ? new Date(stage.scheduled_at).toISOString().slice(0, 16)
        : '',
      interviewer:  stage?.interviewer ?? '',
      meeting_link: stage?.meeting_link ?? '',
      feedback:     stage?.feedback ?? '',
      your_score:   stage?.your_score?.toString() ?? '',
      notes:        stage?.notes ?? '',
    },
  })

  async function onSubmit(values: FormValues) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = {
      user_id:      user.id,
      process_id:   processId,
      stage_name:   values.stage_name,
      stage_order:  values.stage_order,
      status:       values.status,
      scheduled_at: values.scheduled_at ? new Date(values.scheduled_at).toISOString() : null,
      interviewer:  values.interviewer || null,
      meeting_link: values.meeting_link || null,
      feedback:     values.feedback || null,
      your_score:   values.your_score ? parseInt(values.your_score) : null,
      notes:        values.notes || null,
    }

    const { error } = isEditing
      ? await supabase.from('interview_stages').update(payload).eq('id', stage.id)
      : await supabase.from('interview_stages').insert(payload)

    if (error) {
      toast.error('Erro ao salvar etapa.')
      return
    }

    toast.success(isEditing ? 'Etapa atualizada.' : 'Etapa adicionada.')
    onSuccess?.()
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="stage_name">Nome da etapa *</Label>
        <Input
          id="stage_name"
          {...register('stage_name')}
          list="stage-suggestions"
          placeholder="Ex: Entrevista técnica"
        />
        <datalist id="stage-suggestions">
          {STAGE_SUGGESTIONS.map(s => <option key={s} value={s} />)}
        </datalist>
        {errors.stage_name && <p className="text-destructive text-xs">{errors.stage_name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={watch('status')} onValueChange={v => setValue('status', v ?? 'pending')}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(STAGE_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Ordem</Label>
          <Input
            type="number"
            min={1}
            value={watch('stage_order')}
            onChange={e => setValue('stage_order', parseInt(e.target.value) || 1)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="scheduled_at">Data/hora</Label>
        <Input id="scheduled_at" type="datetime-local" {...register('scheduled_at')} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="interviewer">Entrevistador</Label>
          <Input id="interviewer" {...register('interviewer')} placeholder="Nome ou e-mail" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="meeting_link">Link da reunião</Label>
          <Input id="meeting_link" {...register('meeting_link')} placeholder="https://meet..." />
          {errors.meeting_link && <p className="text-destructive text-xs">{errors.meeting_link.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Sua avaliação</Label>
        <Select
          value={watch('your_score') ?? ''}
          onValueChange={v => setValue('your_score', (!v || v === '__none__') ? '' : v)}
        >
          <SelectTrigger><SelectValue placeholder="Como foi?" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">Sem avaliação</SelectItem>
            {Object.entries(SCORE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="feedback">Feedback recebido</Label>
        <Textarea id="feedback" {...register('feedback')} rows={2} placeholder="O que disseram..." />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Suas anotações</Label>
        <Textarea id="notes" {...register('notes')} rows={2} placeholder="Perguntas, pontos de atenção..." />
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Adicionar etapa'}
        </Button>
      </div>
    </form>
  )
}
