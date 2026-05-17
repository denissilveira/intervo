'use client'

import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { CompanyForm } from './company-form'
import type { Company } from '@/lib/types/database'

interface Props {
  company?: Company
  children: React.ReactElement
}

export function CompanyDialog({ company, children }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={children} />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{company ? 'Editar empresa' : 'Nova empresa'}</DialogTitle>
        </DialogHeader>
        <CompanyForm company={company} onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
