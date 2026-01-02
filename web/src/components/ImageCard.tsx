import {
  Card,
  CardContent,
} from "./ui/card"

import {
  Tabs, TabsContent, TabsList, TabsTrigger
} from "./ui/tabs"

import { TextField, TextFieldInput } from "./ui/text-field"

import type { Image } from "../lib/model"
import type { DOMElement } from "solid-js/jsx-runtime"
import { openImageDialog } from "./ImageDialog"

interface Props {
  data: Image
}

export default function ImageCard(props: Props) {

  const copyToClipboard = (e: MouseEvent & {
    currentTarget: HTMLInputElement;
    target: DOMElement;
  }
  ) => {
    e.currentTarget.select()
    navigator.clipboard.writeText(e.currentTarget.value)
  }

  return (<>
    <Card>
      <CardContent class="grid grid-cols-1 w-full gap-4 place-items-center">
        <img src={`${window.location.origin}/i/${props.data.id}`} class="my-4 rounded-lg" onClick={() => {
          openImageDialog(props.data)
        }} />

        <Tabs defaultValue="url" class="grid grid-cols-1 w-full gap-4 place-items-center">
          <TabsContent value="url" class="w-full">
            <TextField>
              <TextFieldInput readonly value={`${window.location.origin}/i/${props.data.id}`} class="w-full" onClick={copyToClipboard} />
            </TextField>
          </TabsContent>
          <TabsContent value="html" class="w-full">
            <TextField>
              <TextFieldInput readonly value={`<img src="${window.location.origin}/i/${props.data.id}" />`} class="w-full" onClick={copyToClipboard} />
            </TextField>
          </TabsContent>
          <TabsContent value="markdown" class="w-full">
            <TextField>
              <TextFieldInput readonly value={`![${props.data.name}](${window.location.origin}/i/${props.data.id})`} class="w-full" onClick={copyToClipboard} />
            </TextField>
          </TabsContent>
          <TabsList class="grid w-full grid-cols-3">
            <TabsTrigger value="url">
              URL
            </TabsTrigger>
            <TabsTrigger value="html">
              HTML
            </TabsTrigger>
            <TabsTrigger value="markdown">
              Markdown
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardContent>
    </Card>
  </>
  )
}
