var WIDTH = 16;
var HEIGHT = 16;
var DEPTH = 4;
var TILE = 32;
var SIZE = 512;
var BLOCKS = (() => {
const G__1_1 = ({});
(G__1_1[0] = "air");
(G__1_1[1] = "stone");
(G__1_1[2] = "water");
return G__1_1;

})();
var COLORS = ({"stone": "#4a4a4f", "water": "#0b3d62", "air": null});
var world = (new Uint8Array((WIDTH * HEIGHT * DEPTH)));
var state = squint_core.atom(({"layer": 0, "brush": "stone", "hover-x": -1, "hover-y": -1}));
var coord__GT_index = function (x, y, z) {
return (x + (y * WIDTH) + (z * WIDTH * HEIGHT));

};
var in_bounds_QMARK_ = function (x, y, z) {
return ((x >= 0) && ((x < WIDTH) && ((y >= 0) && ((y < HEIGHT) && ((z >= 0) && (z < DEPTH))))));

};
var get_block = function (x, y, z) {
if (squint_core.truth_(in_bounds_QMARK_(x, y, z))) {
return squint_core.get(BLOCKS, world[coord__GT_index(x, y, z)])} else {
return "air"};

};
var set_block_BANG_ = function (x, y, z, block_id) {
if (squint_core.truth_(in_bounds_QMARK_(x, y, z))) {
return (world[coord__GT_index(x, y, z)] = block_id);
};

};
var paint_BANG_ = function (x, y) {
const z_1 = squint_core.get(squint_core.deref(state), "layer");
const key_2 = squint_core.get(squint_core.deref(state), "brush");
const id_3 = ({"stone": 1, "water": 2})[key_2];
return set_block_BANG_(x, y, z_1, id_3);

};
var clamp = function (n, lo, hi) {
return squint_core.max(lo, squint_core.min(hi, n));

};
var change_layer_BANG_ = function (delta) {
return squint_core.swap_BANG_(state, squint_core.update, "layer", (function (_PERCENT_1) {
return clamp((_PERCENT_1 + delta), 0, (DEPTH - 1));

}));

};
var set_brush_BANG_ = function (key) {
return squint_core.swap_BANG_(state, squint_core.assoc, "brush", key);

};
var update_hover = function (px, py) {
return squint_core.swap_BANG_(state, squint_core.assoc, "hover-x", Math.floor((px / TILE)), "hover-y", Math.floor((py / TILE)));

};
var canvas_el = document.getElementById("viewport");
var ctx = canvas_el.getContext("2d");
var clear = function () {
ctx.fillStyle = "#16161a";
return ctx.fillRect(0, 0, SIZE, SIZE);

};
var draw_tile = function (x, y, color) {
ctx.fillStyle = color;
return ctx.fillRect((x * TILE), (y * TILE), TILE, TILE);

};
var draw_grid = function () {
ctx.strokeStyle = "rgba(255,255,255,0.05)";
ctx.lineWidth = 1;
for (let G__1 of squint_core.iterable(squint_core.range((WIDTH + 1)))) {
const i_2 = G__1;
const p_3 = (i_2 * TILE);
ctx.beginPath();
ctx.moveTo(p_3, 0);
ctx.lineTo(p_3, SIZE);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(0, p_3);
ctx.lineTo(SIZE, p_3);
ctx.stroke()
}
return null;

};
var draw_hover = function () {
const x_1 = squint_core.get(squint_core.deref(state), "hover-x");
const y_2 = squint_core.get(squint_core.deref(state), "hover-y");
if (squint_core.truth_(((x_1 >= 0) && ((x_1 < WIDTH) && ((y_2 >= 0) && (y_2 < HEIGHT)))))) {
ctx.strokeStyle = "rgba(255,235,90,0.9)";
ctx.lineWidth = 2;
return ctx.strokeRect(((x_1 * TILE) + 1), ((y_2 * TILE) + 1), (TILE - 2), (TILE - 2));
};

};
var draw_hud = function () {
const z_1 = squint_core.get(squint_core.deref(state), "layer");
const brush_2 = squint_core.get(squint_core.deref(state), "brush");
const hx_3 = squint_core.get(squint_core.deref(state), "hover-x");
const hy_4 = squint_core.get(squint_core.deref(state), "hover-y");
ctx.fillStyle = "rgba(0,0,0,0.55)";
ctx.fillRect(6, 6, 196, 74);
ctx.fillStyle = "#e8e8e8";
ctx.font = "12px ui-monospace, monospace";
ctx.textBaseline = "top";
ctx.fillText(`${"Layer:  z = "}${z_1??''}`, 14, 14);
ctx.fillText(`${"Brush:  "}${squint_core.name(brush_2)}`, 14, 32);
return ctx.fillText(`${"Voxel:  x = "}${hx_3??''}${", y = "}${hy_4??''}`, 14, 50);

};
var render = function () {
const z_1 = squint_core.get(squint_core.deref(state), "layer");
clear();
for (let G__2 of squint_core.iterable(squint_core.range(HEIGHT))) {
const y_3 = G__2;
for (let G__4 of squint_core.iterable(squint_core.range(WIDTH))) {
const x_5 = G__4;
const temp__23298__auto___6 = squint_core.get(COLORS, get_block(x_5, y_3, z_1));
if (squint_core.truth_(temp__23298__auto___6)) {
const color_7 = temp__23298__auto___6;
draw_tile(x_5, y_3, color_7)}
}
};
draw_grid();
draw_hover();
return draw_hud();

};
var on_mousemove = function (e) {
const rect_1 = canvas_el.getBoundingClientRect();
const px_2 = (e.clientX - rect_1.left);
const py_3 = (e.clientY - rect_1.top);
update_hover(px_2, py_3);
return render();

};
var on_click = function (e) {
const rect_1 = canvas_el.getBoundingClientRect();
const px_2 = (e.clientX - rect_1.left);
const py_3 = (e.clientY - rect_1.top);
const x_4 = Math.floor((px_2 / TILE));
const y_5 = Math.floor((py_3 / TILE));
if (squint_core.truth_(in_bounds_QMARK_(x_4, y_5, squint_core.get(squint_core.deref(state), "layer")))) {
paint_BANG_(x_4, y_5);
return render();
};

};
var on_key = function (e) {
const G__2_1 = e.key;
switch (G__2_1) {case "w":
change_layer_BANG_(1);
return render();

break;
case "s":
change_layer_BANG_(-1);
return render();

break;
case "1":
set_brush_BANG_("stone");
return render();

break;
case "2":
set_brush_BANG_("water");
return render();

break;
};

};
var init = function () {
canvas_el.addEventListener("mousemove", on_mousemove);
canvas_el.addEventListener("click", on_click);
window.addEventListener("keydown", on_key);
return render();

};

export { on_key, change_layer_BANG_, SIZE, set_brush_BANG_, get_block, draw_hover, BLOCKS, coord__GT_index, HEIGHT, on_click, paint_BANG_, TILE, draw_grid, WIDTH, clamp, DEPTH, on_mousemove, render, state, init, canvas_el, draw_tile, set_block_BANG_, ctx, clear, COLORS, update_hover, draw_hud, in_bounds_QMARK_, world }
