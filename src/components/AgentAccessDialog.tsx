import { Dialog, DialogContent } from '@/components/ui/dialog'
import type { AgentScope } from '@/data/types'
import { reviewActive } from '@/lib/variant'
import { AgentAccessWizard } from './AgentAccessWizard'

/** `agent` edits an existing scope; `sourceId` picks the source to start on. */
export type AccessTarget = { sourceId?: string; agent?: AgentScope }

/** Open while `target` is set. */
export function AgentAccessDialog({ target, onClose }: { target: AccessTarget | null; onClose: () => void }) {
  // The review toolbar is non-modal, so it stays clickable while this dialog is open.
  const review = reviewActive()
  return (
    // A modal dialog would block clicks on the review toolbar and pull focus out of its comment box.
    <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()} modal={!review}>
      {/* Radix draws no overlay for a non-modal dialog, so draw one for review mode. */}
      {review && target !== null && <div aria-hidden className="pointer-events-none fixed inset-0 z-50 bg-neutral-500/60" />}
      <DialogContent
        className="flex h-[min(680px,92svh)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[min(920px,calc(100%-2rem))]"
        onInteractOutside={(e) => e.target instanceof Element && e.target.closest('#ro-bar, #ro-pop') && e.preventDefault()}
      >
        {target && <AgentAccessWizard {...target} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}
