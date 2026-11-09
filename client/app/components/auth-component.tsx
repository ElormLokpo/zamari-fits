export function AuthPage({
  title,
  intro,
  children,
  footer,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-14 sm:py-20">
      <h1 className="font-display text-5xl leading-none font-extrabold tracking-tight uppercase">
        {title}
      </h1>
      {intro && <p className="text-muted mt-3">{intro}</p>}
      <div className="mt-8">{children}</div>
      {footer && <p className="border-line mt-8 border-t pt-6 text-sm">{footer}</p>}
    </div>
  );
}
