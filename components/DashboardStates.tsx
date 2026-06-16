export function DashboardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 mb-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl2 border border-base-800 bg-base-900" />
        ))}
      </div>
      <div className="h-80 rounded-xl2 border border-base-800 bg-base-900 mb-6" />
      <div className="h-96 rounded-xl2 border border-base-800 bg-base-900" />
    </div>
  );
}

export function DashboardError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-xl2 border border-ember-400/30 bg-ember-400/5 p-8 text-center">
      <p className="text-ember-400 font-medium mb-2">Não foi possível carregar o painel</p>
      <p className="text-sm text-ink-300 mb-5 max-w-md mx-auto">{message}</p>
      <button
        onClick={onRetry}
        className="rounded-full bg-gold-400 text-base-950 px-5 py-2 text-sm font-medium hover:bg-gold-300 transition-colors"
      >
        Tentar novamente
      </button>
    </div>
  );
}
