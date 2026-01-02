import './App.css'
import Login from "./pages/Login"
import Home from "./pages/Home"
import { Dynamic } from 'solid-js/web'
import { page } from "./lib/navigate"
import { mode } from "./lib/darkmode"
import { Toaster } from "./components/ui/toast";
import ConfirmDialog from './components/ConfirmDialog'

const pages = {
  "/": Home,
  "/login": Login
}

export default function App() {
  return (
    <div id="app" class={`w-full h-full bg-background ${mode()} min-h-screen`}>
      <Dynamic component={(page() in pages ? pages[page() as keyof typeof pages] : Home)} />
      <Toaster />
      <ConfirmDialog />
    </div>
  )
}
