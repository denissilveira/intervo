import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BriefcaseIcon, BuildingIcon, CalendarIcon, TrendingUpIcon } from 'lucide-react'
import Link from 'next/link'
import { PROCESS_STATUS_LABELS, PROCESS_STATUS_COLORS, type ProcessStatus } from '@/lib/types/database'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default async function DashboardPage() {
  const supabase = await createClient()

  const [{ data: processes }, { data: stages }] = await Promise.all([
    supabase
      .from('interview_processes')
      .select('*, companies(name)')
      .order('updated_at', { ascending: false }),
    supabase
      .from('interview_stages')
      .select('*')
      .eq('status', 'scheduled')
      .gte('scheduled_at', new Date().toISOString())
      .order('scheduled_at', { ascending: true })
      .limit(5),
  ])

  const statusCounts = (processes ?? []).reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] ?? 0) + 1
    return acc
  }, {})

  const activeCount = (processes ?? []).filter(
    p => !['rejected', 'withdrawn', 'accepted'].includes(p.status)
  ).length

  const recentProcesses = (processes ?? []).slice(0, 5)

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Visão geral dos seus processos seletivos</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <BriefcaseIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Total</span>
            </div>
            <p className="text-2xl font-bold">{processes?.length ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUpIcon className="h-4 w-4 text-yellow-500" />
              <span className="text-xs text-muted-foreground">Ativos</span>
            </div>
            <p className="text-2xl font-bold">{activeCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <BuildingIcon className="h-4 w-4 text-blue-500" />
              <span className="text-xs text-muted-foreground">Entrevistando</span>
            </div>
            <p className="text-2xl font-bold">{statusCounts['interviewing'] ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <CalendarIcon className="h-4 w-4 text-green-500" />
              <span className="text-xs text-muted-foreground">Ofertas</span>
            </div>
            <p className="text-2xl font-bold">{statusCounts['offer'] ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Upcoming stages */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" /> Próximas entrevistas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!stages?.length ? (
              <p className="text-sm text-muted-foreground">Nenhuma entrevista agendada.</p>
            ) : (
              <ul className="space-y-3">
                {stages.map(stage => (
                  <li key={stage.id} className="flex items-start gap-3 text-sm">
                    <div className="mt-0.5 h-2 w-2 rounded-full bg-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{stage.stage_name}</p>
                      <p className="text-muted-foreground text-xs">
                        {format(new Date(stage.scheduled_at!), "dd MMM 'às' HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Recent processes */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BriefcaseIcon className="h-4 w-4" /> Processos recentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!recentProcesses.length ? (
              <p className="text-sm text-muted-foreground">
                Nenhum processo ainda.{' '}
                <Link href="/processes" className="text-primary underline-offset-4 hover:underline">
                  Adicionar
                </Link>
              </p>
            ) : (
              <ul className="space-y-3">
                {recentProcesses.map(p => (
                  <li key={p.id}>
                    <Link
                      href={`/processes/${p.id}`}
                      className="flex items-center justify-between gap-2 text-sm hover:opacity-75"
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">{p.role_title}</p>
                        <p className="text-muted-foreground text-xs truncate">
                          {(p.companies as { name: string } | null)?.name}
                        </p>
                      </div>
                      <Badge className={PROCESS_STATUS_COLORS[p.status as ProcessStatus]}>
                        {PROCESS_STATUS_LABELS[p.status as ProcessStatus]}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Status breakdown */}
      {Object.keys(statusCounts).length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Por status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Object.entries(statusCounts).map(([status, count]) => (
                <div
                  key={status}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium ${PROCESS_STATUS_COLORS[status as ProcessStatus]}`}
                >
                  <span>{PROCESS_STATUS_LABELS[status as ProcessStatus]}</span>
                  <span className="font-bold">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
