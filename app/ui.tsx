// Adapted from Figma SDS Button and Input for native HTML. See FIGMA-LICENSE.txt.
import type { ComponentPropsWithoutRef } from "react";

type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: "primary" | "subtle";
  size?: "medium" | "small";
};
export function Button({ className="", size="medium", variant="primary", ...props }: ButtonProps) {
  return <button type="button" className={`button button-size-${size} button-variant-${variant} ${className}`} {...props}/>;
}

export function InputField({label, description, ...props}: ComponentPropsWithoutRef<"input"> & {
  label: string; description?: string;
}) {
  return <label className="field">{label}
    <input {...props}/>
    {description && <small>{description}</small>}
  </label>;
}
