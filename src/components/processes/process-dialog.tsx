'use client'

import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ProcessForm } from './process-form'
import type { InterviewProcess } from '@/lib/types/database'

interface Props {
  process?: InterviewProcess
  companyId?: string
  children: React.ReactElement
}

export function ProcessDialog({ process, companyId, children }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={children} />
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{process ? 'Editar processo' : 'Novo processo'}</DialogTitle>
        </DialogHeader>
        <ProcessForm process={process} companyId={companyId} onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
