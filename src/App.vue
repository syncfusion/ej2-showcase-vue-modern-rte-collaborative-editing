<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { getOrCreateRoomId } from './utils/roomIdGenerator';
import { getCurrentUser } from './services/userService';
import { useCollaboration } from './composables/useCollaboration';
import Header from './components/Header/Header.vue';
import Hero from './components/Hero/Hero.vue';
import EditorWorkspace from './components/EditorWorkspace/EditorWorkspace.vue';
import LoadingSpinner from './components/common/LoadingSpinner.vue';

// Room & current user
const roomId = ref<string>(getOrCreateRoomId());
const { adapter, isConnected, isSynced } = useCollaboration(roomId.value);
const currentUser = getCurrentUser();

const isReady = computed((): boolean => !!adapter.value && isSynced.value);

// Reload when the room changes via the URL hash
const handleHashChange = (): void => {
    const newRoomId: string = getOrCreateRoomId();
    if (newRoomId && newRoomId !== roomId.value) {
        window.location.reload();
    }
};

onMounted((): void => {
    window.addEventListener('hashchange', handleHashChange);
});

onUnmounted((): void => {
    window.removeEventListener('hashchange', handleHashChange);
});
</script>

<template>
    <div class="app">
        <Header />
        <Hero />
        <EditorWorkspace
            v-if="isReady && adapter"
            :roomId="roomId"
            :isConnected="isConnected"
            :currentUser="currentUser"
            :adapter="adapter"
        />
        <div v-else class="loading-container">
            <LoadingSpinner text="Initializing collaboration..." />
        </div>
    </div>
</template>
