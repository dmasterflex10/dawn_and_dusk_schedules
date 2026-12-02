import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { sharedStyles } from "../styles/theme";
import type { ResolvedEntryInfo, Schedule, SolarProfile } from "../types";
import {
  WEEKDAY_SHORT,
  buildTimelineSegmentsForDay,
  formatIsoClock,
  isoToMinutesOfDay,
} from "../utils/time-format";
import { renderIcon } from "./ha-icon-bridge";

const HOURS = [0, 3, 6, 9, 12, 15, 18, 21, 24];

@customElement("cs-timeline-view")
export class TimelineView extends LitElement {
  @property({ type: Array }) schedules: Schedule[] = [];
  @property({ attribute: false }) solarToday?: SolarProfile;
  @property({ type: Array }) solarWeek: SolarProfile[] = [];
  @property({ type: String }) nowIso = "";

  @state() private mode: "daily" | "weekly" = "daily";
  @state() private selectedWeekday = 0;

  static styles = [
    sharedStyles,
    css`
      .wrap {
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: var(--cs-radius);
        box-shadow: var(--cs-shadow);
        padding: 14px 16px;
      }
      .toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 14px;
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
        padding: 6px 12px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        font-family: inherit;
      }
      .seg button.active {
        background: var(--cs-primary);
        color: #fff;
      }
      .solar-legend {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        font-size: 12px;
        color: var(--cs-text-muted);
      }
      .axis-row {
        position: relative;
        height: 24px;
        margin-left: 165px;
        border-bottom: 1px solid var(--cs-divider);
      }
      .axis-tick {
        position: absolute;
        transform: translateX(-50%);
        font-size: 11px;
        color: var(--cs-text-muted);
      }
      .track-row {
        display: flex;
        align-items: center;
        min-height: 44px;
        border-bottom: 1px solid var(--cs-divider);
      }
      .row-label {
        width: 165px;
        flex-shrink: 0;
        padding-right: 10px;
        font-size: 13px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 6px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .track {
        position: relative;
        flex: 1;
        height: 34px;
        border-radius: 8px;
        overflow: hidden;
      }
      .now-line {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        background: var(--cs-error);
        z-index: 4;
        pointer-events: none;
      }
      .bar {
        position: absolute;
        top: 5px;
        height: 24px;
        border-radius: 6px;
        background: color-mix(in srgb, var(--cs-primary) 82%, transparent);
        color: #fff;
        font-size: 11px;
        font-weight: 500;
        padding: 0 7px;
        display: flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        overflow: hidden;
        white-space: nowrap;
        z-index: 2;
        border: 1px solid color-mix(in srgb, var(--cs-primary) 95%, #000);
      }
      .bar.sun-anchored {
        background: linear-gradient(
          90deg,
          color-mix(in srgb, var(--cs-accent) 90%, #e65100),
          var(--cs-primary)
        );
      }
      .bar.disabled {
        opacity: 0.4;
      }
      .point-pin {
        position: absolute;
        top: 5px;
        transform: translateX(-50%);
        height: 24px;
        padding: 0 7px;
        border-radius: 999px;
        background: var(--cs-accent);
        color: #fff;
        font-size: 11px;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        z-index: 3;
        white-space: nowrap;
      }
      .point-pin::before {
        content: "";
        position: absolute;
        left: 50%;
        top: -5px;
        bottom: -5px;
        width: 2px;
        transform: translateX(-50%);
        background: var(--cs-accent);
        border-radius: 2px;
        pointer-events: none;
        z-index: 0;
      }
      .point-pin::after {
        content: "";
        position: absolute;
        left: 50%;
        top: 1px;
        bottom: 1px;
        width: 2px;
        transform: translateX(-50%);
        background: rgba(255, 255, 255, 0.35);
        pointer-events: none;
        z-index: 1;
      }
      .point-pin > * {
        position: relative;
        z-index: 2;
      }
      .point-pin.disabled {
        opacity: 0.4;
      }
      .weekly-grid {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .timeline-scroll {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
      }
      .timeline-inner {
        min-width: 620px;
      }
      @media (max-width: 720px), (pointer: coarse) {
        .wrap {
          padding: 12px;
        }
        .axis-row {
          margin-left: 110px;
        }
        .row-label {
          width: 110px;
          font-size: 12px;
        }
        .track {
          height: 38px;
        }
        .bar,
        .point-pin {
          height: 28px;
          touch-action: manipulation;
        }
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    const today = this.nowIso ? new Date(this.nowIso) : new Date();
    const jsDay = today.getDay(); // 0=Sun..6=Sat
    this.selectedWeekday = (jsDay + 6) % 7;
  }

  private _buildSolarGradient(profile?: SolarProfile): string {
    if (!profile) {
      return "linear-gradient(90deg, rgba(15,23,42,0.12), rgba(56,189,248,0.08) 50%, rgba(15,23,42,0.12))";
    }
    const pct = (key: keyof SolarProfile["events"], fallback: number) => {
      const m = isoToMinutesOfDay(profile.events[key]);
      return m === null ? fallback : Math.round((m / 1440) * 1000) / 10;
    };
    const dawn = pct("dawn", 25);
    const sunrise = pct("sunrise", 28);
    const sunset = pct("sunset", 74);
    const dusk = pct("dusk", 77);
    return `linear-gradient(90deg,
      rgba(15, 23, 42, 0.16) 0%,
      rgba(15, 23, 42, 0.16) ${dawn}%,
      rgba(251, 146, 60, 0.16) ${sunrise}%,
      rgba(56, 189, 248, 0.08) ${Math.min(50, (sunrise + sunset) / 2)}%,
      rgba(251, 146, 60, 0.16) ${sunset}%,
      rgba(15, 23, 42, 0.16) ${dusk}%,
      rgba(15, 23, 42, 0.16) 100%)`;
  }

  private _buildResolvedMap(): Map<string, ResolvedEntryInfo> {
    const map = new Map<string, ResolvedEntryInfo>();
    for (const s of this.schedules) {
      for (const r of s.runtime?.resolved_entries || []) {
        map.set(`${s.id}:${r.entry_id}`, r);
      }
    }
    return map;
  }

  private _edit(sched: Schedule): void {
    this.dispatchEvent(
      new CustomEvent("edit-schedule", { detail: sched, bubbles: true, composed: true })
    );
  }

  render() {
    const resolvedMap = this._buildResolvedMap();
    const nowMin = isoToMinutesOfDay(this.nowIso);
    const activeSolar =
      this.mode === "daily"
        ? this.solarWeek[this.selectedWeekday] || this.solarToday
        : this.solarToday;
    const solarBg = this._buildSolarGradient(activeSolar);

    return html`
      <div class="wrap">
        <div class="toolbar">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <div class="seg">
              <button
                type="button"
                class=${this.mode === "daily" ? "active" : ""}
                @click=${() => (this.mode = "daily")}
              >
                Daily
              </button>
              <button
                type="button"
                class=${this.mode === "weekly" ? "active" : ""}
                @click=${() => (this.mode = "weekly")}
              >
                Weekly
              </button>
            </div>

            ${this.mode === "daily"
              ? html`
                  <div class="seg">
                    ${WEEKDAY_SHORT.map(
                      (day, idx) => html`
                        <button
                          type="button"
                          class=${this.selectedWeekday === idx ? "active" : ""}
                          @click=${() => (this.selectedWeekday = idx)}
                        >
                          ${day}
                        </button>
                      `
                    )}
                  </div>
                `
              : ""}
          </div>

          ${activeSolar
            ? html`
                <div class="solar-legend">
                  <span>🌅 Sunrise ${formatIsoClock(activeSolar.events.sunrise)}</span>
                  <span>🌇 Sunset ${formatIsoClock(activeSolar.events.sunset)}</span>
                  <span>🌆 Dusk ${formatIsoClock(activeSolar.events.dusk)}</span>
                </div>
              `
            : ""}
        </div>

        <div class="timeline-scroll">
          <div class="timeline-inner">
            <div class="axis-row">
              ${HOURS.map(
                (h) => html`
                  <span class="axis-tick" style="left:${(h / 24) * 100}%">
                    ${String(h).padStart(2, "0")}:00
                  </span>
                `
              )}
            </div>

            ${this.mode === "daily"
              ? this._renderDaily(resolvedMap, solarBg, nowMin)
              : this._renderWeekly(resolvedMap, nowMin)}
          </div>
        </div>
      </div>
    `;
  }

  private _renderDaily(
    resolvedMap: Map<string, ResolvedEntryInfo>,
    solarBg: string,
    nowMin: number | null
  ) {
    const segments = buildTimelineSegmentsForDay(
      this.schedules,
      this.selectedWeekday,
      resolvedMap
    );

    if (this.schedules.length === 0) {
      return html`<p style="color:var(--cs-text-muted); font-size:13px; padding:16px 0;">
        No schedules yet. Create one to see it plotted on the timeline.
      </p>`;
    }

    return html`
      <div>
        ${this.schedules.map((sched) => {
          const schedSegs = segments.filter((seg) => seg.schedule.id === sched.id);
          return html`
            <div class="track-row">
              <div class="row-label" title=${sched.name}>
                ${renderIcon(sched.icon || "mdi:calendar-clock", 16)}
                <span>${sched.name}</span>
              </div>
              <div class="track" style="background:${solarBg}">
                ${nowMin !== null
                  ? html`<div class="now-line" style="left:${(nowMin / 1440) * 100}%"></div>`
                  : ""}
                ${schedSegs.map((seg) =>
                  seg.isPoint
                    ? html`
                        <div
                          class="point-pin ${!sched.enabled ? "disabled" : ""}"
                          style="left:${(seg.startMin / 1440) * 100}%"
                          title="${sched.name}: ${seg.startLabel}"
                          @click=${() => this._edit(sched)}
                        >
                          ${seg.hasSunStart ? renderIcon("mdi:weather-sunset", 12) : ""}
                          <span>${seg.startLabel}</span>
                        </div>
                      `
                    : html`
                        <div
                          class="bar ${seg.hasSunStart || seg.hasSunEnd ? "sun-anchored" : ""} ${!sched.enabled ? "disabled" : ""}"
                          style="left:${(seg.startMin / 1440) * 100}%; width:${Math.max(2, ((seg.endMin - seg.startMin) / 1440) * 100)}%"
                          title="${sched.name}: ${seg.startLabel} → ${seg.endLabel}"
                          @click=${() => this._edit(sched)}
                        >
                          ${seg.hasSunStart || seg.hasSunEnd
                            ? renderIcon("mdi:weather-sunset", 12)
                            : ""}
                          <span>${seg.startLabel} → ${seg.endLabel}</span>
                        </div>
                      `
                )}
              </div>
            </div>
          `;
        })}
      </div>
    `;
  }

  private _renderWeekly(
    resolvedMap: Map<string, ResolvedEntryInfo>,
    nowMin: number | null
  ) {
    return html`
      <div class="weekly-grid">
        ${WEEKDAY_SHORT.map((dayName, wd) => {
          const daySegments = buildTimelineSegmentsForDay(
            this.schedules,
            wd,
            resolvedMap
          );
          const daySolar = this.solarWeek[wd] || this.solarToday;
          return html`
            <div class="track-row">
              <div class="row-label">
                <strong>${dayName}</strong>
                <span style="font-size:11px; color:var(--cs-text-muted);">
                  (${daySegments.length})
                </span>
              </div>
              <div class="track" style="background:${this._buildSolarGradient(daySolar)}">
                ${nowMin !== null && wd === this.selectedWeekday
                  ? html`<div class="now-line" style="left:${(nowMin / 1440) * 100}%"></div>`
                  : ""}
                ${daySegments.map((seg) =>
                  seg.isPoint
                    ? html`
                        <div
                          class="point-pin ${!seg.schedule.enabled ? "disabled" : ""}"
                          style="left:${(seg.startMin / 1440) * 100}%"
                          title="${seg.schedule.name}: ${seg.startLabel}"
                          @click=${() => this._edit(seg.schedule)}
                        >
                          <span>${seg.schedule.name} (${seg.startLabel})</span>
                        </div>
                      `
                    : html`
                        <div
                          class="bar ${seg.hasSunStart || seg.hasSunEnd ? "sun-anchored" : ""} ${!seg.schedule.enabled ? "disabled" : ""}"
                          style="left:${(seg.startMin / 1440) * 100}%; width:${Math.max(2, ((seg.endMin - seg.startMin) / 1440) * 100)}%"
                          title="${seg.schedule.name}: ${seg.startLabel} → ${seg.endLabel}"
                          @click=${() => this._edit(seg.schedule)}
                        >
                          ${seg.schedule.name} · ${seg.startLabel}
                        </div>
                      `
                )}
              </div>
            </div>
          `;
        })}
      </div>
    `;
  }
}
