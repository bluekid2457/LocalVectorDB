import { create } from 'zustand';
import { checkLocalAssetsExist, syncCoreAssets } from '../services/syncService';
import { LOCAL_PATHS } from '../config/paths';

export const useAppStore = create((set) => ({
  isReady: false,
  isSyncing: false,
  syncStatus: 'Waiting to sync',
  syncProgress: 0,
  error: null,
  assetPaths: {
    database: LOCAL_PATHS.databaseFileUri,
    model: LOCAL_PATHS.modelFileUri,
  },
  results: [],

  setResults: (results) => set({ results }),

  hydrateFromDisk: async () => {
    const exists = await checkLocalAssetsExist();

    set({
      isReady: exists.isReady,
      syncStatus: exists.isReady ? 'Offline assets found on device' : 'Assets missing, sync required',
    });
  },

  runInitialSync: async () => {
    set({
      isSyncing: true,
      error: null,
      syncProgress: 0,
      syncStatus: 'Starting sync...',
    });

    try {
      const payload = await syncCoreAssets(({ status, progress }) => {
        set({
          syncStatus: status,
          syncProgress: progress,
        });
      });

      set({
        isReady: true,
        isSyncing: false,
        syncStatus: 'Ready for Offline Mode',
        syncProgress: 1,
        assetPaths: payload.paths,
      });
    } catch (error) {
      set({
        isSyncing: false,
        error: error?.message || 'Sync failed',
        syncStatus: 'Sync failed',
      });
    }
  },
}));
