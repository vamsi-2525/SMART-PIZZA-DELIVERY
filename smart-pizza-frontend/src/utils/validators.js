export const validators = {
  required: (val) => (!val || !String(val).trim()) ? 'This field is required' : '',
  email:    (val) => !/^\S+@\S+\.\S+$/.test(val) ? 'Enter a valid email address' : '',
  password: (val) => {
    if (!val || val.length < 8) return 'Minimum 8 characters required';
    if (!/[A-Z]/.test(val))     return 'Must contain at least one uppercase letter';
    if (!/\d/.test(val))        return 'Must contain at least one number';
    return '';
  },
  phone:    (val) => !/^[6-9]\d{9}$/.test(val) ? 'Enter a valid 10-digit Indian mobile number' : '',
  name:     (val) => (!val || val.trim().length < 2) ? 'Name must be at least 2 characters' : '',
  pincode:  (val) => !/^\d{6}$/.test(val) ? 'Enter a valid 6-digit pincode' : '',
  minLength:(min) => (val) => val?.length < min ? `Minimum ${min} characters` : '',
};

export const validate = (rules, values) => {
  const errors = {};
  Object.entries(rules).forEach(([field, ruleFns]) => {
    for (const fn of (Array.isArray(ruleFns) ? ruleFns : [ruleFns])) {
      const err = fn(values[field]);
      if (err) { errors[field] = err; break; }
    }
  });
  return errors;
};
