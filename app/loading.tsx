export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      <p className="text-muted-foreground mt-4 text-sm">Loading…</p>
    </div>
  )
}
