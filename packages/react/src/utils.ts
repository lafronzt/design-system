export type ClassValue = string | false | null | undefined;
/** Joins class names, ignoring falsy values. */
export const cx = (...v: ClassValue[]): string => v.filter(Boolean).join(' ');
