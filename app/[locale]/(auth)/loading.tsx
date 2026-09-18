export default function AuthLoading() {
  return (
    <div aria-busy="true" className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-28">
      <div aria-hidden className="space-y-6 animate-pulse motion-reduce:animate-none">
        <div className="h-10 w-3/4 rounded-11 bg-muted" />
        <div className="h-5 w-full rounded-11 bg-muted" />
        <div className="h-12 rounded-11 bg-muted" />
        <div className="h-12 rounded-11 bg-muted" />
        <div className="h-12 rounded-11 bg-muted" />
      </div>
    </div>
  );
}
