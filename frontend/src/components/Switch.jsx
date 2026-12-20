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
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-[#E4E4E7] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B] disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-[#18181B]" : "bg-[#E4E4E7]"
      )}
    >
      <RadixSwitch.Thumb
        className={clsx(
          "pointer-events-none block h-3.5 w-3.5 rounded-full bg-white transition-transform",
          checked ? "translate-x-4.5" : "translate-x-0.5"
        )}
      />
    </RadixSwitch.Root>
  );
}
