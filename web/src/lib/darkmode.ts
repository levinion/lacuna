import { createSignal } from "solid-js"

const isSystemPreferDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;

let [mode, setMode] = createSignal<"dark" | "light">(isSystemPreferDarkMode ? "dark" : "light")

export {
  mode, setMode
}
