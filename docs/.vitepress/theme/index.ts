import DefaultTheme from "vitepress/theme";
import ViewerPlayground from "./components/ViewerPlayground.vue";
import AutoImagePlayground from "./components/AutoImagePlayground.vue";
import "ew-viewer/style.css";
import "ew-auto-image/style.css";
import "./custom.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("ViewerPlayground", ViewerPlayground);
    app.component("AutoImagePlayground", AutoImagePlayground);
  },
};