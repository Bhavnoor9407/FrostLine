// Score chart: plots both players' tile counts across the whole replay on a small canvas.
// Click anywhere along the plot to seek straight to that turn.

const COLORS = ["#c4832a", "#3f7f93"];
const INK = "#2b2421";
const INK_SOFT = "#5a524d";
const SNOW = "#edf2ef";
const GRID = "#d7e1de";

const PAD = { left: 36, right: 10, top: 10, bottom: 18 };
const CSS_HEIGHT = 112;

export class ScoreChart {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {(turn: number) => void} onSeek
   */
  constructor(canvas, onSeek) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onSeek = onSeek;
    this.replay = null;
    this.turn = 0;
    this.maxScore = 1;
    this.cssWidth = 0;

    this.#handleClick = (e) => {
      if (!this.replay || this.replay.lastFrame <= 0) return;
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      const plotW = rect.width - PAD.left - PAD.right;
      if (plotW <= 0) return;
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left - PAD.left) / plotW));
      const target = Math.round(ratio * this.replay.lastFrame);
      this.onSeek(target);
    };
    this.canvas.addEventListener("click", this.#handleClick);
  }

  #handleClick;

  setReplay(replay) {
    this.replay = replay;
    this.turn = 0;
    this.maxScore = 1;
    if (replay) {
      let max = 1;
      for (const frame of replay.frames) {
        if (frame.scores[0] > max) max = frame.scores[0];
        if (frame.scores[1] > max) max = frame.scores[1];
      }
      this.maxScore = max;
    }
    this.resize();
  }

  setTurn(index) {
    this.turn = index;
    this.draw();
  }

  resize() {
    const parent = this.canvas.parentElement;
    const width = Math.max(0, Math.floor(parent ? parent.clientWidth : this.canvas.clientWidth));
    if (width === 0) return;
    const ratio = window.devicePixelRatio || 1;
    this.cssWidth = width;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(CSS_HEIGHT * ratio);
    this.canvas.style.height = `${CSS_HEIGHT}px`;
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.draw();
  }

  draw() {
    const { ctx, replay, cssWidth } = this;
    if (cssWidth <= 0) return;

    ctx.fillStyle = SNOW;
    ctx.fillRect(0, 0, cssWidth, CSS_HEIGHT);
    if (!replay || replay.frames.length === 0) return;

    const plotW = Math.max(1, cssWidth - PAD.left - PAD.right);
    const plotH = Math.max(1, CSS_HEIGHT - PAD.top - PAD.bottom);
    const last = replay.lastFrame;
    const xAt = (i) => PAD.left + (last > 0 ? (i / last) * plotW : 0);
    const yAt = (score) => PAD.top + plotH - (score / this.maxScore) * plotH;

    // Subtle horizontal gridlines and axis labels.
    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    for (const frac of [0, 0.5, 1]) {
      const y = Math.round(PAD.top + plotH * (1 - frac)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(PAD.left, y);
      ctx.lineTo(PAD.left + plotW, y);
      ctx.stroke();
    }

    ctx.fillStyle = INK_SOFT;
    ctx.font = '11px "Atkinson Hyperlegible", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(String(this.maxScore), PAD.left - 6, PAD.top + 4);
    ctx.fillText("0", PAD.left - 6, PAD.top + plotH);

    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText("0", PAD.left, PAD.top + plotH + 4);
    ctx.textAlign = "right";
    ctx.fillText(String(last), PAD.left + plotW, PAD.top + plotH + 4);

    // One line per team.
    for (let p = 0; p < 2; p++) {
      ctx.strokeStyle = COLORS[p];
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i < replay.frames.length; i++) {
        const x = xAt(i);
        const y = yAt(replay.frames[i].scores[p]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Current-turn marker and team score dots.
    const clamped = Math.max(0, Math.min(last, this.turn));
    const mx = Math.round(xAt(clamped)) + 0.5;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx, PAD.top);
    ctx.lineTo(mx, PAD.top + plotH);
    ctx.stroke();

    const scores = replay.frames[clamped].scores;
    for (let p = 0; p < 2; p++) {
      ctx.fillStyle = COLORS[p];
      ctx.beginPath();
      ctx.arc(xAt(clamped), yAt(scores[p]), 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  destroy() {
    this.canvas.removeEventListener("click", this.#handleClick);
  }
}
