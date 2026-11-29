import DefaultTheme from "vitepress/theme";
import ViewerPlayground from "./components/ViewerPlayground.vue";
import AutoImagePlayground from "./components/AutoImagePlayground.vue";
import "../../../packages/viewer/src/viewer.css";
import "../../../packages/auto-image/src/auto-image.css";
import "./custom.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("ViewerPlayground", ViewerPlayground);
    app.component("AutoImagePlayground", AutoImagePlayground);
  },
};
