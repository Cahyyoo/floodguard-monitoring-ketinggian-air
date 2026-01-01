// ====== components/ui/Badge.tsx ======
export function Badge({ children, className }: any) {
  return (
    <span className={`px-2 py-1 rounded-full text-sm ${className}`}>
      {children}
    </span>
  );
}
