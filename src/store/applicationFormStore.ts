import { create } from 'zustand';
import type { Application, ApplicationStatus } from '@/types';

/** Global state for the single, reusable Add/Edit Application dialog. */
interface ApplicationFormState {
  open: boolean;
  editing: Application | null;
  defaultStatus: ApplicationStatus;
  openCreate: (status?: ApplicationStatus) => void;
  openEdit: (app: Application) => void;
  close: () => void;
}

export const useApplicationFormStore = create<ApplicationFormState>((set) => ({
  open: false,
  editing: null,
  defaultStatus: 'wishlist',
  openCreate: (status = 'wishlist') => set({ open: true, editing: null, defaultStatus: status }),
  openEdit: (app) => set({ open: true, editing: app }),
  close: () => set({ open: false }),
}));
