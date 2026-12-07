export default function FieldLimit({ value, limit }: { value: string; limit: number }) {
  const over = value.length > limit;
  return (
    <span aria-hidden="true" className={"block text-right font-body text-xs tabular-nums " + (over ? "text-light-error" : "text-light-on-surface-variant")}>
      {value.length} / {limit}{over ? " · Please shorten this text" : ""}
    </span>
  );
}
