import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Example store interface
interface AppState {
    // Example state
    isOffline: boolean;
    setIsOffline: (offline: boolean) => void;

    // User preferences
    theme: 'light' | 'dark' | 'system';
    setTheme: (theme: 'light' | 'dark' | 'system') => void;

    // Add more state as needed
}

export const useAppStore = create<AppState>()(
    devtools(
        persist(
            (set) => ({
                // Initial state
                isOffline: false,
                theme: 'system',

                // Actions
                setIsOffline: (offline) => set({ isOffline: offline }),
                setTheme: (theme) => set({ theme }),
            }),
            {
                name: 'cpr-pwa-storage', // localStorage key
            }
        )
    )
);
