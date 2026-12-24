/** Explica por que uma ação externa não aparece na demonstração. */
export function IndisponivelNaDemonstracao({ children }: { children: string }) {
  return (
    <p className="mt-4 rounded-xl border border-dashed border-border bg-background/50 p-3 text-xs leading-5 text-muted-foreground">
      {children}
    </p>
  );
}
