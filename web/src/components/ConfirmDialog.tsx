import { createSignal } from "solid-js"
import { Dialog, DialogContent } from "./ui/dialog"
import { mode } from "../lib/darkmode"
import { Button } from "./ui/button"

const [isConfirmDialogOpen, setConfirmDialogOpen] = createSignal(false)
const [confirmMessage, setConfirmMessage] = createSignal("")
const [confirmFunction, setConfirmFunction] = createSignal<() => void>(() => { })

export function openConfirmDialog(msg: string, f: () => void) {
  setConfirmMessage(msg)
  setConfirmFunction(() => () => { closeConfirmDialog(); f(); })
  setConfirmDialogOpen(true)
}

export function closeConfirmDialog() {
  setConfirmDialogOpen(false)
}

export default function ConfirmDialog() {

  return (<>
    <Dialog open={isConfirmDialogOpen()} onOpenChange={(isOpen) => {
      if (!isOpen) closeConfirmDialog()
    }} >
      <DialogContent class={`${mode()} text-foreground`}>
        <h1>{confirmMessage()}</h1>
        <Button onClick={confirmFunction()}>Confirm</Button>
        <Button onClick={closeConfirmDialog}>Cancle</Button>
      </DialogContent>
    </Dialog >
  </>)
}
