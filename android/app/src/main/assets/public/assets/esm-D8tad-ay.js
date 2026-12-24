const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/web-cP6eAYCZ.js","assets/index-Cfvm4k6A.js","assets/index-CCdehA5Y.css"])))=>i.map(i=>d[i]);
import { g as registerPlugin, m as __vitePreload } from "./index-Cfvm4k6A.js";
// node_modules/@capacitor/haptics/dist/esm/definitions.js
var ImpactStyle;
(function(ImpactStyle) {
	/**
	* A collision between large, heavy user interface elements
	*
	* @since 1.0.0
	*/
	ImpactStyle["Heavy"] = "HEAVY";
	/**
	* A collision between moderately sized user interface elements
	*
	* @since 1.0.0
	*/
	ImpactStyle["Medium"] = "MEDIUM";
	/**
	* A collision between small, light user interface elements
	*
	* @since 1.0.0
	*/
	ImpactStyle["Light"] = "LIGHT";
})(ImpactStyle || (ImpactStyle = {}));
var NotificationType;
(function(NotificationType) {
	/**
	* A notification feedback type indicating that a task has completed successfully
	*
	* @since 1.0.0
	*/
	NotificationType["Success"] = "SUCCESS";
	/**
	* A notification feedback type indicating that a task has produced a warning
	*
	* @since 1.0.0
	*/
	NotificationType["Warning"] = "WARNING";
	/**
	* A notification feedback type indicating that a task has failed
	*
	* @since 1.0.0
	*/
	NotificationType["Error"] = "ERROR";
})(NotificationType || (NotificationType = {}));
// node_modules/@capacitor/haptics/dist/esm/index.js
var Haptics = registerPlugin("Haptics", { web: () => __vitePreload(() => import("./web-cP6eAYCZ.js").then((m) => new m.HapticsWeb()), __vite__mapDeps([0,1,2])) });
export { Haptics, ImpactStyle, NotificationType };
