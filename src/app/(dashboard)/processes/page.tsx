import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BriefcaseIcon, PlusIcon } from 'lucide-react'
import Link from 'next/link'
import { ProcessDialog } from '@/components/processes/process-dialog'
import {
  PROCESS_STATUS_LABELS,
  PROCESS_STATUS_COLORS,
  REMOTE_TYPE_LABELS,
  type ProcessStatus,
  type RemoteType,
} from '@/lib/types/database'

export default async function ProcessesPage() {
  const supabase = await createClient()

  const { data: processes } = await supabase
    .from('interview_processes')
    .select('*, companies(name), interview_stages(count)')
    .order('updated_at', { ascending: false })

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Processos</h1>
          <p className="text-muted-foreground text-sm mt-1">{processes?.length ?? 0} processo(s)</p>
        </div>
        <ProcessDialog>
          <Button size="sm" className="gap-2">
            <PlusIcon className="h-4 w-4" /> Adicionar
          </Button>
        </ProcessDialog>
      </div>

      {!processes?.length ? (
        <Card>
          <CardContent className="py-12 flex flex-col items-center gap-3 text-center">
            <BriefcaseIcon className="h-10 w-10 text-muted-foreground/40" />
            <div>
              <p className="font-medium">Nenhum processo ainda</p>
              <p className="text-sm text-muted-foreground">Comece adicionando uma vaga de interesse</p>
            </div>
            <ProcessDialog>
              <Button size="sm">Adicionar processo</Button>
            </ProcessDialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {processes.map(p => {
            const stageCount = (p.interview_stages as { count: number }[] | null)?.[0]?.count ?? 0
            return (
              <Link key={p.id} href={`/processes/${p.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="rounded-lg bg-slate-100 p-2 shrink-0">
                        <BriefcaseIcon className="h-4 w-4 text-slate-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{p.role_title}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {(p.companies as { name: string } | null)?.name}
                          {p.remote_type && ` · ${REMOTE_TYPE_LABELS[p.remote_type as RemoteType]}`}
                          {p.location && ` · ${p.location}`}
                          {` · ${stageCount} etapa(s)`}
                        </p>
                      </div>
                    </div>
                    <Badge className={`${PROCESS_STATUS_COLORS[p.status as ProcessStatus]} shrink-0`}>
                      {PROCESS_STATUS_LABELS[p.status as ProcessStatus]}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
