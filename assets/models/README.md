# 3D models

Put environment models here as `.glb` (binary glTF, textures embedded).

1. Export from Blender (File > Export > glTF 2.0, format "glTF Binary") or from Unreal/Unity with a glTF exporter.
2. Keep each file under ~15 MB so it loads fast. Decimate or bake textures to 2K if needed.
3. In the page, set the viewer's `data-src`, for example:
   `<div class="viewer" data-viewer data-src="assets/models/level-01.glb">` on the home page,
   or `data-src="../assets/models/level-01.glb"` on a page inside `work/`.

With `data-src` empty the viewer shows the sample blockout.
