'use client'

import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { StageForm } from './stage-form'
import type { InterviewStage } from '@/lib/types/database'

interface Props {
  processId: string
  stage?: InterviewStage
  nextOrder?: number
  children: React.ReactElement
}

export function StageDialog({ processId, stage, nextOrder, children }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={children} />
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{stage ? 'Editar etapa' : 'Nova etapa'}</DialogTitle>
        </DialogHeader>
        <StageForm
          processId={processId}
          stage={stage}
          nextOrder={nextOrder}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
