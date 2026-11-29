import Dialog from '~/components/Dialog';
import type { WallType } from '~/lib/wall/types';
import WallForm from '~/components/GalleryWall/components/WallForm';

type WallSettingsDialogProps = {
  open: boolean;
  wall: WallType;
  onClose: () => void;
  onSubmit: (wall: WallType) => string | null;
};

export default function WallSettingsDialog({ open, wall, onClose, onSubmit }: WallSettingsDialogProps) {
  return (
    <Dialog open={open} title="Parede" onClose={onClose}>
      <WallForm
        initial={wall}
        submitLabel="Salvar"
        onCancel={onClose}
        onSubmit={(next) => {
          const error = onSubmit(next);
          if (!error) onClose();
          return error;
        }}
      />
    </Dialog>
  );
}
