import { useState } from 'react';
import { Button, Modal, ModalBody, ModalFooter, useToast } from '@aseguragonzalez/ui';

// Destructive confirmation. Needs a ToastProvider above it (useToast throws without one).
export function DeleteProjectButton({ projectName, onDelete }: { projectName: string; onDelete: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { show } = useToast();

  async function handleDelete() {
    setDeleting(true);
    try {
      await onDelete();
      setOpen(false);
      show({ message: `"${projectName}" deleted.`, variant: 'success' });
    } catch {
      show({ message: 'Could not delete the project.', variant: 'error' });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete project
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Delete project" size="sm">
        <ModalBody>
          <p>
            You are about to delete <strong>{projectName}</strong>. This cannot be undone.
          </p>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} isLoading={deleting} loadingText="Deleting…">
            Delete project
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
}

// Non-destructive confirmation.
export function PublishButton({ title, onPublish }: { title: string; onPublish: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const { show } = useToast();

  async function handlePublish() {
    await onPublish();
    setOpen(false);
    show({ message: 'Published.', variant: 'success' });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>Publish</Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Publish" size="sm">
        <ModalBody>
          <p>
            <strong>{title}</strong> becomes public as soon as you confirm.
          </p>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handlePublish}>Publish now</Button>
        </ModalFooter>
      </Modal>
    </>
  );
}
