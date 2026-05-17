import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeftIcon, ExternalLinkIcon, PencilIcon, PlusIcon } from 'lucide-react'
import Link from 'next/link'
import { CompanyDialog } from '@/components/companies/company-dialog'
import { ProcessDialog } from '@/components/processes/process-dialog'
import { PROCESS_STATUS_LABELS, PROCESS_STATUS_COLORS, type ProcessStatus } from '@/lib/types/database'
import { DeleteCompanyButton } from '@/components/companies/delete-company-button'

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: company } = await supabase
    .from('companies')
    .select('*')
    .eq('id', id)
    .single()

  if (!company) notFound()

  const { data: processes } = await supabase
    .from('interview_processes')
    .select('*, interview_stages(count)')
    .eq('company_id', id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/companies">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeftIcon className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold truncate">{company.name}</h1>
        </div>
        <div className="flex gap-2 shrink-0">
          <CompanyDialog company={company}>
            <Button variant="outline" size="sm" className="gap-1.5">
              <PencilIcon className="h-3.5 w-3.5" /> Editar
            </Button>
          </CompanyDialog>
          <DeleteCompanyButton companyId={company.id} />
        </div>
      </div>

      {/* Company info */}
      <Card>
        <CardContent className="pt-4 grid grid-cols-2 gap-4 text-sm">
          {company.website && (
            <div>
              <p className="text-muted-foreground text-xs">Site</p>
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-primary hover:underline mt-0.5"
              >
                {company.website.replace(/^https?:\/\//, '')}
                <ExternalLinkIcon className="h-3 w-3" />
              </a>
            </div>
          )}
          {company.recruiter_name && (
            <div>
              <p className="text-muted-foreground text-xs">Recrutador</p>
              <p className="mt-0.5">{company.recruiter_name}</p>
            </div>
          )}
          {company.recruiter_contact && (
            <div>
              <p className="text-muted-foreground text-xs">Contato</p>
              <p className="mt-0.5">{company.recruiter_contact}</p>
            </div>
          )}
          {company.notes && (
            <div className="col-span-2">
              <p className="text-muted-foreground text-xs">Observações</p>
              <p className="mt-0.5 whitespace-pre-wrap">{company.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Processes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Processos ({processes?.length ?? 0})</h2>
          <ProcessDialog companyId={company.id}>
            <Button size="sm" variant="outline" className="gap-1.5">
              <PlusIcon className="h-4 w-4" /> Novo processo
            </Button>
          </ProcessDialog>
        </div>

        {!processes?.length ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-sm text-muted-foreground">Nenhum processo para esta empresa.</p>
            </CardContent>
          </Card>
        ) : (
          processes.map(p => {
            const stageCount = (p.interview_stages as { count: number }[] | null)?.[0]?.count ?? 0
            return (
              <Link key={p.id} href={`/processes/${p.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{p.role_title}</p>
                      <p className="text-xs text-muted-foreground">
                        {stageCount} etapa(s)
                        {p.location && ` · ${p.location}`}
                        {p.remote_type && ` · ${p.remote_type}`}
                      </p>
                    </div>
                    <Badge className={PROCESS_STATUS_COLORS[p.status as ProcessStatus]}>
                      {PROCESS_STATUS_LABELS[p.status as ProcessStatus]}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            )
          })
        )}
      </div>
    </div>
  )
}
