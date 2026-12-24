const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/web-IBhWluNn.js","assets/index-Cfvm4k6A.js","assets/index-CCdehA5Y.css"])))=>i.map(i=>d[i]);
import { g as registerPlugin, m as __vitePreload } from "./index-Cfvm4k6A.js";
// node_modules/@capacitor/network/dist/esm/index.js
var Network = registerPlugin("Network", { web: () => __vitePreload(() => import("./web-IBhWluNn.js").then((m) => new m.NetworkWeb()), __vite__mapDeps([0,1,2])) });
export { Network };
