import { Button, EmailField, SelectField } from '@aseguragonzalez/ui';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Administrator' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

export function InviteUserForm({ onInvite }: { onInvite: (invite: { email: string; role: string }) => void }) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    onInvite({ email: data.get('email') as string, role: data.get('role') as string });
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 400 }}>
      <EmailField
        name="email"
        label="Email"
        hint="The user receives an invitation at this address."
        required
      />

      {/* defaultValue="" keeps the placeholder selected; without it the browser selects the first option. */}
      <SelectField
        name="role"
        label="Role"
        options={ROLE_OPTIONS}
        placeholder="Select a role"
        defaultValue=""
        required
      />

      <Button type="submit">Send invitation</Button>
    </form>
  );
}
