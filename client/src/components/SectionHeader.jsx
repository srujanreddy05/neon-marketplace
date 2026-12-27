export default function SectionHeader({
  number,
  anchorId,
  title,
  subtitle,
  action,
  badge,
}) {
  return (
    <div id={`section-${number}`} className="scroll-mt-6">
      {anchorId && <span id={anchorId} className="block scroll-mt-6" />}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-gray-200 pb-4">
        <div className="max-w-3xl">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-[#ff6a00]">
              SECTION {number}
            </span>
            {badge && (
              <span className="rounded-full bg-[#14143c]/5 px-2.5 py-0.5 text-xs font-medium text-[#14143c]">
                {badge}
              </span>
            )}
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#14143c]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
    </div>
  );
}