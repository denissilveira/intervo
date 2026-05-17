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
import { PROCESS_STATUS_LABELS, REMOTE_TYPE_LABELS, type InterviewProcess } from '@/lib/types/database'
import { useEffect, useState } from 'react'
import type { Company } from '@/lib/types/database'

const schema = z.object({
  company_id:  z.string().min(1, 'Empresa é obrigatória'),
  role_title:  z.string().min(1, 'Cargo é obrigatório'),
  status:      z.string().min(1),
  salary_min:  z.string().optional(),
  salary_max:  z.string().optional(),
  currency:    z.string().optional(),
  location:    z.string().optional(),
  remote_type: z.string().optional(),
  source_link: z.string().url('URL inválida').or(z.literal('')).optional(),
  notes:       z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  process?: InterviewProcess
  companyId?: string
  onSuccess?: () => void
}

export function ProcessForm({ process, companyId, onSuccess }: Props) {
  const router = useRouter()
  const isEditing = !!process
  const [companies, setCompanies] = useState<Company[]>([])

  useEffect(() => {
    const supabase = createClient()
    supabase.from('companies').select('id, name').order('name').then(({ data }) => {
      if (data) setCompanies(data as Company[])
    })
  }, [])

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      company_id:  companyId ?? process?.company_id ?? '',
      role_title:  process?.role_title ?? '',
      status:      process?.status ?? 'bookmarked',
      salary_min:  process?.salary_min?.toString() ?? '',
      salary_max:  process?.salary_max?.toString() ?? '',
      currency:    process?.currency ?? 'BRL',
      location:    process?.location ?? '',
      remote_type: process?.remote_type ?? '',
      source_link: process?.source_link ?? '',
      notes:       process?.notes ?? '',
    },
  })

  async function onSubmit(values: FormValues) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = {
      user_id:     user.id,
      company_id:  values.company_id,
      role_title:  values.role_title,
      status:      values.status,
      salary_min:  values.salary_min ? parseFloat(values.salary_min) : null,
      salary_max:  values.salary_max ? parseFloat(values.salary_max) : null,
      currency:    values.currency || 'BRL',
      location:    values.location || null,
      remote_type: values.remote_type || null,
      source_link: values.source_link || null,
      notes:       values.notes || null,
    }

    const { error } = isEditing
      ? await supabase.from('interview_processes').update(payload).eq('id', process.id)
      : await supabase.from('interview_processes').insert(payload)

    if (error) {
      toast.error('Erro ao salvar processo.')
      return
    }

    toast.success(isEditing ? 'Processo atualizado.' : 'Processo adicionado.')
    onSuccess?.()
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Empresa *</Label>
        <Select
          value={watch('company_id')}
          onValueChange={v => setValue('company_id', v ?? '')}
          disabled={!!companyId}
        >
          <SelectTrigger>
            <SelectValue placeholder="Selecione uma empresa" />
          </SelectTrigger>
          <SelectContent>
            {companies.map(c => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.company_id && <p className="text-destructive text-xs">{errors.company_id.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="role_title">Cargo *</Label>
        <Input id="role_title" {...register('role_title')} placeholder="Ex: Senior Backend Engineer" />
        {errors.role_title && <p className="text-destructive text-xs">{errors.role_title.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={watch('status')} onValueChange={v => setValue('status', v ?? 'bookmarked')}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(PROCESS_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Modalidade</Label>
          <Select
            value={watch('remote_type') ?? ''}
            onValueChange={v => setValue('remote_type', (!v || v === '__none__') ? '' : v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecionar..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">Não especificado</SelectItem>
              {Object.entries(REMOTE_TYPE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="location">Localização</Label>
        <Input id="location" {...register('location')} placeholder="Ex: São Paulo, SP" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="salary_min">Salário mín.</Label>
          <Input id="salary_min" type="number" {...register('salary_min')} placeholder="10000" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="salary_max">Salário máx.</Label>
          <Input id="salary_max" type="number" {...register('salary_max')} placeholder="15000" />
        </div>
        <div className="space-y-1.5">
          <Label>Moeda</Label>
          <Select value={watch('currency') ?? 'BRL'} onValueChange={v => setValue('currency', v ?? 'BRL')}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="BRL">BRL</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="source_link">Link da vaga</Label>
        <Input id="source_link" {...register('source_link')} placeholder="https://..." />
        {errors.source_link && <p className="text-destructive text-xs">{errors.source_link.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Observações</Label>
        <Textarea id="notes" {...register('notes')} rows={3} placeholder="Anotações..." />
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Adicionar processo'}
        </Button>
      </div>
    </form>
  )
}
