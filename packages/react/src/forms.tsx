import {
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  type ComponentPropsWithoutRef,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import {
  Checkbox as RxCheckbox,
  RadioGroup as RxRadioGroup,
  Select as RxSelect,
  Switch as RxSwitch,
} from 'radix-ui';
import { Check, ChevronDown, CircleAlert, Minus } from 'lucide-react';
import { cx } from './utils.js';

/* ---------- FormField ---------- */
export interface FieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: InputHTMLAttributes<HTMLInputElement>['aria-invalid'];
  'aria-required'?: InputHTMLAttributes<HTMLInputElement>['aria-required'];
}
export interface FormFieldProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Error message. Presence marks the control invalid. Text + icon, never colour alone. */
  error?: ReactNode;
  required?: boolean;
  className?: string;
  /** Either a render function receiving the wiring props, or a single control element that is cloned with them. */
  children: ((props: FieldControlProps) => ReactNode) | ReactElement<Partial<FieldControlProps>>;
}
/** Wires label, hint and error to a control via id / aria-describedby / aria-invalid. */
export function FormField({ label, hint, error, required, className, children }: FormFieldProps) {
  const uid = useId();
  const childProps = isValidElement(children) ? children.props : undefined;
  const id = childProps?.id ?? `${uid}-control`;
  const hintId = hint ? `${uid}-hint` : undefined;
  const errorId = error ? `${uid}-error` : undefined;
  const props: FieldControlProps = {
    id,
    'aria-describedby':
      [childProps?.['aria-describedby'], hintId, errorId].filter(Boolean).join(' ') || undefined,
    'aria-invalid': error ? true : childProps?.['aria-invalid'],
    'aria-required': required ? true : childProps?.['aria-required'],
  };
  return (
    <div className={cx('om-field', className)}>
      <label className="om-field__label" htmlFor={id}>
        {label}
        {required && (
          <span className="om-field__required" aria-hidden="true">
            {' '}
            *
          </span>
        )}
        {required && <span className="om-visually-hidden"> (required)</span>}
      </label>
      {typeof children === 'function'
        ? children(props)
        : isValidElement(children)
          ? cloneElement(children, props)
          : children}
      {hint && (
        <span id={hintId} className="om-field__hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className="om-field__error">
          <CircleAlert size={16} aria-hidden="true" />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}

/* ---------- Text controls ---------- */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Monospace + tabular numerals, for identifiers and numbers. */
  mono?: boolean;
}
export const Input = forwardRef<HTMLInputElement, InputProps>(({ mono, className, ...p }, ref) => (
  <input ref={ref} className={cx('om-input', mono && 'om-input--mono', className)} {...p} />
));
Input.displayName = 'Input';

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cx('om-textarea', className)} {...p} />
));
Textarea.displayName = 'Textarea';

/* ---------- Select (Radix: fully styleable listbox) ---------- */
export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}
export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  required?: boolean;
  /** Target inside the active theme scope when it differs from the document. */
  portalContainer?: HTMLElement | null;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: FieldControlProps['aria-invalid'];
  'aria-required'?: FieldControlProps['aria-required'];
  className?: string;
}
export function Select({ options, placeholder, className, id, ...rest }: SelectProps) {
  const { value, defaultValue, onValueChange, disabled, name, required, portalContainer, ...aria } =
    rest;
  return (
    <RxSelect.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
      name={name}
      required={required}
    >
      <RxSelect.Trigger
        id={id}
        className={cx('om-select', 'om-select__trigger', className)}
        {...aria}
      >
        <RxSelect.Value placeholder={placeholder} />
        <RxSelect.Icon>
          <ChevronDown size={16} aria-hidden="true" />
        </RxSelect.Icon>
      </RxSelect.Trigger>
      <RxSelect.Portal container={portalContainer}>
        <RxSelect.Content className="om-select__content" position="popper" sideOffset={4}>
          <RxSelect.Viewport>
            {options.map((o) => (
              <RxSelect.Item
                key={o.value}
                value={o.value}
                disabled={o.disabled}
                className="om-select__item"
              >
                <RxSelect.ItemText>{o.label}</RxSelect.ItemText>
                <RxSelect.ItemIndicator>
                  <Check size={16} aria-hidden="true" />
                </RxSelect.ItemIndicator>
              </RxSelect.Item>
            ))}
          </RxSelect.Viewport>
        </RxSelect.Content>
      </RxSelect.Portal>
    </RxSelect.Root>
  );
}

/* ---------- Choice controls ---------- */
export interface CheckboxProps extends Omit<
  ComponentPropsWithoutRef<typeof RxCheckbox.Root>,
  'children'
> {
  label?: ReactNode;
}
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ label, className, id, ...p }, ref) => {
    const uid = useId();
    const cid = id ?? uid;
    const box = (
      <RxCheckbox.Root ref={ref} id={cid} className={cx('om-checkbox', className)} {...p}>
        <RxCheckbox.Indicator className="om-checkbox__indicator">
          {p.checked === 'indeterminate' ? (
            <Minus size={16} aria-hidden="true" />
          ) : (
            <Check size={16} aria-hidden="true" />
          )}
        </RxCheckbox.Indicator>
      </RxCheckbox.Root>
    );
    return label ? (
      <span className="om-choice">
        {box}
        <label className="om-choice__label" htmlFor={cid}>
          {label}
        </label>
      </span>
    ) : (
      box
    );
  },
);
Checkbox.displayName = 'Checkbox';

export const RadioGroup = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof RxRadioGroup.Root>
>(({ className, ...p }, ref) => (
  <RxRadioGroup.Root ref={ref} className={cx('om-radio-group', className)} {...p} />
));
RadioGroup.displayName = 'RadioGroup';

export interface RadioItemProps extends Omit<
  ComponentPropsWithoutRef<typeof RxRadioGroup.Item>,
  'children'
> {
  label: ReactNode;
}
export const RadioItem = forwardRef<HTMLButtonElement, RadioItemProps>(
  ({ label, className, id, ...p }, ref) => {
    const uid = useId();
    const rid = id ?? uid;
    return (
      <span className="om-choice">
        <RxRadioGroup.Item ref={ref} id={rid} className={cx('om-radio', className)} {...p}>
          <RxRadioGroup.Indicator className="om-radio__dot" />
        </RxRadioGroup.Item>
        <label className="om-choice__label" htmlFor={rid}>
          {label}
        </label>
      </span>
    );
  },
);
RadioItem.displayName = 'RadioItem';

export interface SwitchProps extends ComponentPropsWithoutRef<typeof RxSwitch.Root> {
  label?: ReactNode;
}
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  ({ label, className, id, ...p }, ref) => {
    const uid = useId();
    const sid = id ?? uid;
    const sw = (
      <RxSwitch.Root ref={ref} id={sid} className={cx('om-switch', className)} {...p}>
        <RxSwitch.Thumb className="om-switch__thumb" />
      </RxSwitch.Root>
    );
    return label ? (
      <span className="om-choice">
        {sw}
        <label className="om-choice__label" htmlFor={sid}>
          {label}
        </label>
      </span>
    ) : (
      sw
    );
  },
);
Switch.displayName = 'Switch';
