
import { BiRegularLogIn } from 'solid-icons/bi'
import { Show, createResource } from "solid-js";
import { navigate, page } from '../lib/navigate';
import { Button } from './ui/button';
import { userinfo } from "../api/api"
import { openConfirmDialog } from './ConfirmDialog';
import { showToast } from './ui/toast';

let [info, { refetch }] = createResource([], userinfo)

export function reloadUserInfo() {
  refetch()
}

function tryLogout() {
  openConfirmDialog("Do you like to logout?", () => {
    localStorage.removeItem("token")
    navigate("/login")
    showToast({ title: "Logout success" })
  })
}

export default function LoginButton() {
  return (
    <Show when={page() === "/"}>
      <Show when={info()?.username} fallback={
        <Button onClick={() => { navigate("/login") }}>
          <BiRegularLogIn />
        </Button>
      }>
        <Button onClick={() => { tryLogout() }}>{info()?.username}</Button>
      </Show>
    </Show>
  )
}
