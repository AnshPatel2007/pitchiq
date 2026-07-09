interface PageHeaderProps {
  title: string;
  description: string;
  actions?: React.ReactNode;
}

// Shared page header — one type scale across every route.
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-aqx-text md:text-[28px]">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-aqx-text-muted">{description}</p>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
