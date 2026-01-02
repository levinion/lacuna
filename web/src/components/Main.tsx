import { For, Show, createResource, createSignal } from "solid-js"
import { searchByString } from "../api/api"
import ImageCard from "./ImageCard"
import { TextField, TextFieldInput } from "./ui/text-field"

export function Loading() {
  return (
    <div class="flex items-center justify-center">
      <div
        class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-e-transparent align-[-0.125em] text-surface motion-reduce:animate-[spin_1.5s_linear_infinite] dark:text-white"
        role="status">
        <span
          class="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]"
        >Loading...</span
        >
      </div>
    </div>
  )
}


const [searchString, setSearchString] = createSignal("")

const [images, { refetch }] = createResource(searchString, searchByString)

export function reloadImages() {
  refetch()
}

let debounceTimer: number;

export default function Main() {
  return (
    <div>
      <div class="grid grid-cols-1 place-items-center text-foreground fixed top-0 left-0 w-full p-5 z-20 pointer-events-none">
        <div class="w-[30%]">
          <TextField class="pointer-events-auto font-bold">
            <TextFieldInput value={searchString()} onInput={(e) => {
              const v = e.currentTarget.value
              clearTimeout(debounceTimer)
              debounceTimer = setTimeout(() => {
                setSearchString(v)
              }, 300)
            }} />
          </TextField>
        </div>
      </div>
      <Show when={!images.error}>
        <div class="grid grid-cols-3 p-[5%] gap-[5%]">
          <For each={images()?.images} fallback={<Loading />}>
            {(item) => <div>
              <ImageCard data={item} />
            </div>
            }
          </For >
        </div>
      </Show>
    </div >)
}
