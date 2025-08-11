import {
  CameraDirection,
  CameraResultType,
  CameraSource,
  registerPlugin
} from "./chunk-IHBGY7DS.js";
import "./chunk-QXFS4N4X.js";

// node_modules/@capacitor/camera/dist/esm/index.js
var Camera = registerPlugin("Camera", {
  web: () => import("./web-AT42IO2H.js").then((m) => new m.CameraWeb())
});
export {
  Camera,
  CameraDirection,
  CameraResultType,
  CameraSource
};
//# sourceMappingURL=@capacitor_camera.js.map
