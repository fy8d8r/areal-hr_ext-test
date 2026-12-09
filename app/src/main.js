import { createApp } from 'vue';
import { Dialog, Notify, Quasar } from 'quasar';
import quasarLang from 'quasar/lang/ru';
import '@quasar/extras/material-icons/material-icons.css';
import 'quasar/dist/quasar.css';
import App from './App.vue';
import router from './router';

createApp(App)
  .use(Quasar, { plugins: { Dialog, Notify }, lang: quasarLang })
  .use(router)
  .mount('#app');
