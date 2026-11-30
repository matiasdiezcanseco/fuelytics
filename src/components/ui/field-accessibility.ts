export function inputAccessibilityLabel(
  label: string,
  value: string | undefined,
  placeholder: string | undefined,
  calculated: boolean,
) {
  const reading = value || placeholder;
  return calculated && reading ? `${label}, calculated ${reading}` : label;
}

export function unitChipAccessibilityLabel(label: string, unitName?: string) {
  return unitName ? `${unitName}: ${label}. Change` : `Change unit, ${label}`;
}
