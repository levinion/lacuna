import { BiRegularCloudUpload } from "solid-icons/bi";
import { upload } from "../api/api"
import { Button } from "./ui/button";
import { openConfirmDialog } from "./ConfirmDialog";
import { reloadImages } from "./Main";
import { Show } from "solid-js";
import { page } from "../lib/navigate";

export default function UploadButton() {

  let fileInput: HTMLInputElement | undefined;

  const tryUploading = () => {
    openConfirmDialog("Do you like to upload an image?", openFileInput)
  }

  const openFileInput = () => {
    if (fileInput) {
      fileInput.click()
    }
  }

  const uploadFile = (e: Event) => {
    let fileInput = e.target as HTMLInputElement
    if (fileInput.files) {
      for (const file of fileInput.files) {
        let [type, extension] = file.type.split("/")
        if (type !== "image") continue
        const reader = new FileReader();
        reader.onload = async (readEvent: ProgressEvent<FileReader>) => {
          upload({
            content: readEvent.target?.result as string,
            name: file.name.replace(/\.[^.]+$/, ""),
            extension: extension,
            public: true,
            checking: false,
          }).then(res => {
            console.log(res)
            reloadImages()
          }).catch(err => {
            console.error(err)
          })
        };
        reader.readAsDataURL(file);
      }
    }

  }

  return (
    <Show when={page() === "/"}>
      <Button onClick={tryUploading}>
        <BiRegularCloudUpload />
      </Button>
      <input type="file" ref={fileInput} onChange={uploadFile} class="hidden" />
    </Show>
  )
}
