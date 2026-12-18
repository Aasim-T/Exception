export type SearchStep = {
  low: number;
  high: number;
  index: number;
  action: "hit" | "left" | "right" | "next";
};

export function readArray(input: string): number[] | null {
  const parts = input.split(",").map((value) => value.trim());
  if (
    parts.length < 3 ||
    parts.length > 8 ||
    parts.some((value) => !/^-?\d{1,2}$/.test(value))
  )
    return null;
  return parts.map(Number);
}

export function ascending(list: number[]): boolean {
  return list.every((value, i) => i === 0 || value >= list[i - 1]);
}

export function trace(
  list: number[],
  target: number,
  mode: "binary" | "linear",
): SearchStep[] {
  const steps: SearchStep[] = [];
  let low = 0;
  let high = list.length - 1;
  while (low <= high) {
    const index = mode === "linear" ? low : Math.floor((low + high) / 2);
    const value = list[index]!;
    if (value === target) {
      steps.push({ low, high, index, action: "hit" });
      break;
    }
    if (mode === "binary" && value > target) {
      steps.push({ low, high, index, action: "left" });
      high = index - 1;
    } else {
      steps.push({
        low,
        high,
        index,
        action: mode === "linear" ? "next" : "right",
      });
      low = index + 1;
    }
  }
  return steps;
}

export function describeStep(
  values: number[],
  step: SearchStep,
  target: number,
): string {
  const { index, action, low, high } = step;
  const value = values[index];
  if (action === "hit") return "Found " + target + " at index " + index + ".";
  if (action === "next") {
    return (
      value +
      " differs from " +
      target +
      ". Check index " +
      (index + 1) +
      " next."
    );
  }
  const left = action === "left";
  const from = left ? index : low;
  const to = left ? high : index;
  const indices = from === to ? "index " + from : "indices " + from + "–" + to;
  const lost = values.slice(from, to + 1).includes(target);
  const foundLater =
    values.slice(low, from).includes(target) ||
    values.slice(to + 1, high + 1).includes(target);
  return (
    value +
    (left ? " > " : " < ") +
    target +
    ". Discard " +
    indices +
    "." +
    (lost
      ? foundLater
        ? " This skips a copy of the target."
        : " The target is in that discarded range."
      : "")
  );
}
