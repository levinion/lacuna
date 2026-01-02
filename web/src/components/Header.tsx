import UploadButton from "./UploadButton";
import { Button } from "./ui/button";
import { CgDarkMode } from "solid-icons/cg";
import { mode, setMode } from "../lib/darkmode";
import Logo from "../assets/lacuna.svg"
import { navigate } from "../lib/navigate";
import LoginButton from "./LoginButton";

export default function Header() {
  return (<>
    <div class="flex p-5 gap-4 fixed top-0 left-0 w-full z-10 bg-background">
      <img src={Logo} class="h-[1.875em]" />
      <label class="text-3xl font-bold text-foreground" onClick={() => {
        navigate("/")
      }}>Lacuna</label>
      <div class="flex-grow" />
      <LoginButton />
      <Button onClick={() => {
        setMode(mode() === "dark" ? "light" : "dark")
      }}>
        <CgDarkMode />
      </Button>
      <UploadButton />
    </div>
  </>)
}
