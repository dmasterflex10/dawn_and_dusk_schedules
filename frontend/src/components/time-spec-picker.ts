import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { SchedulesApi } from "../api";
import { sharedStyles } from "../styles/theme";
import type { SunEventKey, TimeSpec } from "../types";
import {
  type SunCategory,
  type TwilightKind,
  composeSunEvent,
  decomposeSunEvent,
  formatIsoClock,
  formatTimeSpecRule,
} from "../utils/time-format";
import { renderIcon } from "./ha-icon-bridge";

const PRIMARY_SUN_OPTIONS: { value: SunCategory; label: string }[] = [
  { value: "dawn", label: "Dawn" },
  { value: "sunrise", label: "Sunrise" },
  { value: "solar_noon", label: "Solar Noon" },
  { value: "sunset", label: "Sunset" },
  { value: "dusk", label: "Dusk" },
  { value: "solar_midnight", label: "Solar Midnight" },
];

const TWILIGHT_OPTIONS: { value: TwilightKind; label: string }[] = [
  { value: "civil", label: "Civil" },
  { value: "nautical", label: "Nautical" },
  { value: "astronomical", label: "Astronomical" },
];

const HOURS_LIST = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES_LIST = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const QUICK_MINUTES = ["00", "15", "30", "45"];

@customElement("cs-time-spec-picker")
export class TimeSpecPicker extends LitElement {
  @property({ type: Object }) value: TimeSpec = {
    kind: "fixed",
    time: "08:00",
    sun_event: null,
    offset_minutes: 0,
    clamp_min: null,
    clamp_max: null,
  };

  @property({ type: Array }) weekdays: number[] = [0, 1, 2, 3, 4, 5, 6];
  @property({ type: String }) label = "Time";
  @property({ attribute: false }) api?: SchedulesApi;
  @property({ type: Boolean }) disabled = false;

  @state() private previewNext: string | null = null;
  @state() private previewToday: string | null = null;
  @state() private showBounds = false;
  @state() private offsetDirection: "before" | "after" = "after";
  @state() private wheelOpen = false;

  // Retained memory when toggling Fixed Time <-> Sun Event
  private lastFixedTime = "08:00";
  private lastSunEvent: SunEventKey = "sunset";
  private lastOffsetMinutes = 0;
  private lastOffsetDirection: "before" | "after" = "after";

  static styles = [
    sharedStyles,
    css`
      :host {
        position: relative;
        display: block;
      }
      .box {
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px 12px;
      }
      .top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      .seg {
        display: inline-flex;
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        overflow: hidden;
      }
      .seg button {
        border: none;
        background: transparent;
        color: var(--cs-text-muted);
        padding: 5px 10px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        font-family: inherit;
        touch-action: manipulation;
      }
      .seg button.active {
        background: var(--cs-primary);
        color: #fff;
      }
      .sun-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        align-items: end;
      }
      .preview-line {
        margin-top: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 12px;
        color: var(--cs-text-muted);
      }
      .bounds-row {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px dashed var(--cs-divider);
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .link-btn {
        background: none;
        border: none;
        color: var(--cs-primary);
        cursor: pointer;
        font-size: 11px;
        padding: 0;
        font-family: inherit;
      }
      .wheel-wrap {
        position: relative;
      }
      .wheel-trigger {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        border-radius: 8px;
        border: 1px solid var(--cs-divider);
        background: var(--cs-card);
        color: var(--cs-text);
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
        touch-action: manipulation;
      }
      .wheel-trigger:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .wheel-popover {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        z-index: 45;
        width: min(260px, 100%);
        min-width: 220px;
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 12px;
        box-shadow: 0 12px 30px rgba(15, 23, 42, 0.24);
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .wheel-cols {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .wheel-col-title {
        text-align: center;
        font-size: 11px;
        font-weight: 600;
        color: var(--cs-text-muted);
        margin-bottom: 4px;
      }
      .wheel-drum {
        height: 176px;
        overflow-y: auto;
        scroll-snap-type: y mandatory;
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        background: var(--cs-bg);
        padding: 4px;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
      }
      .wheel-opt {
        width: 100%;
        border: none;
        background: transparent;
        color: var(--cs-text);
        padding: 6px 4px;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        text-align: center;
        cursor: pointer;
        scroll-snap-align: center;
        font-family: inherit;
        display: block;
      }
      .wheel-opt:hover {
        background: var(--cs-surface);
      }
      .wheel-opt.selected {
        background: var(--cs-primary);
        color: #fff;
        font-weight: 700;
      }
      .quick-mins {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }
      .native-time {
        min-height: 44px;
        font-size: 16px;
        font-weight: 600;
      }
      @media (max-width: 480px) {
        .sun-grid,
        .bounds-row {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];

  private _onDocPointerDown = (e: PointerEvent) => {
    if (!e.composedPath().includes(this)) {
      this.wheelOpen = false;
    }
  };

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("pointerdown", this._onDocPointerDown);
    if (this.value.clamp_min || this.value.clamp_max) {
      this.showBounds = true;
    }
    this._syncMemoryFromValue(this.value);
    this._refreshPreview();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("pointerdown", this._onDocPointerDown);
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has("value")) {
      this._syncMemoryFromValue(this.value);
    }
    if (changed.has("value") || changed.has("weekdays")) {
      this._refreshPreview();
    }
    if (changed.has("wheelOpen") && this.wheelOpen) {
      this._scrollWheelToSelection();
    }
  }

  private _syncMemoryFromValue(spec: TimeSpec): void {
    if (spec.kind === "fixed" && spec.time) {
      this.lastFixedTime = spec.time;
    } else if (spec.kind === "sun") {
      if (spec.sun_event) {
        this.lastSunEvent = spec.sun_event;
      }
      const offset = spec.offset_minutes ?? 0;
      this.lastOffsetMinutes = offset;
      if (offset < 0) {
        this.offsetDirection = "before";
        this.lastOffsetDirection = "before";
      } else if (offset > 0) {
        this.offsetDirection = "after";
        this.lastOffsetDirection = "after";
      }
    }
  }

  private _scrollWheelToSelection(): void {
    requestAnimationFrame(() => {
      const selected = this.shadowRoot?.querySelectorAll(".wheel-opt.selected");
      selected?.forEach((el) => {
        el.scrollIntoView({ block: "center" });
      });
    });
  }

  private async _refreshPreview(): Promise<void> {
    if (!this.api || this.value.kind !== "sun") {
      this.previewNext = null;
      this.previewToday = null;
      return;
    }
    try {
      const res = await this.api.previewSun(this.value, this.weekdays);
      this.previewNext = res.next;
      this.previewToday = res.today;
    } catch {
      this.previewNext = null;
    }
  }

  private _emit(next: TimeSpec): void {
    this.dispatchEvent(
      new CustomEvent("value-changed", {
        detail: next,
        bubbles: true,
        composed: true,
      })
    );
  }

  private _setKind(kind: "fixed" | "sun"): void {
    if (kind === this.value.kind) return;
    this.wheelOpen = false;
    if (kind === "fixed") {
      // Save current sun state before switching to fixed
      if (this.value.sun_event) this.lastSunEvent = this.value.sun_event;
      this.lastOffsetMinutes = this.value.offset_minutes ?? 0;
      this.lastOffsetDirection = this.offsetDirection;
      this._emit({
        kind: "fixed",
        time: this.lastFixedTime || "08:00",
        sun_event: null,
        offset_minutes: 0,
        clamp_min: this.value.clamp_min,
        clamp_max: this.value.clamp_max,
      });
    } else {
      // Save current fixed time before switching back to sun
      if (this.value.time) this.lastFixedTime = this.value.time;
      this.offsetDirection = this.lastOffsetDirection;
      this._emit({
        kind: "sun",
        time: null,
        sun_event: this.lastSunEvent || "sunset",
        offset_minutes: this.lastOffsetMinutes,
        clamp_min: this.value.clamp_min,
        clamp_max: this.value.clamp_max,
      });
    }
  }

  private _applyOffset(absMinutes: number, direction: "before" | "after"): void {
    const clampedAbs = Number.isNaN(absMinutes)
      ? 0
      : Math.max(0, Math.min(720, Math.round(absMinutes)));
    this.offsetDirection = direction;
    this.lastOffsetDirection = direction;
    const signed = clampedAbs === 0 ? 0 : direction === "before" ? -clampedAbs : clampedAbs;
    this.lastOffsetMinutes = signed;
    this._emit({ ...this.value, offset_minutes: signed });
  }

  private _isCoarsePointer(): boolean {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches
    );
  }

  private _setFixedParts(hour: string, minute: string): void {
    const nextTime = `${hour}:${minute}`;
    this.lastFixedTime = nextTime;
    this._emit({ ...this.value, kind: "fixed", time: nextTime });
  }

  private _renderFixedInput() {
    const current = this.value.time || "08:00";
    const [curHour = "08", curMin = "00"] = current.split(":");

    if (this._isCoarsePointer()) {
      return html`
        <input
          class="input native-time"
          type="time"
          .value=${current}
          ?disabled=${this.disabled}
          @click=${(e: Event) => {
            const el = e.currentTarget as HTMLInputElement & { showPicker?: () => void };
            el.showPicker?.();
          }}
          @change=${(e: Event) => {
            const val = (e.target as HTMLInputElement).value || "08:00";
            this.lastFixedTime = val;
            this._emit({ ...this.value, kind: "fixed", time: val });
          }}
        />
      `;
    }

    return html`
      <div class="wheel-wrap">
        <button
          type="button"
          class="wheel-trigger"
          ?disabled=${this.disabled}
          @click=${() => (this.wheelOpen = !this.wheelOpen)}
        >
          <span>${current}</span>
          ${renderIcon("mdi:clock-outline", 18)}
        </button>

        ${this.wheelOpen && !this.disabled
          ? html`
              <div class="wheel-popover">
                <div class="wheel-cols">
                  <div>
                    <div class="wheel-col-title">Hour</div>
                    <div class="wheel-drum">
                      ${HOURS_LIST.map(
                        (h) => html`
                          <button
                            type="button"
                            class="wheel-opt ${h === curHour ? "selected" : ""}"
                            @click=${() => this._setFixedParts(h, curMin)}
                          >
                            ${h}
                          </button>
                        `
                      )}
                    </div>
                  </div>
                  <div>
                    <div class="wheel-col-title">Minute</div>
                    <div class="wheel-drum">
                      ${MINUTES_LIST.map(
                        (m) => html`
                          <button
                            type="button"
                            class="wheel-opt ${m === curMin ? "selected" : ""}"
                            @click=${() => this._setFixedParts(curHour, m)}
                          >
                            ${m}
                          </button>
                        `
                      )}
                    </div>
                  </div>
                </div>

                <div class="quick-mins">
                  ${QUICK_MINUTES.map(
                    (qm) => html`
                      <button
                        type="button"
                        class="btn btn-sm ${qm === curMin ? "btn-primary" : ""}"
                        @click=${() => this._setFixedParts(curHour, qm)}
                      >
                        :${qm}
                      </button>
                    `
                  )}
                  <button
                    type="button"
                    class="btn btn-sm"
                    @click=${() => (this.wheelOpen = false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            `
          : ""}
      </div>
    `;
  }

  render() {
    const isSun = this.value.kind === "sun";
    const { category, twilight } = decomposeSunEvent(this.value.sun_event);
    const showTwilight = category === "dawn" || category === "dusk";
    const absOffset = Math.abs(this.value.offset_minutes ?? 0);
    const ruleText =
      absOffset === 0
        ? `At exact ${formatTimeSpecRule(this.value)}`
        : formatTimeSpecRule(this.value);

    return html`
      <div class="box">
        <div class="top-row">
          <span class="field-label" style="margin:0;">${this.label}</span>
          <div class="seg">
            <button
              type="button"
              class=${!isSun ? "active" : ""}
              ?disabled=${this.disabled}
              @click=${() => this._setKind("fixed")}
            >
              Fixed Time
            </button>
            <button
              type="button"
              class=${isSun ? "active" : ""}
              ?disabled=${this.disabled}
              @click=${() => this._setKind("sun")}
            >
              Sun Event
            </button>
          </div>
        </div>

        ${!isSun
          ? this._renderFixedInput()
          : html`
              <div class="sun-grid">
                <div style=${showTwilight ? "" : "grid-column: 1 / -1;"}>
                  <label class="field-label">Sun Event</label>
                  <select
                    class="select"
                    .value=${category}
                    ?disabled=${this.disabled}
                    @change=${(e: Event) => {
                      const nextCat = (e.target as HTMLSelectElement)
                        .value as SunCategory;
                      const nextEvent = composeSunEvent(nextCat, twilight);
                      this.lastSunEvent = nextEvent;
                      this._emit({
                        ...this.value,
                        kind: "sun",
                        sun_event: nextEvent,
                      });
                    }}
                  >
                    ${PRIMARY_SUN_OPTIONS.map(
                      (opt) =>
                        html`<option value=${opt.value} ?selected=${opt.value === category}>
                          ${opt.label}
                        </option>`
                    )}
                  </select>
                </div>

                ${showTwilight
                  ? html`
                      <div>
                        <label class="field-label">Twilight Type</label>
                        <select
                          class="select"
                          .value=${twilight}
                          ?disabled=${this.disabled}
                          @change=${(e: Event) => {
                            const nextTw = (e.target as HTMLSelectElement)
                              .value as TwilightKind;
                            const nextEvent = composeSunEvent(category, nextTw);
                            this.lastSunEvent = nextEvent;
                            this._emit({
                              ...this.value,
                              kind: "sun",
                              sun_event: nextEvent,
                            });
                          }}
                        >
                          ${TWILIGHT_OPTIONS.map(
                            (opt) =>
                              html`<option value=${opt.value} ?selected=${opt.value === twilight}>
                                ${opt.label}
                              </option>`
                          )}
                        </select>
                      </div>
                    `
                  : ""}

                <div>
                  <label class="field-label">Offset (minutes)</label>
                  <input
                    class="input"
                    type="number"
                    inputmode="numeric"
                    min="0"
                    max="720"
                    step="1"
                    .value=${String(absOffset)}
                    ?disabled=${this.disabled}
                    @change=${(e: Event) => {
                      const val = parseInt(
                        (e.target as HTMLInputElement).value || "0",
                        10
                      );
                      this._applyOffset(val, this.offsetDirection);
                    }}
                  />
                </div>

                <div>
                  <label class="field-label">Timing</label>
                  <select
                    class="select"
                    .value=${this.offsetDirection}
                    ?disabled=${this.disabled}
                    @change=${(e: Event) => {
                      const dir = (e.target as HTMLSelectElement).value as
                        | "before"
                        | "after";
                      this._applyOffset(absOffset, dir);
                    }}
                  >
                    <option value="before" ?selected=${this.offsetDirection === "before"}>
                      Before event
                    </option>
                    <option value="after" ?selected=${this.offsetDirection === "after"}>
                      After event
                    </option>
                  </select>
                </div>
              </div>

              <div class="preview-line">
                <span style="display:inline-flex; align-items:center; gap:5px; flex-wrap:wrap;">
                  ${renderIcon("mdi:weather-sunset", 14)}
                  <span>${ruleText}</span>
                  ${this.previewNext
                    ? html`<span>· Next: <strong>${formatIsoClock(this.previewNext)}</strong></span>
                        ${this.previewToday
                          ? html`<span>(Today ${formatIsoClock(this.previewToday)})</span>`
                          : ""}`
                    : ""}
                </span>
                <button
                  type="button"
                  class="link-btn"
                  @click=${() => (this.showBounds = !this.showBounds)}
                >
                  ${this.showBounds ? "Hide bounds" : "Min/max bounds"}
                </button>
              </div>

              ${this.showBounds
                ? html`
                    <div class="bounds-row">
                      <div>
                        <label class="field-label">Earliest (min)</label>
                        <input
                          class="input"
                          type="time"
                          .value=${this.value.clamp_min || ""}
                          ?disabled=${this.disabled}
                          @change=${(e: Event) =>
                            this._emit({
                              ...this.value,
                              clamp_min: (e.target as HTMLInputElement).value || null,
                            })}
                        />
                      </div>
                      <div>
                        <label class="field-label">Latest (max)</label>
                        <input
                          class="input"
                          type="time"
                          .value=${this.value.clamp_max || ""}
                          ?disabled=${this.disabled}
                          @change=${(e: Event) =>
                            this._emit({
                              ...this.value,
                              clamp_max: (e.target as HTMLInputElement).value || null,
                            })}
                        />
                      </div>
                    </div>
                  `
                : ""}
            `}
      </div>
    `;
  }
}
