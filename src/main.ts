// Syncfusion styles
import '@syncfusion/ej2-tailwind3-theme/styles/sidebar/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/list-view/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/avatar/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/timeline/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/badge/index.css';
import '@syncfusion/ej2-tailwind3-theme/styles/richtexteditor-ui/index.css';

// App styles
import './styles/colors.css';
import './styles/typography.css';
import './styles/spacing.css';
import './styles/theme.css';
import './styles/globals.css';
import './styles/app.css';

import { createApp } from 'vue';
import { registerLicense } from '@syncfusion/ej2-base';
import App from './App.vue';

// Register Syncfusion license - the syncfusion-helper.js script loaded in index.html
// will set window.ej2LicenseKey if available; otherwise register with empty string
// to use the trial/community version.
const licenseKey = (window as any).ej2LicenseKey || '';
registerLicense(licenseKey);

createApp(App).mount('#app');
