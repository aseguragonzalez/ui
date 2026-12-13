import { useState } from 'react';
import {
  Button,
  CheckboxField,
  CheckboxGroup,
  EmailField,
  NumberField,
  PasswordField,
  RadioGroup,
  SelectField,
  TextAreaField,
  TextField,
  ToggleField,
} from '@aseguragonzalez/ui';

type FormErrors = Partial<Record<string, string>>;

const COUNTRY_OPTIONS = [
  { value: 'es', label: 'Spain' },
  { value: 'mx', label: 'Mexico' },
  { value: 'ar', label: 'Argentina' },
];

const PLAN_OPTIONS = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
  { value: 'enterprise', label: 'Enterprise' },
];

const INTEREST_OPTIONS = [
  { value: 'news', label: 'Product news' },
  { value: 'events', label: 'Events and webinars' },
  { value: 'offers', label: 'Offers' },
];

export function RegisterForm({ onRegister }: { onRegister: (data: FormData) => void }) {
  const [errors, setErrors] = useState<FormErrors>({});

  function validate(data: FormData): FormErrors {
    const errs: FormErrors = {};
    const email = data.get('email') as string;
    const password = data.get('password') as string;

    if (!email.includes('@')) errs.email = 'Enter a valid email address, such as name@example.com.';
    if (password.length < 8) errs.password = 'Use at least 8 characters.';
    if (!data.get('terms')) errs.terms = 'Accept the terms to continue.';
    return errs;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const errs = validate(data);
    setErrors(errs);
    if (Object.keys(errs).length === 0) onRegister(data);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 480 }}>
      <TextField name="fullName" label="Full name" autoComplete="name" required />

      <EmailField name="email" label="Email" autoComplete="email" error={errors.email} required />

      <PasswordField
        name="password"
        label="Password"
        autoComplete="new-password"
        hint="At least 8 characters."
        error={errors.password}
        required
      />

      <NumberField name="age" label="Age" min={18} max={120} hint="You must be 18 or older." />

      <SelectField
        name="country"
        label="Country"
        options={COUNTRY_OPTIONS}
        placeholder="Select your country"
        defaultValue=""
        required
      />

      <RadioGroup legend="Plan" name="plan" options={PLAN_OPTIONS} defaultValue="free" required />

      <TextAreaField name="bio" label="About you" hint="Optional. A sentence or two." rows={4} />

      <CheckboxGroup
        legend="Interests"
        name="interests"
        options={INTEREST_OPTIONS}
        defaultValue={['news']}
        hint="Pick the topics you want emails about."
      />

      <ToggleField name="notifications" label="Email notifications" defaultChecked />

      <CheckboxField
        name="terms"
        label={
          <>
            I accept the <a href="/terms">terms and conditions</a>
          </>
        }
        error={errors.terms}
        required
      />

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <Button type="submit">Create account</Button>
        <Button type="button" variant="ghost">
          Cancel
        </Button>
      </div>
    </form>
  );
}
