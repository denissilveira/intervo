import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PlusIcon, BuildingIcon, ExternalLinkIcon } from 'lucide-react'
import Link from 'next/link'
import { CompanyDialog } from '@/components/companies/company-dialog'

export default async function CompaniesPage() {
  const supabase = await createClient()

  const { data: companies } = await supabase
    .from('companies')
    .select('*, interview_processes(count)')
    .order('name')

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Empresas</h1>
          <p className="text-muted-foreground text-sm mt-1">{companies?.length ?? 0} empresa(s) cadastrada(s)</p>
        </div>
        <CompanyDialog>
          <Button size="sm" className="gap-2">
            <PlusIcon className="h-4 w-4" /> Adicionar
          </Button>
        </CompanyDialog>
      </div>

      {!companies?.length ? (
        <Card>
          <CardContent className="py-12 flex flex-col items-center gap-3 text-center">
            <BuildingIcon className="h-10 w-10 text-muted-foreground/40" />
            <div>
              <p className="font-medium">Nenhuma empresa ainda</p>
              <p className="text-sm text-muted-foreground">Adicione as empresas onde está aplicando</p>
            </div>
            <CompanyDialog>
              <Button size="sm">Adicionar empresa</Button>
            </CompanyDialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {companies.map(company => {
            const processCount = (company.interview_processes as { count: number }[] | null)?.[0]?.count ?? 0
            return (
              <Card key={company.id} className="hover:shadow-md transition-shadow">
                <CardContent className="py-4 flex items-center justify-between gap-4">
                  <Link href={`/companies/${company.id}`} className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="rounded-lg bg-slate-100 p-2 shrink-0">
                      <BuildingIcon className="h-5 w-5 text-slate-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{company.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {processCount} processo(s) · {company.recruiter_name ?? 'sem recrutador'}
                      </p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2 shrink-0">
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground"
                        onClick={e => e.stopPropagation()}
                      >
                        <ExternalLinkIcon className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
