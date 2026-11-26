import { useId, useState } from 'react';
import Icon from './Icon';
import { passwordRules } from '../utils/validators';

/**
 * Labelled input / textarea / select with error + hint + optional counter.
 * Any extra props go straight to the underlying element.
 */
export function FormField({ label, error, hint, as = 'input', counter, children, ...props }) {
  const id = useId();
  const Element = as;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const length = typeof props.value === 'string' ? props.value.trim().length : 0;

  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <div className="field__top">
        <label htmlFor={id}>{label}</label>
        {counter && (
          <span className={`field__counter ${length > counter.max || (counter.min && length > 0 && length < counter.min) ? 'is-bad' : ''}`}>
            {length}
            {counter.min ? ` (min ${counter.min})` : ''} / {counter.max}
          </span>
        )}
      </div>
      <Element id={id} className="input" aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props}>
        {children}
      </Element>
      {error ? (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      ) : (
        hint && (
          <p className="field__hint" id={`${id}-hint`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** Password input with show/hide toggle and an optional live rules checklist. */
export function PasswordField({ label = 'Password', error, showRules = false, value = '', ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="input-group">
        <input
          id={id}
          className="input"
          type={visible ? 'text' : 'password'}
          value={value}
          aria-invalid={Boolean(error)}
          {...props}
        />
        <button
          type="button"
          className="input-group__btn"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} size={16} />
        </button>
      </div>
      {showRules && (
        <ul className="pw-rules">
          {passwordRules.map((rule) => {
            const ok = rule.test(value);
            return (
              <li key={rule.id} className={ok ? 'is-ok' : ''}>
                <Icon name={ok ? 'check' : 'x'} size={12} /> {rule.label}
              </li>
            );
          })}
        </ul>
      )}
      {error && <p className="field__error">{error}</p>}
    </div>
  );
}
