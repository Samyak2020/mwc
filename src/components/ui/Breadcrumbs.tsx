// Breadcrumbs: the trail from Home to the current page, as quiet small text
// with a thin chevron between steps. The last step is the page itself (not a
// link) and truncates on narrow screens. Also writes the BreadcrumbList
// structured data search engines read.

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, className = "" }: { items: Crumb[]; className?: string }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: c.href } : {}),
    })),
  };
  return (
    <nav aria-label="Breadcrumb" className={className}>
      {/* one line: the steps keep their width and the page's own title truncates */}
      <ol className="flex min-w-0 items-center gap-2 text-sm leading-[1.4] text-fg/55">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.label} className={`flex items-center gap-2 ${last ? "min-w-0" : "shrink-0"}`} title={last ? c.label : undefined}>
              {i > 0 && (
                <svg aria-hidden width="6" height="10" viewBox="0 0 6 10" className="shrink-0 text-fg/35">
                  <path d="M1 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {last || !c.href ? (
                <span aria-current={last ? "page" : undefined} className="truncate text-fg/80">
                  {c.label}
                </span>
              ) : (
                <a
                  href={c.href}
                  className="rounded-[2px] underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] duration-[var(--duration-fast)] hover:text-fg hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  {c.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </nav>
  );
}
