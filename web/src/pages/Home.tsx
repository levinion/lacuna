import Header from "../components/Header";
import Main from "../components/Main";
import ImageDialog from "../components/ImageDialog"

export default function Home() {
  return (
    <>
      <div class="flex flex-col h-full">
        <Header />
        <Main />
        <ImageDialog />
      </div >
    </>
  );
}
