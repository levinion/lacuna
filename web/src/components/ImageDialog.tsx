import { createSignal } from "solid-js"
import type { Image } from "../lib/model"
import { Dialog, DialogContent } from "./ui/dialog"
import { TextField, TextFieldInput, TextFieldLabel } from "./ui/text-field"
import { Button } from "./ui/button"
import { mode } from "../lib/darkmode"
import { openConfirmDialog } from "./ConfirmDialog"
import { del, update } from "../api/api"
import { reloadImages } from "./Main"
import { Switch, SwitchControl, SwitchLabel, SwitchThumb } from "./ui/switch"
import { showToast } from "./ui/toast"

const [isImageDialogOpen, setImageDialogOpen] = createSignal(false)
const [img, setImg] = createSignal<Image | null>(null)
const [name, setName] = createSignal("")
const [isPublic, setPublic] = createSignal(true);
const [isChecking, setChecking] = createSignal(false);
const [isBin, setBin] = createSignal(false);

export function openImageDialog(image: Image) {
  setImg(image)
  setName(image.name)
  setPublic(image.public)
  setChecking(image.checking)
  setBin(image.bin)
  setImageDialogOpen(true)
}

export function closeImageDialog() {
  setImageDialogOpen(false)
}

function tryDeleting() {
  openConfirmDialog("Do you really want to delete this image?", () => {
    let id = img()?.id
    if (id) {
      del({ id }).then(() => {
        showToast({ title: "Success" })
        closeImageDialog()
        reloadImages()
      })
    }
  });
}

function tryUpdating() {
  openConfirmDialog("Do you want to update this image?", () => {
    let id = img()?.id
    if (id) {
      update({ id, name: name(), public: isPublic(), bin: isBin() }).then(() => {
        showToast({ title: "Success" })
        closeImageDialog()
        reloadImages()
      })
    }
  });
}

export default function ImageDialog() {


  return (<>
    <Dialog open={isImageDialogOpen()} onOpenChange={(isOpen) => {
      if (!isOpen) closeImageDialog()
    }} >
      <DialogContent class={`${mode()} text-foreground`}>
        <img src={`${window.location.origin}/i/${img()?.id}`} class="my-4 rounded-lg" />

        <TextField>
          <TextFieldLabel>ID</TextFieldLabel>
          <TextFieldInput value={img()?.id} readonly />
        </TextField>

        <TextField>
          <TextFieldLabel>Name</TextFieldLabel>
          <TextFieldInput value={name()} onChange={setName} />
        </TextField>

        <TextField>
          <TextFieldLabel>Extension</TextFieldLabel>
          <TextFieldInput value={img()?.extension} readonly />
        </TextField>

        <Switch checked={isPublic()} onChange={setPublic} class="flex w-full">
          <SwitchLabel>Public</SwitchLabel>
          <div class="flex-grow" />
          <SwitchControl>
            <SwitchThumb />
          </SwitchControl>
        </Switch>

        <Switch checked={isChecking()} onChange={setChecking} class="flex w-full">
          <SwitchLabel>Checking</SwitchLabel>
          <div class="flex-grow" />
          <SwitchControl>
            <SwitchThumb />
          </SwitchControl>
        </Switch>

        <Switch checked={isBin()} onChange={setBin} class="flex w-full">
          <SwitchLabel>Bin</SwitchLabel>
          <div class="flex-grow" />
          <SwitchControl>
            <SwitchThumb />
          </SwitchControl>
        </Switch>

        <Button onClick={tryUpdating}>Save</Button>
        <Button onClick={tryDeleting}>Delete</Button>
      </DialogContent>
    </Dialog>
  </>)
}
