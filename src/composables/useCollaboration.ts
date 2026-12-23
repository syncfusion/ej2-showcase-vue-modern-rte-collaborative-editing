import { ref, shallowRef, onUnmounted } from 'vue';
import type { Ref } from 'vue';
import type { WebsocketProvider } from 'y-websocket';
import {
    initializeCollaboration,
    cleanupCollaboration,
    getConnectionStatus,
} from '../services/collaborationService';
import type { CollaborationAdapter } from '../services/collaborationService';

/**
 * Composable for collaboration setup with Yjs
 */
export function useCollaboration(roomName: string) {
    const provider = shallowRef<WebsocketProvider | null>(null);
    // shallowRef keeps the raw Y.XmlFragment and Y.Doc objects untouched by Vue's proxies.
    const adapter = shallowRef<CollaborationAdapter | null>(null);
    const isConnected: Ref<boolean> = ref(false);
    const isSynced: Ref<boolean> = ref(false);

    let cleanup: (() => void) | null = null;

    initializeCollaboration(roomName).then(({ ydoc, provider: newProvider, adapter: newAdapter }) => {
        const handleStatus = (event: { status: string }): void => {
            isConnected.value = event.status === 'connected';
        };

        newProvider.on('status', handleStatus);

        provider.value = newProvider;
        adapter.value = newAdapter;
        isConnected.value = getConnectionStatus(newProvider);
        isSynced.value = true;

        cleanup = (): void => {
            newProvider.off('status', handleStatus);
            cleanupCollaboration(ydoc, newProvider);
        };
    });

    onUnmounted((): void => {
        cleanup?.();
    });

    return { provider, adapter, isConnected, isSynced };
}
