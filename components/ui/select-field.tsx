"use client";
import * as React from "react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "./select";

/**
 * <select> o'rnini bosadigan premium tanlash maydoni (shadcn Select asosida).
 * Odatdagi <select> kabi yoziladi: value / onChange / <option> / <optgroup>.
 * onChange ga { target: { value } } ko'rinishidagi hodisa keladi, shuning uchun
 * mavjud `e.target.value` kodi o'zgarishsiz ishlaydi.
 */
type Opt = { value: string; label: React.ReactNode; disabled?: boolean };
type Grp = { label: React.ReactNode; options: Opt[] };

const EMPTY = "__empty__";
const enc = (v: string) => (v === "" ? EMPTY : v);
const dec = (v: string) => (v === EMPTY ? "" : v);

function textOf(n: React.ReactNode): string {
  if (n == null || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(n)) return textOf(n.props.children);
  return "";
}

function readOption(el: React.ReactElement<{ value?: string | number; children?: React.ReactNode; disabled?: boolean }>): Opt {
  const { value, children, disabled } = el.props;
  return { value: value === undefined ? textOf(children) : String(value), label: children, disabled };
}

function parse(children: React.ReactNode): (Opt | Grp)[] {
  const out: (Opt | Grp)[] = [];
  React.Children.forEach(children, (ch) => {
    if (!React.isValidElement(ch)) return;
    if (ch.type === React.Fragment) {
      out.push(...parse((ch.props as { children?: React.ReactNode }).children));
    } else if (ch.type === "optgroup") {
      const p = ch.props as { label?: React.ReactNode; children?: React.ReactNode };
      out.push({ label: p.label, options: parse(p.children).filter((o): o is Opt => "value" in o) });
    } else if (ch.type === "option") {
      out.push(readOption(ch as React.ReactElement<{ value?: string; children?: React.ReactNode; disabled?: boolean }>));
    }
  });
  return out;
}

type ChangeEvt = { target: { value: string; name?: string }; currentTarget: { value: string; name?: string } };

export type SelectFieldProps = {
  value?: string | number | null;
  defaultValue?: string | number;
  onChange?: (e: ChangeEvt) => void;
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  size?: "sm" | "default";
  "aria-label"?: string;
  [data: `data-${string}`]: unknown;
};

export function SelectField({ value, defaultValue, onChange, children, className, style, id, name, disabled, required, placeholder, size, ...rest }: SelectFieldProps) {
  const items = React.useMemo(() => parse(children), [children]);
  const flat = items.flatMap((x) => ("options" in x ? x.options : [x]));
  const controlled = value !== undefined;
  const [inner, setInner] = React.useState(() => String(defaultValue ?? flat[0]?.value ?? ""));
  const current = controlled ? String(value ?? "") : inner;
  const known = flat.some((o) => o.value === current);
  const handle = (v: string) => {
    const real = dec(v);
    if (!controlled) setInner(real);
    onChange?.({ target: { value: real, name }, currentTarget: { value: real, name } });
  };
  const item = (o: Opt) => (
    <SelectItem key={o.value} value={enc(o.value)} disabled={o.disabled}>
      {o.label}
    </SelectItem>
  );
  return (
    <Select value={known ? enc(current) : undefined} onValueChange={handle} disabled={disabled} required={required} name={name}>
      <SelectTrigger id={id} size={size} className={className} style={style} aria-label={rest["aria-label"]} {...Object.fromEntries(Object.entries(rest).filter(([k]) => k.startsWith("data-")))}>
        <SelectValue placeholder={placeholder ?? "Tanlang"} />
      </SelectTrigger>
      <SelectContent>
        {items.map((x, i) =>
          "options" in x ? (
            <SelectGroup key={`g${i}`}>
              <SelectLabel>{x.label}</SelectLabel>
              {x.options.map(item)}
            </SelectGroup>
          ) : (
            item(x)
          )
        )}
      </SelectContent>
    </Select>
  );
}

export default SelectField;
