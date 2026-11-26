import { useCallback, useState } from 'react';

/**
 * Tiny form helper.
 * @param initialValues  { field: '' }
 * @param rules          { field: (value, allValues) => errorString | null }
 */
export function useForm(initialValues, rules = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = useCallback(
    (name, nextValues) => (rules[name] ? rules[name](nextValues[name], nextValues) : null),
    [rules],
  );

  const handleChange = useCallback(
    (event) => {
      const { name, value } = event.target;
      const next = { ...values, [name]: value };
      setValues(next);
      // Re-validate live once a field has been touched.
      if (touched[name]) setErrors((e) => ({ ...e, [name]: validateField(name, next) }));
    },
    [values, touched, validateField],
  );

  const handleBlur = useCallback(
    (event) => {
      const { name } = event.target;
      setTouched((t) => ({ ...t, [name]: true }));
      setErrors((e) => ({ ...e, [name]: validateField(name, values) }));
    },
    [values, validateField],
  );

  /** Validate everything; returns true when the form is valid. */
  const validateAll = useCallback(() => {
    const nextErrors = {};
    for (const name of Object.keys(rules)) {
      const message = validateField(name, values);
      if (message) nextErrors[name] = message;
    }
    setErrors(nextErrors);
    setTouched(Object.fromEntries(Object.keys(rules).map((k) => [k, true])));
    return Object.keys(nextErrors).length === 0;
  }, [rules, values, validateField]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { values, setValues, errors, setErrors, handleChange, handleBlur, validateAll, reset };
}
