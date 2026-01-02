import { createSignal } from "solid-js"

let [page, setPage] = createSignal(window.location.pathname)

window.addEventListener('popstate', () => {
  setPage(window.location.pathname)
});

function navigate(target: string) {
  if (target === window.location.pathname) return;
  setPage(target)
  window.history.pushState({}, "", target)
  console.log(`navigate to page: ${target}`)
}

export {
  page,
  navigate
}
