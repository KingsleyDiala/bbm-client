export default function OrSeparation({
  title,
  className,
  isCenter = false,
}: {
  title: string;
  className?: string;
  isCenter?: boolean;
}) {
  return (
    <div
      className={`mt-0.5 flex items-center ${className} ${
        isCenter ? 'justify-center' : 'justify-start'
      }`}
    >
      <span className="flex w-full items-center">
        <span className="h-px flex-1 bg-gray-100" />
        <span
          className={`mx-3 text-sm font-medium text-gray-500 2xl:text-base ${
            isCenter ? 'p-2.5' : ''
          }`}
        >
          {title}
        </span>
        <span className="h-px flex-1 bg-gray-100" />
      </span>
    </div>
  );
}
