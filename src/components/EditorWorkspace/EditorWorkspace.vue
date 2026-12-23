<script setup lang="ts">
import { ref } from 'vue';
import EditorContainer from './EditorContainer.vue';
import type { CollaborationAdapter } from '../../services/collaborationService';
import type { User } from '../../utils/mockData';
import { DEFAULT_EDITOR_HTML } from '../../utils/mockData';
import './EditorWorkspace.css';

const props = defineProps<{
    roomId: string;
    isConnected: boolean;
    currentUser: User;
    adapter: CollaborationAdapter;
}>();

// Seed only a brand-new empty room; existing rooms load from peers.
// Read once when the workspace is created, after the room has synced.
const seedHtml = ref<string | undefined>(
    props.adapter.yXmlFragment.length === 0 ? DEFAULT_EDITOR_HTML : undefined
);
</script>

<template>
    <section class="editor-workspace">
        <div id="editor-container-area">
            <EditorContainer
                :roomId="props.roomId"
                :isConnected="props.isConnected"
                :currentUser="props.currentUser"
                :adapter="props.adapter"
                :seedHtml="seedHtml"
            />
        </div>
    </section>
</template>
