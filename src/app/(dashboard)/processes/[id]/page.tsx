import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeftIcon, ExternalLinkIcon, PencilIcon, PlusIcon } from 'lucide-react'
import Link from 'next/link'
import { ProcessDialog } from '@/components/processes/process-dialog'
import { StageDialog } from '@/components/stages/stage-dialog'
import { StageCard } from '@/components/stages/stage-card'
import { DeleteProcessButton } from '@/components/processes/delete-process-button'
import {
  PROCESS_STATUS_LABELS,
  PROCESS_STATUS_COLORS,
  REMOTE_TYPE_LABELS,
  type ProcessStatus,
  type RemoteType,
} from '@/lib/types/database'

export default async function ProcessDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: process } = await supabase
    .from('interview_processes')
    .select('*, companies(*)')
    .eq('id', id)
    .single()

  if (!process) notFound()

  const { data: stages } = await supabase
    .from('interview_stages')
    .select('*')
    .eq('process_id', id)
    .order('stage_order', { ascending: true })

  const company = process.companies as { id: string; name: string } | null

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/processes">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeftIcon className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate">{process.role_title}</h1>
          {company && (
            <Link href={`/companies/${company.id}`} className="text-sm text-muted-foreground hover:underline">
              {company.name}
            </Link>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <ProcessDialog process={process}>
            <Button variant="outline" size="sm" className="gap-1.5">
              <PencilIcon className="h-3.5 w-3.5" /> Editar
            </Button>
          </ProcessDialog>
          <DeleteProcessButton processId={process.id} />
        </div>
      </div>

      {/* Process info */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge className={PROCESS_STATUS_COLORS[process.status as ProcessStatus]}>
              {PROCESS_STATUS_LABELS[process.status as ProcessStatus]}
            </Badge>
            {process.remote_type && (
              <Badge variant="outline">{REMOTE_TYPE_LABELS[process.remote_type as RemoteType]}</Badge>
            )}
            {process.location && (
              <Badge variant="outline">{process.location}</Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            {(process.salary_min || process.salary_max) && (
              <div>
                <p className="text-muted-foreground text-xs">Faixa salarial</p>
                <p className="mt-0.5">
                  {process.salary_min?.toLocaleString('pt-BR')} – {process.salary_max?.toLocaleString('pt-BR')} {process.currency}
                </p>
              </div>
            )}
            {process.source_link && (
              <div>
                <p className="text-muted-foreground text-xs">Link da vaga</p>
                <a
                  href={process.source_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:underline mt-0.5"
                >
                  Abrir <ExternalLinkIcon className="h-3 w-3" />
                </a>
              </div>
            )}
            {process.notes && (
              <div className="col-span-2">
                <p className="text-muted-foreground text-xs">Observações</p>
                <p className="mt-0.5 whitespace-pre-wrap">{process.notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stages */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Etapas ({stages?.length ?? 0})</h2>
          <StageDialog processId={process.id} nextOrder={(stages?.length ?? 0) + 1}>
            <Button size="sm" variant="outline" className="gap-1.5">
              <PlusIcon className="h-4 w-4" /> Nova etapa
            </Button>
          </StageDialog>
        </div>

        {!stages?.length ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-sm text-muted-foreground">Nenhuma etapa registrada.</p>
              <StageDialog processId={process.id} nextOrder={1}>
                <Button size="sm" className="mt-3">Adicionar primeira etapa</Button>
              </StageDialog>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {stages.map((stage, index) => (
              <StageCard key={stage.id} stage={stage} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
