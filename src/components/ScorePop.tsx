interface ScorePopProps {
  value: number;
  motionEnabled?: boolean;
}

export function ScorePop({ value, motionEnabled = true }: ScorePopProps) {
  if (!motionEnabled) {
    return <span className="text-portal font-bold">+{value}</span>;
  }
  return (
    <span className="inline-block text-portal font-bold text-2xl animate-score-pop" key={value}>
      +{value}
    </span>
  );
}
