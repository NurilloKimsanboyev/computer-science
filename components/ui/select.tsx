"use client";
import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { cn } from "@/lib/utils";

function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}
function SelectGroup(props: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}
function SelectValue(props: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

function SelectTrigger({ className, size = "default", children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger> & { size?: "sm" | "default" }) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "tw:group/sel tw:inline-flex tw:w-fit tw:min-w-[8rem] tw:cursor-pointer tw:items-center tw:justify-between tw:gap-2 tw:whitespace-nowrap tw:rounded-[10px] tw:border tw:bg-card tw:px-3.5 tw:text-left tw:text-[0.95rem] tw:font-medium tw:text-foreground",
        "tw:shadow-[0_1px_2px_rgba(15,23,42,.06)] tw:outline-none tw:transition-[border-color,box-shadow,background-color] tw:duration-150",
        "tw:hover:border-[color-mix(in_srgb,var(--brand)_45%,var(--line))] tw:hover:bg-[color-mix(in_srgb,var(--brand)_3%,var(--panel))]",
        "tw:focus-visible:border-primary tw:focus-visible:ring-[3px] tw:focus-visible:ring-primary/20 tw:data-[state=open]:border-primary tw:data-[state=open]:ring-[3px] tw:data-[state=open]:ring-primary/20",
        "tw:disabled:cursor-not-allowed tw:disabled:opacity-50 tw:data-[placeholder]:text-muted-foreground",
        "tw:data-[size=default]:h-11 tw:data-[size=sm]:h-9 tw:data-[size=sm]:px-3 tw:data-[size=sm]:text-sm",
        "tw:*:data-[slot=select-value]:line-clamp-1 tw:*:data-[slot=select-value]:flex tw:*:data-[slot=select-value]:items-center tw:*:data-[slot=select-value]:gap-2",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="tw:size-4 tw:shrink-0 tw:text-muted-foreground tw:transition-transform tw:duration-200 tw:group-data-[state=open]/sel:rotate-180 tw:group-data-[state=open]/sel:text-primary" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({ className, children, position = "popper", ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        className={cn(
          "tw:relative tw:z-[95] tw:max-h-(--radix-select-content-available-height) tw:min-w-[8rem] tw:origin-(--radix-select-content-transform-origin) tw:overflow-hidden tw:rounded-xl tw:border tw:bg-popover tw:text-popover-foreground",
          "tw:shadow-[0_24px_60px_-18px_rgba(15,23,42,.35),0_2px_6px_rgba(15,23,42,.06)]",
          "tw:data-[state=open]:animate-in tw:data-[state=closed]:animate-out tw:data-[state=closed]:fade-out-0 tw:data-[state=open]:fade-in-0 tw:data-[state=closed]:zoom-out-95 tw:data-[state=open]:zoom-in-95 tw:data-[side=bottom]:slide-in-from-top-2 tw:data-[side=top]:slide-in-from-bottom-2",
          position === "popper" && "tw:data-[side=bottom]:translate-y-1.5 tw:data-[side=top]:-translate-y-1.5",
          className
        )}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn("tw:p-1.5", position === "popper" && "tw:h-[var(--radix-select-trigger-height)] tw:w-full tw:min-w-[var(--radix-select-trigger-width)] tw:scroll-my-1")}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <SelectPrimitive.Label data-slot="select-label" className={cn("tw:px-2.5 tw:py-1.5 tw:text-xs tw:font-semibold tw:uppercase tw:tracking-wide tw:text-muted-foreground", className)} {...props} />;
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "tw:relative tw:flex tw:w-full tw:cursor-pointer tw:select-none tw:items-center tw:gap-2 tw:rounded-lg tw:py-2.5 tw:pl-3 tw:pr-9 tw:text-[0.93rem] tw:outline-none tw:transition-colors",
        "tw:focus:bg-[color-mix(in_srgb,var(--brand)_10%,transparent)] tw:focus:text-foreground",
        "tw:data-[state=checked]:font-semibold tw:data-[state=checked]:text-primary tw:data-[disabled]:pointer-events-none tw:data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      <span className="tw:absolute tw:right-3 tw:flex tw:size-4 tw:items-center tw:justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="tw:size-4 tw:text-primary" strokeWidth={2.5} />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator data-slot="select-separator" className={cn("tw:pointer-events-none tw:-mx-1.5 tw:my-1.5 tw:h-px tw:bg-border", className)} {...props} />;
}
function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton data-slot="select-scroll-up-button" className={cn("tw:flex tw:cursor-default tw:items-center tw:justify-center tw:py-1 tw:text-muted-foreground", className)} {...props}>
      <ChevronUpIcon className="tw:size-4" />
    </SelectPrimitive.ScrollUpButton>
  );
}
function SelectScrollDownButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton data-slot="select-scroll-down-button" className={cn("tw:flex tw:cursor-default tw:items-center tw:justify-center tw:py-1 tw:text-muted-foreground", className)} {...props}>
      <ChevronDownIcon className="tw:size-4" />
    </SelectPrimitive.ScrollDownButton>
  );
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue };
