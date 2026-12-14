import { UploadWorkspace } from "./upload/upload-workspace";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl min-w-0 flex-1 flex-col justify-center gap-8 px-6 py-16">
      <UploadWorkspace />
    </main>
  );
}
