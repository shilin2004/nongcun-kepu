import { createApp } from "vue";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import App from "./App.vue";
import router from "./router";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import store from "./store";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate); // 给Pinia挂载持久化插件
const app = createApp(App);

// 注册所有图标（方便页面直接使用）
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 挂载路由、Vuex 和 Element Plus
app.use(pinia);
app.use(store).use(router).use(ElementPlus).mount("#app");
