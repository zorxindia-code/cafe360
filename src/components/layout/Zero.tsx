import type { ButtonHTMLAttributes } from "react";

/**
 * Sits over the last zero of the wordmark: a fill that closes the zero's counter,
 * then three white lines. In the landing logo it is decoration that draws in while
 * scrolling; in the top bar it is the menu button.
 */
export default function Zero({ as, className = "", ...rest }: { as?: "button" } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const inner = (<><span className="zero-fill" /><span className="zero-line" /><span className="zero-line" /><span className="zero-line" /></>);
  if (as === "button") return <button type="button" className={`zero ${className}`} {...rest}>{inner}</button>;
  return <span className={`zero ${className}`} aria-hidden>{inner}</span>;
}
