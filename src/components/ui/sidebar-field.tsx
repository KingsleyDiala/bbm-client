/**
 * Simple label + value display row used in sidebar disclosure panels.
 */
export function SidebarField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="py-3">
      <h5 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </h5>
      <p className="mt-0.5 text-sm text-gray-700" title={value}>
        {value}
      </p>
    </div>
  );
}
