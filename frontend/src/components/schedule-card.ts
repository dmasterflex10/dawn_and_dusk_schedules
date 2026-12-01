import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { sharedStyles } from "../styles/theme";
import type { ActionSpec, HomeAssistant, Schedule, UserPermissions } from "../types";
import { summarizeAction } from "../utils/action-helpers";
import { copyToClipboard } from "../utils/clipboard";
import {
  formatNextTriggerHuman,
  formatTimeSpecWithResolved,
  formatWeekdaysSummary,
} from "../utils/time-format";
import { renderIcon } from "./ha-icon-bridge";

@customElement("cs-schedule-card")
export class ScheduleCard extends LitElement {
  @property({ attribute: false }) schedule!: Schedule;
  @property({ attribute: false }) permissions!: UserPermissions;
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ type: String }) nowIso = "";

  @state() private copiedEntity = false;

  static styles = [
    sharedStyles,
    css`
      .card {
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: var(--cs-radius);
        box-shadow: var(--cs-shadow);
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        transition: border-color 0.15s ease, opacity 0.15s ease;
      }
      .card.active {
        border-color: var(--cs-success);
      }
      .card.has-issue {
        border-color: var(--cs-error);
        box-shadow:
          0 0 0 1px color-mix(in srgb, var(--cs-error) 35%, transparent),
          var(--cs-shadow);
      }
      .card.disabled {
        opacity: 0.65;
      }
      .issue-banner {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid color-mix(in srgb, var(--cs-error) 45%, transparent);
        background: color-mix(in srgb, var(--cs-error) 11%, transparent);
        color: var(--cs-error);
        font-size: 12px;
        line-height: 1.35;
      }
      .issue-item {
        display: flex;
        align-items: flex-start;
        gap: 6px;
      }
      .issue-item ha-icon,
      .issue-item svg {
        flex-shrink: 0;
        margin-top: 1px;
      }
      .head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }
      .title-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .icon-badge {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--cs-primary) 13%, transparent);
        color: var(--cs-primary);
        flex-shrink: 0;
      }
      .card.active .icon-badge {
        background: color-mix(in srgb, var(--cs-success) 16%, transparent);
        color: var(--cs-success);
      }
      .name {
        font-size: 15px;
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .sub {
        font-size: 12px;
        color: var(--cs-text-muted);
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .entries {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .entry-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        background: var(--cs-bg);
        border-radius: 8px;
        padding: 6px 10px;
        font-size: 12px;
      }
      .action-groups {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 8px 10px;
        border-radius: 8px;
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
      }
      .action-group {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .action-group + .action-group {
        padding-top: 6px;
        border-top: 1px dashed var(--cs-divider);
      }
      .phase-tag {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 3px 7px;
        border-radius: 6px;
        flex-shrink: 0;
        margin-top: 2px;
      }
      .phase-start {
        background: color-mix(in srgb, var(--cs-primary) 14%, transparent);
        color: var(--cs-primary);
      }
      .phase-end {
        background: color-mix(in srgb, var(--cs-accent) 16%, transparent);
        color: color-mix(in srgb, var(--cs-accent) 85%, var(--cs-text));
      }
      .pill-cond {
        background: color-mix(in srgb, var(--cs-primary) 8%, var(--cs-surface));
      }
      .chips {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 6px;
        border-top: 1px solid var(--cs-divider);
      }
      .entity-copy-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        min-width: 0;
        max-width: 100%;
        padding: 3px 7px;
        margin-left: -7px;
        border: 1px solid transparent;
        border-radius: 6px;
        background: transparent;
        color: var(--cs-text-muted);
        font-size: 11px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        cursor: pointer;
        text-align: left;
        touch-action: manipulation;
      }
      .entity-copy-btn:hover {
        background: var(--cs-surface);
        border-color: var(--cs-divider);
        color: var(--cs-text);
      }
      .entity-copy-btn.copied {
        color: var(--cs-success);
        font-weight: 600;
      }
      .entity-copy-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .actions-bar {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
    `,
  ];

  private _dispatch(name: string, detail?: unknown): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true })
    );
  }

  private async _copyEntityId(entityId: string): Promise<void> {
    if (!entityId) return;
    const ok = await copyToClipboard(entityId);
    if (ok) {
      this.copiedEntity = true;
      setTimeout(() => {
        this.copiedEntity = false;
      }, 1500);
    }
  }

  private _collectIssues(sched: Schedule): string[] {
    const issues: string[] = [...(sched.runtime?.issues || [])];
    const hasStates =
      Boolean(this.hass?.states) && Object.keys(this.hass!.states).length > 0;
    const states = this.hass?.states || {};
    const seenMissing = new Set<string>();

    const addMissingEntity = (eid: string | null | undefined, kind: string) => {
      if (!hasStates || !eid || states[eid] || seenMissing.has(eid)) return;
      seenMissing.add(eid);
      if (issues.some((msg) => msg.includes(`'${eid}'`))) return;
      issues.push(
        `${kind} '${eid}' was renamed or removed — this schedule needs to be modified.`
      );
    };

    const collectActionEntities = (actions: ActionSpec[] | undefined) => {
      for (const action of actions || []) {
        for (const raw of [action.target?.entity_id, action.data?.entity_id]) {
          if (typeof raw === "string") {
            addMissingEntity(raw, "Entity");
          } else if (Array.isArray(raw)) {
            for (const item of raw) {
              if (typeof item === "string") addMissingEntity(item, "Entity");
            }
          }
        }
      }
    };

    const collectCondEntities = (conds: Schedule["conditions"] | undefined) => {
      for (const cond of conds || []) {
        if (
          (cond.type === "state" ||
            cond.type === "numeric_state" ||
            cond.type === "zone") &&
          cond.entity_id
        ) {
          addMissingEntity(cond.entity_id, "Condition entity");
        }
        if (cond.type === "zone" && cond.zone && cond.zone.startsWith("zone.")) {
          addMissingEntity(cond.zone, "Zone");
        }
      }
    };

    if (
      sched.area_id &&
      this.hass?.areas &&
      Object.keys(this.hass.areas).length > 0 &&
      !this.hass.areas[sched.area_id] &&
      !issues.some((msg) => msg.includes(`'${sched.area_id}'`))
    ) {
      issues.push(
        `Area '${sched.area_id}' no longer exists — this schedule needs to be modified.`
      );
    }

    collectCondEntities(sched.conditions);
    for (const entry of sched.entries || []) {
      collectActionEntities(entry.start_actions);
      collectActionEntities(entry.end_actions);
      collectActionEntities(entry.actions);
      collectCondEntities(entry.start_conditions);
      collectCondEntities(entry.end_conditions);
    }

    return issues;
  }

  private _extractSharedActions(sched: Schedule): {
    startActions: ActionSpec[];
    endActions: ActionSpec[];
    hasWindows: boolean;
    startConditionsCount: number;
    endConditionsCount: number;
    legacyGlobalConditionsCount: number;
  } {
    const entries = sched.entries || [];
    const hasWindows = entries.some((e) => e.entry_type === "window");
    const startSource = entries.find(
      (e) =>
        (e.start_actions && e.start_actions.length > 0) ||
        (e.actions && e.actions.length > 0)
    );
    const endSource = entries.find(
      (e) => e.entry_type === "window" && e.end_actions && e.end_actions.length > 0
    );

    const startActions = startSource
      ? startSource.entry_type === "window"
        ? startSource.start_actions
        : startSource.actions
      : [];
    const endActions = endSource ? endSource.end_actions : [];

    const startCondSource = entries.find(
      (e) => e.start_conditions && e.start_conditions.length > 0
    );
    const endCondSource = entries.find(
      (e) => e.entry_type === "window" && e.end_conditions && e.end_conditions.length > 0
    );

    return {
      startActions,
      endActions,
      hasWindows,
      startConditionsCount: startCondSource?.start_conditions?.length || 0,
      endConditionsCount: endCondSource?.end_conditions?.length || 0,
      legacyGlobalConditionsCount: sched.conditions?.length || 0,
    };
  }

  private _renderActionChips(
    actions: ActionSpec[],
    conditionCount: number,
    warnCondition = false
  ) {
    return html`
      <div class="chips">
        ${actions.slice(0, 3).map(
          (a) => html`<span class="pill">${summarizeAction(a, this.hass)}</span>`
        )}
        ${actions.length > 3
          ? html`<span class="pill">+${actions.length - 3} more</span>`
          : ""}
        ${conditionCount > 0
          ? html`<span class="pill pill-cond ${warnCondition ? "pill-warn" : ""}">
              ${conditionCount} condition${conditionCount > 1 ? "s" : ""}
            </span>`
          : ""}
      </div>
    `;
  }

  render() {
    const sched = this.schedule;
    const rt = sched.runtime;
    const isActive = Boolean(rt?.is_active);
    const resolvedMap = new Map(
      (rt?.resolved_entries || []).map((r) => [r.entry_id, r])
    );

    const {
      startActions,
      endActions,
      hasWindows,
      startConditionsCount,
      endConditionsCount,
      legacyGlobalConditionsCount,
    } = this._extractSharedActions(sched);

    const showStartRow = startActions.length > 0 || startConditionsCount > 0;
    const showEndRow = endActions.length > 0 || endConditionsCount > 0;
    const entityId = sched.binary_sensor_entity_id || "";
    const issues = this._collectIssues(sched);
    const lastRunFailed = rt?.last_run_status === "failed";
    const lastRunError = rt?.last_run_error || "One or more actions failed to run.";
    const hasIssue = issues.length > 0 || lastRunFailed;

    return html`
      <article
        class="card ${isActive ? "active" : ""} ${hasIssue ? "has-issue" : ""} ${!sched.enabled ? "disabled" : ""}"
      >
        <div class="head">
          <div class="title-wrap">
            <div class="icon-badge">${renderIcon(sched.icon || "mdi:calendar-clock", 20)}</div>
            <div style="min-width:0;">
              <div class="name">${sched.name}</div>
              <div class="sub">
                ${isActive
                  ? html`<span class="pill pill-active">Active Now</span>`
                  : html`<span>${formatNextTriggerHuman(rt?.next_trigger, this.nowIso)}</span>`}
                ${sched.group ? html`<span>· ${sched.group}</span>` : ""}
              </div>
            </div>
          </div>

          <label class="toggle-switch" title="Enable / Disable schedule">
            <input
              type="checkbox"
              .checked=${sched.enabled}
              ?disabled=${!this.permissions?.can_toggle}
              @change=${(e: Event) =>
                this._dispatch("toggle-schedule", {
                  scheduleId: sched.id,
                  enabled: (e.target as HTMLInputElement).checked,
                })}
            />
            <span class="toggle-slider"></span>
          </label>
        </div>

        ${hasIssue
          ? html`
              <div class="issue-banner" role="alert">
                ${lastRunFailed
                  ? html`
                      <div class="issue-item">
                        ${renderIcon("mdi:alert-circle-outline", 15)}
                        <span><strong>Last run failed:</strong> ${lastRunError}</span>
                      </div>
                    `
                  : ""}
                ${issues.map(
                  (msg) => html`
                    <div class="issue-item">
                      ${renderIcon("mdi:alert-circle-outline", 15)}
                      <span>${msg}</span>
                    </div>
                  `
                )}
              </div>
            `
          : ""}

        <div class="entries">
          ${sched.entries.map((entry) => {
            const res = resolvedMap.get(entry.id);
            const hasSun =
              entry.start?.kind === "sun" ||
              entry.end?.kind === "sun" ||
              entry.at?.kind === "sun";
            const timeLabel =
              entry.entry_type === "window"
                ? `${formatTimeSpecWithResolved(entry.start, res?.next_start ?? res?.today_start)} → ${formatTimeSpecWithResolved(entry.end, res?.next_end ?? res?.today_end)}`
                : `At ${formatTimeSpecWithResolved(entry.at, res?.next_at ?? res?.today_at)}`;

            return html`
              <div class="entry-row">
                <span class="pill ${hasSun ? "pill-sun" : ""}">
                  ${hasSun
                    ? renderIcon("mdi:weather-sunset", 13)
                    : renderIcon("mdi:clock-outline", 13)}
                  ${timeLabel}
                </span>
                <span style="color:var(--cs-text-muted);">
                  ${formatWeekdaysSummary(entry.weekdays)}
                  ${res?.skipped_today ? " · Skipped today (inverted)" : ""}
                </span>
              </div>
            `;
          })}
        </div>

        ${showStartRow || showEndRow
          ? html`
              <div class="action-groups">
                ${showStartRow
                  ? html`
                      <div class="action-group">
                        <span class="phase-tag phase-start">
                          ${hasWindows ? "Start" : "Action"}
                        </span>
                        ${this._renderActionChips(
                          startActions,
                          startConditionsCount,
                          Boolean(rt && !rt.conditions_met)
                        )}
                      </div>
                    `
                  : ""}
                ${showEndRow
                  ? html`
                      <div class="action-group">
                        <span class="phase-tag phase-end">End</span>
                        ${this._renderActionChips(endActions, endConditionsCount)}
                      </div>
                    `
                  : ""}
              </div>
            `
          : ""}

        ${legacyGlobalConditionsCount > 0 || sched.tags.length > 0
          ? html`
              <div class="chips">
                ${legacyGlobalConditionsCount > 0
                  ? html`<span class="pill ${rt && !rt.conditions_met ? "pill-warn" : ""}">
                      ${legacyGlobalConditionsCount} condition${legacyGlobalConditionsCount > 1 ? "s" : ""}
                    </span>`
                  : ""}
                ${sched.tags.map((t) => html`<span class="pill">#${t}</span>`)}
              </div>
            `
          : ""}

        <div class="footer">
          ${entityId
            ? html`
                <button
                  type="button"
                  class="entity-copy-btn ${this.copiedEntity ? "copied" : ""}"
                  title="Click to copy binary_sensor entity ID"
                  @click=${() => this._copyEntityId(entityId)}
                >
                  <span class="entity-copy-text">
                    ${this.copiedEntity ? "Copied!" : entityId}
                  </span>
                </button>
              `
            : html`<span style="font-size:11px; color:var(--cs-text-muted);">binary_sensor</span>`}

          <div class="actions-bar">
            <button
              type="button"
              class="btn btn-sm"
              @click=${() => this._dispatch("edit-schedule", sched)}
            >
              ${this.permissions?.can_edit ? "Edit" : "View"}
            </button>
            ${Boolean(this.permissions?.can_run ?? this.permissions?.can_toggle)
              ? (() => {
                  const hasRunnableActions =
                    startActions.length > 0 || endActions.length > 0;
                  return html`
                    <button
                      type="button"
                      class="btn btn-icon btn-sm"
                      ?disabled=${!hasRunnableActions}
                      title=${hasRunnableActions
                        ? "Run actions now"
                        : "No actions configured"}
                      @click=${() =>
                        this._dispatch("run-schedule-now", {
                          schedule: sched,
                          startActions,
                          endActions,
                          hasWindows,
                        })}
                    >
                      ${renderIcon("mdi:play", 14)}
                    </button>
                  `;
                })()
              : ""}
            ${this.permissions?.can_edit
              ? html`
                  <button
                    type="button"
                    class="btn btn-icon btn-sm btn-danger"
                    title="Delete"
                    @click=${() => this._dispatch("delete-schedule", sched)}
                  >
                    ${renderIcon("mdi:delete", 14)}
                  </button>
                `
              : ""}
          </div>
        </div>
      </article>
    `;
  }
}
