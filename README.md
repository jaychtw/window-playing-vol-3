# Window Playing · Vol. III  /  櫥窗玩趣 第三輯

Five interactive plastic miniatures at a common 1:72 display scale. Open **Window-Playing-III.html** directly in a WebGL browser, or serve this folder as a static site. No network dependencies.

Drag to rotate. Shift-drag or right-drag to pan. Scroll to zoom at the pointer. On touchscreens, move two fingers together to pan or pinch to zoom. Pan switches single-finger dragging to panning. Center refits the current angle without changing the kit. Keyboard controls include arrows, Shift with arrows, +/− and Home.

Use the action buttons for continuous propeller motion, landing gear and opening the canopy or crew door. You can also flick a propeller or drag a canopy or door to leave it partly open. All displays the five models together. Reset restores the current selection. Gear and opening positions persist locally. Motors start off on reload.

單指拖曳旋轉，雙指平移或縮放。也可按「平移」切換為單指平移，或按住 Shift 拖曳。按「置中」可保留目前角度並重新取景。按鈕可控制螺旋槳、起落架和座艙罩或艙門。直接拖曳座艙罩或艙門可調整開度。選「全部」比較尺寸，點選模型即可單獨檢視。

## Model notes

Me 262 and Bf 109 have hinged hoods. P-51D and P-38 have sliding hoods. The B-17G has a movable crew door. The shapes, paint schemes, interiors and motions are artistic approximations for play. Armament details are static or omitted. The display scale is based on wingspans. Individual inspection automatically fits each kit to the viewport.

## Editing

- Open studio/Kits.blend for editable meshes. The browser adds the finishes, lights and moving groups.
- The canonical geometry source is studio/kits.py. Run `bash studio/build.sh` from this directory to regenerate the Blender file, kits.js and standalone HTML. Set BLENDER to the Blender executable outside macOS. Rebuilding replaces manual mesh edits.
- For UI-only edits run `python3 studio/pack.py`. Run `node studio/check.cjs` to verify mesh indices, spans, action groups and packaging.
- Three.js r128 is bundled under the MIT license in three.min.js.
