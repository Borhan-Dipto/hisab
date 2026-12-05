import { UploadWorkspace } from "./upload/upload-workspace";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl min-w-0 flex-col justify-center gap-8 px-6 py-16">
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold tracking-tight">Hisab</h1>
        <p className="text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
          Match your courier&apos;s cash-on-delivery payouts against your orders and see what you are still owed.
        </p>
      </div>
      <UploadWorkspace />
    </main>
  );
}
