interface RatingBadgeProps {
  rating: string;
  size?: "sm" | "md" | "lg";
}

const ratingConfig: Record<string, { label: string; className: string; full: string }> = {
  E: {
    label: "E",
    className: "badge-E",
    full: "Everyone",
  },
  "E10+": {
    label: "E10+",
    className: "badge-E10",
    full: "Everyone 10+",
  },
  T: {
    label: "T",
    className: "badge-T",
    full: "Teen",
  },
  M: {
    label: "M",
    className: "badge-M",
    full: "Mature 17+",
  },
};

export default function RatingBadge({ rating, size = "sm" }: RatingBadgeProps) {
  const config = ratingConfig[rating] ?? ratingConfig["T"];

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5 rounded",
    md: "text-sm px-2.5 py-1 rounded-md",
    lg: "text-base px-3 py-1.5 rounded-lg font-semibold",
  };

  return (
    <span
      className={`inline-flex items-center font-bold font-mono ${config.className} ${sizeClasses[size]}`}
      title={config.full}
      aria-label={`Age Rating: ${config.full}`}
    >
      {config.label}
    </span>
  );
}
