import Dialog from '~/components/Dialog';
import { useTranslator } from '~/components/TranslationProvider';
import type { MessageKey } from '~/lib/i18n/translator';
import type { WallType } from '~/lib/wall/types';
import WallForm from '~/components/GalleryWall/components/WallForm';

type WallSettingsDialogProps = {
  open: boolean;
  wall: WallType;
  onClose: () => void;
  onSubmit: (wall: WallType) => MessageKey | null;
};

export default function WallSettingsDialog({ open, wall, onClose, onSubmit }: WallSettingsDialogProps) {
  const t = useTranslator();

  return (
    <Dialog open={open} title={t('components.wallsettings.title')} onClose={onClose}>
      <WallForm
        initial={wall}
        submitLabel={t('components.wallsettings.submit')}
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
