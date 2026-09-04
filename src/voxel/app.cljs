;; Voxel Slice Editor — squint + raw canvas
;; Memory model: single flat Uint8Array, 16x16x4 = 1024 bytes.

(ns voxel.app)

;; --- Constants -----------------------------------------------------------
(def WIDTH  16)
(def HEIGHT 16)
(def DEPTH   4)
(def TILE    32)   ;; px per voxel   16 * 32 = 512
(def SIZE   512)   ;; canvas edge

(def BLOCKS {0 :air  1 :stone  2 :water})

(def COLORS {:stone "#4a4a4f"
             :water "#0b3d62"
             :air  nil})

;; --- World state --------------------------------------------------------
;; The Constraint: one flat Uint8Array, exactly 1024 bytes. No nested arrays.
(def world (js/Uint8Array. (* WIDTH HEIGHT DEPTH)))

;; Editor state lives in an atom so the render loop can react to it.
(def state (atom {:layer 0
                  :brush :stone
                  :hover-x -1
                  :hover-y -1}))

;; --- Coordinate mapping -------------------------------------------------
;; Pure function: (x, y, z) -> flat index. This is the heart of the memory model.
;; Layout is row-major within a layer, layers stacked Z-last.
;;   index = x + y * WIDTH + z * WIDTH * HEIGHT
(defn coord->index [x y z]
  (+ x (* y WIDTH) (* z WIDTH HEIGHT)))

(defn in-bounds? [x y z]
  (and (>= x 0) (< x WIDTH)
       (>= y 0) (< y HEIGHT)
       (>= z 0) (< z DEPTH)))

(defn get-block [x y z]
  (if (in-bounds? x y z)
    (BLOCKS (aget world (coord->index x y z)))
    :air))

(defn set-block! [x y z block-id]
  (when (in-bounds? x y z)
    (aset world (coord->index x y z) block-id)))

;; --- Editor mutations ----------------------------------------------------
(defn paint! [x y]
  (let [z   (:layer @state)
        key (:brush @state)
        id  ({:stone 1, :water 2} key)]
    (set-block! x y z id)))

(defn clamp [n lo hi] (max lo (min hi n)))

(defn change-layer! [delta]
  (swap! state update :layer #(clamp (+ % delta) 0 (dec DEPTH))))

(defn set-brush! [key]
  (swap! state assoc :brush key))

(defn update-hover [px py]
  (swap! state assoc
         :hover-x (js/Math.floor (/ px TILE))
         :hover-y (js/Math.floor (/ py TILE))))

;; --- Rendering ----------------------------------------------------------
(def canvas-el   (js/document.getElementById "viewport"))
(def ctx         (.getContext canvas-el "2d"))

(defn clear []
  (set! (.-fillStyle ctx) "#16161a")
  (.fillRect ctx 0 0 SIZE SIZE))

(defn draw-tile [x y color]
  (set! (.-fillStyle ctx) color)
  (.fillRect ctx (* x TILE) (* y TILE) TILE TILE))

(defn draw-grid []
  (set! (.-strokeStyle ctx) "rgba(255,255,255,0.05)")
  (set! (.-lineWidth ctx) 1)
  (doseq [i (range (inc WIDTH))]
    (let [p (* i TILE)]
      (.beginPath ctx)
      (.moveTo ctx p 0)
      (.lineTo ctx p SIZE)
      (.stroke ctx)
      (.beginPath ctx)
      (.moveTo ctx 0 p)
      (.lineTo ctx SIZE p)
      (.stroke ctx))))

(defn draw-hover []
  (let [x (:hover-x @state)
        y (:hover-y @state)]
    (when (and (>= x 0) (< x WIDTH) (>= y 0) (< y HEIGHT))
      (set! (.-strokeStyle ctx) "rgba(255,235,90,0.9)")
      (set! (.-lineWidth ctx) 2)
      (.strokeRect ctx (+ (* x TILE) 1) (+ (* y TILE) 1) (- TILE 2) (- TILE 2)))))

(defn draw-hud []
  (let [z     (:layer @state)
        brush (:brush @state)
        hx    (:hover-x @state)
        hy    (:hover-y @state)]
    ;; panel
    (set! (.-fillStyle ctx) "rgba(0,0,0,0.55)")
    (.fillRect ctx 6 6 196 74)
    (set! (.-fillStyle ctx) "#e8e8e8")
    (set! (.-font ctx) "12px ui-monospace, monospace")
    (set! (.-textBaseline ctx) "top")
    (.fillText ctx (str "Layer:  z = " z) 14 14)
    (.fillText ctx (str "Brush:  " (name brush)) 14 32)
    (.fillText ctx (str "Voxel:  x = " hx ", y = " hy) 14 50)))

(defn render []
  (let [z (:layer @state)]
    (clear)
    ;; Paint only the active layer's voxels.
    (doseq [y (range HEIGHT)
            x (range WIDTH)]
      (when-let [color (COLORS (get-block x y z))]
        (draw-tile x y color)))
    (draw-grid)
    (draw-hover)
    (draw-hud)))

;; --- Event wiring --------------------------------------------------------
(defn on-mousemove [e]
  (let [rect (.getBoundingClientRect canvas-el)
        px (- (.-clientX e) (.-left rect))
        py (- (.-clientY e) (.-top rect))]
    (update-hover px py)
    (render)))

(defn on-click [e]
  (let [rect (.getBoundingClientRect canvas-el)
        px (- (.-clientX e) (.-left rect))
        py (- (.-clientY e) (.-top rect))
        x  (js/Math.floor (/ px TILE))
        y  (js/Math.floor (/ py TILE))]
    (when (in-bounds? x y (:layer @state))
      (paint! x y)
      (render))))

(defn on-key [e]
  (case (.-key e)
    "w"         (do (change-layer!  1) (render))
    "s"         (do (change-layer! -1) (render))
    "1"         (do (set-brush! :stone) (render))
    "2"         (do (set-brush! :water) (render))
    ;; default: no-op, no re-render
    nil))

(defn init []
  (.addEventListener canvas-el "mousemove" on-mousemove)
  (.addEventListener canvas-el "click"      on-click)
  (.addEventListener js/window  "keydown"   on-key)
  (render))
