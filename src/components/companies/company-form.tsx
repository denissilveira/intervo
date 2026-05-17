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
import { toast } from 'sonner'
import type { Company } from '@/lib/types/database'

const schema = z.object({
  name:               z.string().min(1, 'Nome é obrigatório'),
  website:            z.string().url('URL inválida').or(z.literal('')).optional(),
  recruiter_name:     z.string().optional(),
  recruiter_contact:  z.string().optional(),
  notes:              z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  company?: Company
  onSuccess?: () => void
}

export function CompanyForm({ company, onSuccess }: Props) {
  const router = useRouter()
  const isEditing = !!company

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name:              company?.name ?? '',
      website:           company?.website ?? '',
      recruiter_name:    company?.recruiter_name ?? '',
      recruiter_contact: company?.recruiter_contact ?? '',
      notes:             company?.notes ?? '',
    },
  })

  async function onSubmit(values: FormValues) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const payload = {
      user_id:           user.id,
      name:              values.name,
      website:           values.website || null,
      recruiter_name:    values.recruiter_name || null,
      recruiter_contact: values.recruiter_contact || null,
      notes:             values.notes || null,
    }

    const { error } = isEditing
      ? await supabase.from('companies').update(payload).eq('id', company.id)
      : await supabase.from('companies').insert(payload)

    if (error) {
      toast.error('Erro ao salvar empresa.')
      return
    }

    toast.success(isEditing ? 'Empresa atualizada.' : 'Empresa adicionada.')
    onSuccess?.()
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Nome da empresa *</Label>
        <Input id="name" {...register('name')} placeholder="Ex: Nubank" />
        {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="website">Site</Label>
        <Input id="website" {...register('website')} placeholder="https://..." />
        {errors.website && <p className="text-destructive text-xs">{errors.website.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="recruiter_name">Nome do recrutador</Label>
          <Input id="recruiter_name" {...register('recruiter_name')} placeholder="Ana Silva" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="recruiter_contact">Contato do recrutador</Label>
          <Input id="recruiter_contact" {...register('recruiter_contact')} placeholder="email ou LinkedIn" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Observações</Label>
        <Textarea id="notes" {...register('notes')} placeholder="Anotações gerais..." rows={3} />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Adicionar empresa'}
        </Button>
      </div>
    </form>
  )
}
