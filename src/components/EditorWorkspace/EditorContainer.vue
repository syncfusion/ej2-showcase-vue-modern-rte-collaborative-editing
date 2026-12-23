<script setup lang="ts">
import { ref, computed, markRaw } from 'vue';
import {
    RichTextEditorUIComponent,
    trackChangesExtension,
    collaborationExtension,
    versionHistoryExtension,
    standardExtension,
    commentsExtension,
    RemoteVersionHistoryStorage,
    OfflineQueueVersionHistoryStorage,
} from '@syncfusion/ej2-vue-richtexteditor-ui';
import type { ToolbarItem } from '@syncfusion/ej2-vue-richtexteditor-ui';
import { ToolbarComponent, ItemsDirective, ItemDirective } from '@syncfusion/ej2-vue-navigations';
import { DropDownButtonComponent } from '@syncfusion/ej2-vue-splitbuttons';
import CollaborationOption from '../Toolbar/CollaborationOption.vue';
import ConnectionStatus from '../common/ConnectionStatus.vue';
import type { CollaborationAdapter } from '../../services/collaborationService';
import type { User } from '../../utils/mockData';
import './EditorContainer.css';

const props = defineProps<{
    roomId: string;
    isConnected: boolean;
    currentUser: User;
    adapter: CollaborationAdapter;
    /** Initial HTML for a brand-new empty room; omitted when peers already have content. */
    seedHtml?: string;
}>();

defineOptions({
    components: {
        'ejs-richtexteditor-ui': RichTextEditorUIComponent,
        'ejs-toolbar': ToolbarComponent,
        'e-items': ItemsDirective,
        'e-item': ItemDirective,
        'ejs-dropdownbutton': DropDownButtonComponent,
    }
});

const editorRef = ref<InstanceType<typeof RichTextEditorUIComponent> | null>(null);

const baseUrl: string = 'https://blazor.syncfusion.com/services/release';

const exportMenuItems = [
    { text: 'Export as JSON', id: 'export-json', iconCss: 'e-icons e-download' },
    { text: 'Export as HTML', id: 'export-html', iconCss: 'e-icons e-download' },
    { text: 'Export as Markdown', id: 'export-markdown', iconCss: 'e-icons e-download' },
];

function downloadFile(blob: Blob, filename: string): void {
    const url: string = URL.createObjectURL(blob);
    const link: HTMLAnchorElement = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function handleExport(args: { item: { text: string } }): void {
    const editor = editorRef.value?.ej2Instances;
    if (!editor) {
        return;
    }

    const selected: string = (args.item.text || '').toLowerCase();
    const format: string = selected.includes('json') ? 'json' : (selected.includes('markdown') ? 'markdown' : 'html');

    try {
        if (format === 'json') {
            const data: unknown = editor.getDocument();
            const blob: Blob = new Blob([JSON.stringify(data, null, 2)], {
                type: 'application/json',
            });
            downloadFile(blob, `editor-${Date.now()}.json`);
        } else if (format === 'html') {
            const htmlData: string = editor.getHtml();
            const blob: Blob = new Blob([htmlData], { type: 'text/html' });
            downloadFile(blob, `editor-${Date.now()}.html`);
        } else if (format === 'markdown') {
            // RichTextEditorUI serializes Markdown through `valueFormat` + `save()`
            // (the underlying Headless editor owns getMarkdown()).
            editor.valueFormat = 'markdown';
            editor.save();
            const markdownContent: string = String(editor.value ?? '');
            const blob: Blob = new Blob([markdownContent || ''], { type: 'text/markdown;charset=utf-8' });
            downloadFile(blob, `editor-${Date.now()}.md`);
        }
    } catch (error: unknown) {
        console.error('Export failed:', error);
    }
}

// The Rich Text Editor UI collaboration extension reads these settings and
// configures the underlying Headless Editor collaboration extension.
// markRaw keeps Vue from proxying the Yjs objects passed through the props.
const editorSettings = computed(() => ({
    extensions: [
        markRaw(standardExtension),
        markRaw(trackChangesExtension),
        markRaw(commentsExtension),
        markRaw(versionHistoryExtension),
        markRaw(collaborationExtension),
    ],
    collaborationSettings: {
        yjs: markRaw(props.adapter.yRuntime) as never,
        fragment: markRaw(props.adapter.yXmlFragment) as never,
        awareness: markRaw(props.adapter.awareness) as never,
        cursor: {
            user: {
                id: props.currentUser.id,
                user: props.currentUser.user,
                avatarBgColor: props.currentUser.avatarBgColor,
                name: props.currentUser.user,
                color: props.currentUser.avatarBgColor
            }
        },
        comments: true
    },
    commentSettings: {
        documentId: props.roomId,
        user: {
            id: props.currentUser.id,
            name: props.currentUser.user,
            color: props.currentUser.avatarBgColor
        }
    },
    trackChangesSettings: {
        user: {
            id: props.currentUser.id,
            name: props.currentUser.user,
            color: props.currentUser.avatarBgColor
        }
    },
    versionHistorySettings: {
        storage: markRaw(new OfflineQueueVersionHistoryStorage({
            remote: new RemoteVersionHistoryStorage({ baseUrl: baseUrl + '/api/RichTextEditor/VersionHistory' })
        })),
        documentId: props.roomId,
        user: {
            id: props.currentUser.id,
            name: props.currentUser.user
        },
        // In collaboration one elected client writes the automatic versions.
        autoSnapshot: { enable: true, debounceMs: 3000 },
        retention: { enable: true, maxCount: 50 },
        backupBeforeRestore: true
    },
    toolbarSettings: {
        items: ['Undo', 'Redo', '|', 'Bold', 'Italic', 'Underline', 'Strikethrough', 'InlineCode', '|',
            'Link', 'Image', 'Table', 'CodeBlock', 'HorizontalLine', 'Quote', '|', 'Formats', 'Alignment', 'Callout', '|',
            'BulletFormatList', 'NumberFormatList', 'Checklist', '|', 'Outdent', 'Indent', '|',
            'FontColor', 'BackgroundColor', 'FontName', 'FontSize', '|', 'LowerCase', 'UpperCase', '|',
            'Superscript', 'Subscript', '|', 'ClearFormat', '|', 'AddComment', 'ViewComments', 'TrackChanges', 'VersionHistory'] as ToolbarItem[]
    },
    quickToolbarSettings: {
        text: ['Bold', 'Italic', 'Underline', 'Strikethrough', 'BackgroundColor', 'FontColor', '|',
            'Formats', '|', 'Link', 'Table', 'Image', 'ClearFormat']
    },
    placeholder: 'Type something...',
    ...(props.seedHtml ? { value: props.seedHtml, valueFormat: 'html' as const } : {}),
}));
</script>

<template>
    <div class="editor-container">
        <div class="toolbar-area">
            <ejs-toolbar cssClass="editor-toolbar">
                <e-items>
                    <e-item type="Input" align="Left">
                        <template #template>
                            <div class="collaboration-toolbar-wrapper">
                                <div class="toolbar-section-left">
                                    <CollaborationOption :roomId="props.roomId" />
                                </div>
                                <div class="toolbar-section-right">
                                    <ConnectionStatus :isConnected="props.isConnected" />
                                </div>
                            </div>
                        </template>
                    </e-item>
                    <e-item type="Input" align="Right">
                        <template #template>
                            <div class="toolbar-right">
                                <ejs-dropdownbutton
                                    :items="exportMenuItems"
                                    :select="handleExport"
                                    cssClass="export-button e-small"
                                    iconCss="e-icons e-download"
                                >
                                    Export
                                </ejs-dropdownbutton>
                            </div>
                        </template>
                    </e-item>
                </e-items>
            </ejs-toolbar>
        </div>

        <div class="editor-area">
            <ejs-richtexteditor-ui
                ref="editorRef"
                id="modern-rte"
                height="500px"
                v-bind="editorSettings"
            />
        </div>
    </div>
</template>
