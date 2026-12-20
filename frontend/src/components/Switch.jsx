import * as RadixSwitch from "@radix-ui/react-switch";
import clsx from "clsx";

export default function Switch({
  checked,
  onCheckedChange,
  id,
  ariaLabel,
  disabled = false
}) {
  return (
    <RadixSwitch.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={ariaLabel}
      className={clsx(
        "relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50",
        checked
          ? "border-slate-900 bg-slate-900"
          : "border-slate-300 bg-slate-200"
      )}
    >
      <RadixSwitch.Thumb
        className={clsx(
          "pointer-events-none block h-4 w-4 rounded-full bg-white shadow-xs transition-transform",
          checked ? "translate-x-5" : "translate-x-0.5"
        )}
      />
    </RadixSwitch.Root>
  );
}
