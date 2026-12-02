import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { SchedulesApi } from "../api";
import { sharedStyles } from "../styles/theme";
import type {
  ActionSpec,
  ConditionSpec,
  HassArea,
  HomeAssistant,
  Schedule,
  ScheduleEntry,
  TimeSpec,
} from "../types";
import {
  copyToClipboard,
  doesEntityMatchScheduleName,
  slugifyEntityName,
} from "../utils/clipboard";
import { formatError } from "../utils/error";
import { WEEKDAY_LETTER } from "../utils/time-format";
import "./action-builder";
import "./area-picker";
import "./condition-builder";
import { renderIcon } from "./ha-icon-bridge";
import "./icon-picker";
import "./time-spec-picker";

function createEmptyEntry(entryType: "window" | "point" = "window"): ScheduleEntry {
  const id = Math.random().toString(36).slice(2, 10);
  if (entryType === "point") {
    return {
      id,
      entry_type: "point",
      label: "",
      weekdays: [0, 1, 2, 3, 4, 5, 6],
      start: null,
      end: null,
      at: {
        kind: "fixed",
        time: "08:00",
        sun_event: null,
        offset_minutes: 0,
        clamp_min: null,
        clamp_max: null,
      },
      crosses_midnight: false,
      pulse_seconds: 2,
      start_actions: [],
      end_actions: [],
      actions: [],
      start_conditions: [],
      start_condition_mode: "all",
      end_conditions: [],
      end_condition_mode: "all",
    };
  }
  return {
    id,
    entry_type: "window",
    label: "",
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    start: {
      kind: "fixed",
      time: "18:00",
      sun_event: null,
      offset_minutes: 0,
      clamp_min: null,
      clamp_max: null,
    },
    end: {
      kind: "fixed",
      time: "22:00",
      sun_event: null,
      offset_minutes: 0,
      clamp_min: null,
      clamp_max: null,
    },
    at: null,
    crosses_midnight: false,
    pulse_seconds: 2,
    start_actions: [],
    end_actions: [],
    actions: [],
    start_conditions: [],
    start_condition_mode: "all",
    end_conditions: [],
    end_condition_mode: "all",
  };
}

function cloneJson<T>(val: T): T {
  return JSON.parse(JSON.stringify(val));
}

function isFixedWindowInverted(entry: ScheduleEntry): boolean {
  if (entry.entry_type !== "window" || entry.crosses_midnight) return false;
  if (entry.start?.kind !== "fixed" || entry.end?.kind !== "fixed") return false;
  if (!entry.start.time || !entry.end.time) return false;
  return entry.start.time >= entry.end.time;
}

@customElement("cs-schedule-editor")
export class ScheduleEditor extends LitElement {
  @property({ attribute: false }) schedule: Schedule | null = null;
  @property({ type: Array }) existingGroups: string[] = [];
  @property({ type: Array }) availableAreas: HassArea[] = [];
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) api?: SchedulesApi;
  @property({ type: Boolean }) readOnly = false;

  @state() private draft: Partial<Schedule> = {};
  @state() private sharedStartActions: ActionSpec[] = [];
  @state() private sharedEndActions: ActionSpec[] = [];
  @state() private sharedStartConditions: ConditionSpec[] = [];
  @state() private sharedStartConditionMode: "all" | "any" = "all";
  @state() private sharedEndConditions: ConditionSpec[] = [];
  @state() private sharedEndConditionMode: "all" | "any" = "all";

  @state() private tagsText = "";
  @state() private saving = false;
  @state() private errorMsg = "";
  @state() private copiedId = "";
  @state() private customGroups: string[] = [];
  @state() private creatingGroup = false;
  @state() private newGroupName = "";
  @state() private currentBinarySensorId = "";
  @state() private currentSwitchId = "";
  @state() private renameModalOpen = false;
  @state() private discardModalOpen = false;
  @state() private pendingEntityRename = false;
  @state() private duplicating = false;
  @state() private infoMsg = "";

  private initialFingerprint = "";

  static styles = [
    sharedStyles,
    css`
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.52);
        z-index: 90;
        display: flex;
        justify-content: flex-end;
      }
      .drawer {
        width: min(700px, 100vw);
        height: 100dvh;
        max-height: 100%;
        background: var(--cs-card);
        color: var(--cs-text);
        display: flex;
        flex-direction: column;
        box-shadow: -6px 0 30px rgba(0, 0, 0, 0.25);
      }
      .drawer-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px;
        border-bottom: 1px solid var(--cs-divider);
      }
      .drawer-body {
        flex: 1;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        padding: 16px 18px 120px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .drawer-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 18px calc(12px + env(safe-area-inset-bottom, 0px));
        border-top: 1px solid var(--cs-divider);
        background: var(--cs-card);
      }
      .row-2 {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 10px;
      }
      .inline-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .entry-box {
        border: 1px solid var(--cs-divider);
        border-radius: 12px;
        padding: 12px;
        background: color-mix(in srgb, var(--cs-surface) 45%, var(--cs-card));
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .entry-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .entry-head-fields {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        flex: 1;
        min-width: 0;
      }
      .day-pills {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .day-btn {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid var(--cs-divider);
        background: var(--cs-card);
        color: var(--cs-text-muted);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        font-family: inherit;
      }
      .day-btn.active {
        background: var(--cs-primary);
        border-color: var(--cs-primary);
        color: #fff;
      }
      .shared-section {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-top: 4px;
      }
      .section-heading {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .section-subtitle {
        font-size: 12px;
        color: var(--cs-text-muted);
      }
      .warn-note {
        padding: 7px 10px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--cs-warning) 14%, transparent);
        color: var(--cs-warning);
        font-size: 12px;
      }
      .entity-strip {
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px 12px;
        font-size: 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .entity-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .error-banner {
        padding: 8px 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--cs-error) 14%, transparent);
        color: var(--cs-error);
        font-size: 13px;
      }
      .info-banner {
        padding: 8px 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--cs-success) 14%, transparent);
        color: var(--cs-success);
        font-size: 13px;
      }
      .footer-right {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
      }
      .pill-pending {
        display: inline-flex;
        align-items: center;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        background: color-mix(in srgb, var(--cs-warning) 18%, transparent);
        color: var(--cs-warning);
      }
      .entity-rename-target {
        font-size: 11px;
        color: var(--cs-warning);
      }
      .rename-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.58);
        z-index: 110;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .rename-modal {
        width: min(470px, 100%);
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 14px;
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.32);
      }
      .rename-preview {
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        padding: 10px 12px;
        font-size: 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        word-break: break-all;
      }
      .btn-warn-solid {
        background: var(--cs-warning);
        color: #111827;
        border-color: var(--cs-warning);
        font-weight: 600;
      }
      .btn-warn-solid:hover:not(:disabled) {
        background: var(--cs-warning);
        filter: brightness(1.06);
      }
      .btn-danger-solid {
        background: var(--cs-error);
        color: #ffffff;
        border-color: var(--cs-error);
        font-weight: 600;
      }
      .btn-danger-solid:hover:not(:disabled) {
        background: var(--cs-error);
        filter: brightness(1.08);
      }
      @media (max-width: 640px), (pointer: coarse) {
        .day-btn {
          width: 38px;
          height: 38px;
          touch-action: manipulation;
        }
      }
      @media (max-width: 640px) {
        .drawer {
          width: 100vw;
        }
        .drawer-body {
          padding: 12px 12px 120px;
        }
        .row-2 {
          grid-template-columns: 1fr;
        }
        .entry-head-fields > * {
          flex: 1 1 100%;
        }
      }
    `,
  ];

  willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("schedule")) {
      if (this.schedule) {
        const cloned = cloneJson(this.schedule);
        this.draft = cloned;
        this.tagsText = (cloned.tags || []).join(", ");
        this.currentBinarySensorId = cloned.binary_sensor_entity_id || "";
        this.currentSwitchId = cloned.switch_entity_id || "";

        const entries = cloned.entries || [];
        const startSource = entries.find(
          (e) =>
            (e.start_actions && e.start_actions.length > 0) ||
            (e.actions && e.actions.length > 0)
        );
        const endSource = entries.find(
          (e) => e.entry_type === "window" && e.end_actions && e.end_actions.length > 0
        );
        const startCondSource = entries.find(
          (e) => e.start_conditions && e.start_conditions.length > 0
        );
        const endCondSource = entries.find(
          (e) =>
            e.entry_type === "window" &&
            e.end_conditions &&
            e.end_conditions.length > 0
        );

        this.sharedStartActions = startSource
          ? cloneJson(
              startSource.entry_type === "window"
                ? startSource.start_actions
                : startSource.actions
            )
          : [];
        this.sharedEndActions = endSource ? cloneJson(endSource.end_actions) : [];
        this.sharedStartConditions = startCondSource
          ? cloneJson(startCondSource.start_conditions || [])
          : [];
        this.sharedStartConditionMode =
          startCondSource?.start_condition_mode || "all";
        this.sharedEndConditions = endCondSource
          ? cloneJson(endCondSource.end_conditions || [])
          : [];
        this.sharedEndConditionMode = endCondSource?.end_condition_mode || "all";
      } else {
        this.draft = {
          name: "",
          icon: "mdi:calendar-clock",
          enabled: true,
          group: "",
          tags: [],
          area_id: null,
          entries: [createEmptyEntry("window")],
          conditions: [],
          condition_mode: "all",
          condition_affects_binary_sensor: false,
        };
        this.sharedStartActions = [];
        this.sharedEndActions = [];
        this.sharedStartConditions = [];
        this.sharedStartConditionMode = "all";
        this.sharedEndConditions = [];
        this.sharedEndConditionMode = "all";
        this.tagsText = "";
        this.currentBinarySensorId = "";
        this.currentSwitchId = "";
      }
      this.customGroups = [];
      this.creatingGroup = false;
      this.newGroupName = "";
      this.renameModalOpen = false;
      this.discardModalOpen = false;
      this.pendingEntityRename = false;
      this.duplicating = false;
      this.errorMsg = "";
      this.infoMsg = "";
      this.initialFingerprint = this._computeDraftFingerprint();
    }
  }

  private _computeDraftFingerprint(): string {
    const entries = (this.draft.entries || []).map((e) => ({
      id: e.id,
      entry_type: e.entry_type,
      label: e.label || "",
      weekdays: [...(e.weekdays || [])],
      start: e.start || null,
      end: e.end || null,
      at: e.at || null,
      crosses_midnight: Boolean(e.crosses_midnight),
      pulse_seconds: e.pulse_seconds ?? 2,
    }));
    return JSON.stringify({
      name: this.draft.name || "",
      icon: this.draft.icon || "mdi:calendar-clock",
      enabled: this.draft.enabled ?? true,
      group: this.draft.group || "",
      tagsText: this.tagsText || "",
      area_id: this.draft.area_id || null,
      entries,
      sharedStartActions: this.sharedStartActions,
      sharedEndActions: this.sharedEndActions,
      sharedStartConditions: this.sharedStartConditions,
      sharedStartConditionMode: this.sharedStartConditionMode,
      sharedEndConditions: this.sharedEndConditions,
      sharedEndConditionMode: this.sharedEndConditionMode,
    });
  }

  private _hasNameEntityMismatch(): boolean {
    const cleanName = (this.draft.name || "").trim();
    const slug = slugifyEntityName(cleanName);
    if (!slug) return false;
    const savedSlug = slugifyEntityName((this.schedule?.name || "").trim());
    if (this.schedule?.entities_match_name === true && slug === savedSlug) {
      return false;
    }
    return !(
      doesEntityMatchScheduleName(
        this.currentBinarySensorId,
        "binary_sensor",
        "active",
        cleanName
      ) &&
      doesEntityMatchScheduleName(
        this.currentSwitchId,
        "switch",
        "enabled",
        cleanName
      )
    );
  }

  private _hasUnsavedChanges(): boolean {
    if (this.pendingEntityRename && this._hasNameEntityMismatch()) {
      return true;
    }
    return this._computeDraftFingerprint() !== this.initialFingerprint;
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent("close", { bubbles: true, composed: true }));
  }

  private _requestClose(): void {
    if (!this.readOnly && this._hasUnsavedChanges()) {
      this.discardModalOpen = true;
      return;
    }
    this._close();
  }

  private _updateEntry(index: number, patch: Partial<ScheduleEntry>): void {
    const entries = [...(this.draft.entries || [])];
    entries[index] = { ...entries[index], ...patch };
    this.draft = { ...this.draft, entries };
  }

  private _toggleWeekday(entryIdx: number, day: number): void {
    const entry = (this.draft.entries || [])[entryIdx];
    const current = new Set(entry.weekdays);
    if (current.has(day)) {
      if (current.size === 1) return;
      current.delete(day);
    } else {
      current.add(day);
    }
    this._updateEntry(entryIdx, { weekdays: [...current].sort((a, b) => a - b) });
  }

  private _setEntryType(entryIdx: number, type: "window" | "point"): void {
    const current = (this.draft.entries || [])[entryIdx];
    if (current.entry_type === type) return;
    const base = createEmptyEntry(type);
    this._updateEntry(entryIdx, {
      ...base,
      id: current.id,
      label: current.label,
      weekdays: current.weekdays,
    });
  }

  private _confirmNewGroup(): void {
    const clean = this.newGroupName.trim();
    if (!clean) return;
    if (!this.customGroups.includes(clean)) {
      this.customGroups = [...this.customGroups, clean];
    }
    this.draft = { ...this.draft, group: clean };
    this.newGroupName = "";
    this.creatingGroup = false;
  }

  private async _save(): Promise<void> {
    if (this.readOnly || !this.api) return;
    const name = (this.draft.name || "").trim();
    if (!name) {
      this.errorMsg = "Please enter a schedule name.";
      return;
    }
    const rawEntries = this.draft.entries || [];
    if (rawEntries.length === 0) {
      this.errorMsg = "Add at least one time window or event.";
      return;
    }

    const hasInvalidAction = [...this.sharedStartActions, ...this.sharedEndActions].some(
      (a) => !a.service || !/^[a-z0-9_]+\.[a-z0-9_]+$/.test(a.service)
    );
    if (hasInvalidAction) {
      this.errorMsg =
        "Every added action must specify a valid service (formatted as domain.service).";
      return;
    }

    const syncedEntries: ScheduleEntry[] = rawEntries.map((entry) => {
      if (entry.entry_type === "window") {
        return {
          ...entry,
          start_actions: cloneJson(this.sharedStartActions),
          end_actions: cloneJson(this.sharedEndActions),
          actions: [],
          start_conditions: cloneJson(this.sharedStartConditions),
          start_condition_mode: this.sharedStartConditionMode,
          end_conditions: cloneJson(this.sharedEndConditions),
          end_condition_mode: this.sharedEndConditionMode,
        };
      }
      return {
        ...entry,
        actions: cloneJson(this.sharedStartActions),
        start_actions: [],
        end_actions: [],
        start_conditions: cloneJson(this.sharedStartConditions),
        start_condition_mode: this.sharedStartConditionMode,
        end_conditions: [],
        end_condition_mode: "all",
      };
    });

    const tags = this.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: Partial<Schedule> = {
      name,
      icon: this.draft.icon || "mdi:calendar-clock",
      enabled: this.draft.enabled ?? true,
      group: (this.draft.group || "").trim(),
      tags,
      area_id: this.draft.area_id || null,
      entries: syncedEntries,
      conditions: [],
      condition_mode: "all",
      condition_affects_binary_sensor: false,
    };

    this.saving = true;
    this.errorMsg = "";
    this.infoMsg = "";
    try {
      let snapshot = this.schedule?.id
        ? await this.api.updateSchedule(this.schedule.id, payload)
        : await this.api.createSchedule(payload);
      if (this.schedule?.id && this.pendingEntityRename && this._hasNameEntityMismatch()) {
        const renameRes = await this.api.renameEntities(this.schedule.id, name);
        if (renameRes.snapshot) {
          snapshot = renameRes.snapshot;
        }
      }
      this.dispatchEvent(
        new CustomEvent("saved", { detail: snapshot, bubbles: true, composed: true })
      );
      this._close();
    } catch (err) {
      this.errorMsg = formatError(err);
    } finally {
      this.saving = false;
    }
  }

  private async _copyText(text: string): Promise<void> {
    const ok = await copyToClipboard(text);
    if (ok) {
      this.copiedId = text;
      setTimeout(() => (this.copiedId = ""), 1500);
    }
  }

  private _confirmRenameEntities(): void {
    if (this.readOnly || !this.schedule?.id) return;
    const targetName = (this.draft.name || "").trim();
    if (!targetName) {
      this.errorMsg = "Please enter a schedule name before renaming entities.";
      this.renameModalOpen = false;
      return;
    }

    this.errorMsg = "";
    this.pendingEntityRename = true;
    this.renameModalOpen = false;
  }

  private async _duplicate(): Promise<void> {
    if (this.readOnly || !this.api || !this.schedule?.id || this.duplicating) return;
    const copy = cloneJson(this.schedule) as Partial<Schedule>;
    delete copy.id;
    delete copy.runtime;
    delete copy.binary_sensor_entity_id;
    delete copy.switch_entity_id;
    copy.name = `${copy.name} (Copy)`;

    this.duplicating = true;
    this.errorMsg = "";
    this.infoMsg = "";
    try {
      const snapshot = await this.api.createSchedule(copy);
      this.dispatchEvent(
        new CustomEvent("snapshot-updated", {
          detail: snapshot,
          bubbles: true,
          composed: true,
        })
      );
      if (!this._hasUnsavedChanges()) {
        this._close();
      } else {
        this.infoMsg = `Duplicated as "${copy.name}". You still have unsaved changes here — click Save Schedule to keep them.`;
      }
    } catch (err) {
      this.errorMsg = formatError(err);
    } finally {
      this.duplicating = false;
    }
  }

  render() {
    const entries = this.draft.entries || [];
    const hasWindows = entries.some((e) => e.entry_type === "window");
    const areas = this.availableAreas.length
      ? this.availableAreas
      : Object.values(this.hass?.areas || {}).sort((a, b) =>
          a.name.localeCompare(b.name)
        );
    const allGroups = [
      ...new Set([
        ...this.existingGroups,
        ...this.customGroups,
        ...(this.draft.group ? [this.draft.group] : []),
      ]),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
    const currentGroup = this.draft.group || "";
    const currentArea = this.draft.area_id || "";

    return html`
      <div class="backdrop" @click=${(e: Event) => e.target === e.currentTarget && this._requestClose()}>
        <div class="drawer" role="dialog" aria-label="Schedule Editor">
          <div class="drawer-header">
            <div style="display:flex; align-items:center; gap:8px;">
              ${renderIcon(this.draft.icon || "mdi:calendar-clock", 22)}
              <strong style="font-size:16px;">
                ${this.schedule ? "Edit Schedule" : "Create Schedule"}
              </strong>
            </div>
            <button type="button" class="btn btn-icon" @click=${this._requestClose}>
              ${renderIcon("mdi:close", 18)}
            </button>
          </div>

          <div class="drawer-body">
            ${this.errorMsg ? html`<div class="error-banner">${this.errorMsg}</div>` : ""}
            ${this.infoMsg ? html`<div class="info-banner">${this.infoMsg}</div>` : ""}

            <div class="row-2">
              <div>
                <label class="field-label">Schedule Name</label>
                <input
                  class="input"
                  placeholder="e.g. Evening Living Room"
                  .value=${this.draft.name || ""}
                  ?disabled=${this.readOnly}
                  @input=${(e: Event) =>
                    (this.draft = { ...this.draft, name: (e.target as HTMLInputElement).value })}
                />
              </div>
              <div>
                <label class="field-label">Icon</label>
                <cs-icon-picker
                  .hass=${this.hass}
                  .value=${this.draft.icon || "mdi:calendar-clock"}
                  .disabled=${this.readOnly}
                  @value-changed=${(e: CustomEvent<string>) =>
                    (this.draft = { ...this.draft, icon: e.detail })}
                ></cs-icon-picker>
              </div>
            </div>

            <div class="row-2">
              <div>
                <label class="field-label">Group</label>
                ${this.creatingGroup
                  ? html`
                      <div class="inline-row">
                        <input
                          class="input"
                          placeholder="New group name..."
                          .value=${this.newGroupName}
                          @input=${(e: Event) =>
                            (this.newGroupName = (e.target as HTMLInputElement).value)}
                          @keydown=${(e: KeyboardEvent) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              this._confirmNewGroup();
                            } else if (e.key === "Escape") {
                              this.creatingGroup = false;
                            }
                          }}
                        />
                        <button
                          type="button"
                          class="btn btn-primary btn-sm"
                          @click=${this._confirmNewGroup}
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          class="btn btn-sm"
                          @click=${() => (this.creatingGroup = false)}
                        >
                          Cancel
                        </button>
                      </div>
                    `
                  : html`
                      <div class="inline-row">
                        <select
                          class="select"
                          .value=${currentGroup}
                          ?disabled=${this.readOnly}
                          @change=${(e: Event) => {
                            const val = (e.target as HTMLSelectElement).value;
                            this.draft = { ...this.draft, group: val };
                          }}
                        >
                          <option value="" ?selected=${currentGroup === ""}>No group</option>
                          ${allGroups.map(
                            (g) =>
                              html`<option value=${g} ?selected=${currentGroup === g}>${g}</option>`
                          )}
                        </select>
                        ${!this.readOnly
                          ? html`
                              <button
                                type="button"
                                class="btn btn-sm"
                                title="Create new group"
                                @click=${() => (this.creatingGroup = true)}
                              >
                                + New
                              </button>
                            `
                          : ""}
                      </div>
                    `}
              </div>

              <div>
                <label class="field-label">Tags (comma separated)</label>
                <input
                  class="input"
                  placeholder="evening, lights, weekday"
                  .value=${this.tagsText}
                  ?disabled=${this.readOnly}
                  @input=${(e: Event) =>
                    (this.tagsText = (e.target as HTMLInputElement).value)}
                />
              </div>
            </div>

            <div>
              <label class="field-label">Area</label>
              <cs-area-picker
                .hass=${this.hass}
                .value=${currentArea}
                .areas=${areas}
                .disabled=${this.readOnly}
                @value-changed=${(e: CustomEvent<string | null>) =>
                  (this.draft = {
                    ...this.draft,
                    area_id: e.detail || null,
                  })}
              ></cs-area-picker>
            </div>

            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <strong style="font-size:14px;">Time Windows & Events (${entries.length})</strong>
              ${!this.readOnly
                ? html`
                    <div style="display:flex; gap:6px;">
                      <button
                        type="button"
                        class="btn btn-sm"
                        @click=${() =>
                          (this.draft = {
                            ...this.draft,
                            entries: [...entries, createEmptyEntry("window")],
                          })}
                      >
                        + Time Window
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm"
                        @click=${() =>
                          (this.draft = {
                            ...this.draft,
                            entries: [...entries, createEmptyEntry("point")],
                          })}
                      >
                        + Point Event
                      </button>
                    </div>
                  `
                : ""}
            </div>

            ${entries.map(
              (entry, idx) => html`
                <div class="entry-box">
                  <div class="entry-head">
                    <div class="entry-head-fields">
                      <select
                        class="select"
                        style="width:auto;"
                        .value=${entry.entry_type}
                        ?disabled=${this.readOnly}
                        @change=${(e: Event) =>
                          this._setEntryType(
                            idx,
                            (e.target as HTMLSelectElement).value as "window" | "point"
                          )}
                      >
                        <option value="window" ?selected=${entry.entry_type === "window"}>
                          Time Window (Start → End)
                        </option>
                        <option value="point" ?selected=${entry.entry_type === "point"}>
                          Single-Point Event (At Time)
                        </option>
                      </select>
                      <input
                        class="input"
                        style="max-width:200px;"
                        placeholder="Optional label"
                        .value=${entry.label}
                        ?disabled=${this.readOnly}
                        @input=${(e: Event) =>
                          this._updateEntry(idx, {
                            label: (e.target as HTMLInputElement).value,
                          })}
                      />
                    </div>
                    ${entries.length > 1 && !this.readOnly
                      ? html`
                          <button
                            type="button"
                            class="btn btn-icon btn-sm btn-danger"
                            @click=${() =>
                              (this.draft = {
                                ...this.draft,
                                entries: entries.filter((_, i) => i !== idx),
                              })}
                          >
                            ${renderIcon("mdi:delete", 14)}
                          </button>
                        `
                      : ""}
                  </div>

                  <div class="day-pills">
                    ${WEEKDAY_LETTER.map(
                      (letter, d) => html`
                        <button
                          type="button"
                          class="day-btn ${entry.weekdays.includes(d) ? "active" : ""}"
                          ?disabled=${this.readOnly}
                          @click=${() => this._toggleWeekday(idx, d)}
                        >
                          ${letter}
                        </button>
                      `
                    )}
                    ${!this.readOnly
                      ? html`
                          <button
                            type="button"
                            class="btn btn-sm"
                            @click=${() =>
                              this._updateEntry(idx, { weekdays: [0, 1, 2, 3, 4, 5, 6] })}
                          >
                            All
                          </button>
                          <button
                            type="button"
                            class="btn btn-sm"
                            @click=${() =>
                              this._updateEntry(idx, { weekdays: [0, 1, 2, 3, 4] })}
                          >
                            Weekdays
                          </button>
                          <button
                            type="button"
                            class="btn btn-sm"
                            @click=${() =>
                              this._updateEntry(idx, { weekdays: [5, 6] })}
                          >
                            Weekends
                          </button>
                        `
                      : ""}
                  </div>

                  ${entry.entry_type === "window"
                    ? html`
                        <div class="row-2">
                          <cs-time-spec-picker
                            label="Start Time"
                            .value=${entry.start!}
                            .weekdays=${entry.weekdays}
                            .api=${this.api}
                            .disabled=${this.readOnly}
                            @value-changed=${(e: CustomEvent<TimeSpec>) =>
                              this._updateEntry(idx, { start: e.detail })}
                          ></cs-time-spec-picker>

                          <cs-time-spec-picker
                            label="End Time"
                            .value=${entry.end!}
                            .weekdays=${entry.weekdays}
                            .api=${this.api}
                            .disabled=${this.readOnly}
                            @value-changed=${(e: CustomEvent<TimeSpec>) =>
                              this._updateEntry(idx, { end: e.detail })}
                          ></cs-time-spec-picker>
                        </div>

                        <label style="display:flex; align-items:center; gap:8px; font-size:12px;">
                          <input
                            type="checkbox"
                            .checked=${entry.crosses_midnight}
                            ?disabled=${this.readOnly}
                            @change=${(e: Event) =>
                              this._updateEntry(idx, {
                                crosses_midnight: (e.target as HTMLInputElement).checked,
                              })}
                          />
                          <span>End time is on the next day (crosses midnight)</span>
                        </label>

                        ${isFixedWindowInverted(entry)
                          ? html`
                              <div class="warn-note">
                                End time is earlier than Start time. Enable "crosses midnight" if this window runs overnight.
                              </div>
                            `
                          : ""}
                      `
                    : html`
                        <cs-time-spec-picker
                          label="Trigger At"
                          .value=${entry.at!}
                          .weekdays=${entry.weekdays}
                          .api=${this.api}
                          .disabled=${this.readOnly}
                          @value-changed=${(e: CustomEvent<TimeSpec>) =>
                            this._updateEntry(idx, { at: e.detail })}
                        ></cs-time-spec-picker>

                        <div style="display:flex; align-items:center; gap:8px; font-size:12px;">
                          <span>Binary sensor pulse duration (seconds):</span>
                          <input
                            class="input"
                            type="number"
                            min="1"
                            max="60"
                            style="width:70px;"
                            .value=${String(entry.pulse_seconds ?? 2)}
                            ?disabled=${this.readOnly}
                            @change=${(e: Event) =>
                              this._updateEntry(idx, {
                                pulse_seconds: Number((e.target as HTMLInputElement).value) || 2,
                              })}
                          />
                        </div>
                      `}
                </div>
              `
            )}

            <div class="shared-section">
              <div class="section-heading">
                <strong style="font-size:14px;">Actions & Conditions</strong>
                ${entries.length > 1
                  ? html`<span class="section-subtitle">
                      Shared across all ${entries.length} time periods/events above
                    </span>`
                  : ""}
              </div>

              <cs-action-builder
                title=${hasWindows ? "Start Actions" : "Actions"}
                subtitle=${hasWindows
                  ? "Runs when any time window starts (and on point events)"
                  : "Runs at each scheduled event"}
                .actions=${this.sharedStartActions}
                .hass=${this.hass}
                .api=${this.api}
                .disabled=${this.readOnly}
                @actions-changed=${(e: CustomEvent<ActionSpec[]>) =>
                  (this.sharedStartActions = e.detail)}
              ></cs-action-builder>

              <cs-condition-builder
                title=${hasWindows ? "Start Conditions" : "Conditions"}
                .collapsible=${true}
                .showBinarySensorOption=${false}
                .conditions=${this.sharedStartConditions}
                .mode=${this.sharedStartConditionMode}
                .hass=${this.hass}
                .disabled=${this.readOnly}
                @conditions-changed=${(
                  e: CustomEvent<{
                    conditions: ConditionSpec[];
                    mode: "all" | "any";
                  }>
                ) => {
                  this.sharedStartConditions = e.detail.conditions;
                  this.sharedStartConditionMode = e.detail.mode;
                }}
              ></cs-condition-builder>

              ${hasWindows
                ? html`
                    <cs-action-builder
                      title="End Actions"
                      subtitle="Optional · runs when a time window ends"
                      .actions=${this.sharedEndActions}
                      .oppositeSourceActions=${this.sharedStartActions}
                      .hass=${this.hass}
                      .api=${this.api}
                      .disabled=${this.readOnly}
                      @actions-changed=${(e: CustomEvent<ActionSpec[]>) =>
                        (this.sharedEndActions = e.detail)}
                    ></cs-action-builder>

                    <cs-condition-builder
                      title="End Conditions"
                      .collapsible=${true}
                      .showBinarySensorOption=${false}
                      .conditions=${this.sharedEndConditions}
                      .mode=${this.sharedEndConditionMode}
                      .hass=${this.hass}
                      .disabled=${this.readOnly}
                      @conditions-changed=${(
                        e: CustomEvent<{
                          conditions: ConditionSpec[];
                          mode: "all" | "any";
                        }>
                      ) => {
                        this.sharedEndConditions = e.detail.conditions;
                        this.sharedEndConditionMode = e.detail.mode;
                      }}
                    ></cs-condition-builder>
                  `
                : ""}
            </div>

            ${this.currentBinarySensorId || this.currentSwitchId
              ? (() => {
                  const cleanName = (this.draft.name || "").trim();
                  const slug = slugifyEntityName(cleanName);
                  const expectedBs = slug ? `binary_sensor.${slug}_active` : "";
                  const expectedSw = slug ? `switch.${slug}_enabled` : "";
                  const nameDiffers = this._hasNameEntityMismatch();
                  const bsDiffers =
                    nameDiffers &&
                    !doesEntityMatchScheduleName(
                      this.currentBinarySensorId,
                      "binary_sensor",
                      "active",
                      cleanName
                    );
                  const swDiffers =
                    nameDiffers &&
                    !doesEntityMatchScheduleName(
                      this.currentSwitchId,
                      "switch",
                      "enabled",
                      cleanName
                    );
                  const renameQueued = this.pendingEntityRename && nameDiffers;
                  return html`
                    <div class="entity-strip">
                      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                        <strong>Automation Entities</strong>
                        ${!this.readOnly && this.schedule?.id && nameDiffers
                          ? renameQueued
                            ? html`
                                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                  <span class="pill-pending">Will rename on Save</span>
                                  <button
                                    type="button"
                                    class="btn btn-sm"
                                    @click=${() => (this.pendingEntityRename = false)}
                                  >
                                    Undo
                                  </button>
                                </div>
                              `
                            : html`
                                <button
                                  type="button"
                                  class="btn btn-sm"
                                  @click=${() => (this.renameModalOpen = true)}
                                >
                                  Rename Entities to Match Name
                                </button>
                              `
                          : ""}
                      </div>
                      ${this.currentBinarySensorId
                        ? html`
                            <div class="entity-row">
                              <div>
                                <code>${this.currentBinarySensorId}</code>
                                ${renameQueued && expectedBs && bsDiffers
                                  ? html`<div class="entity-rename-target">→ <code>${expectedBs}</code></div>`
                                  : ""}
                              </div>
                              <button
                                type="button"
                                class="btn btn-sm"
                                @click=${() => this._copyText(this.currentBinarySensorId)}
                              >
                                ${this.copiedId === this.currentBinarySensorId
                                  ? "Copied!"
                                  : "Copy"}
                              </button>
                            </div>
                          `
                        : ""}
                      ${this.currentSwitchId
                        ? html`
                            <div class="entity-row">
                              <div>
                                <code>${this.currentSwitchId}</code>
                                ${renameQueued && expectedSw && swDiffers
                                  ? html`<div class="entity-rename-target">→ <code>${expectedSw}</code></div>`
                                  : ""}
                              </div>
                              <button
                                type="button"
                                class="btn btn-sm"
                                @click=${() => this._copyText(this.currentSwitchId)}
                              >
                                ${this.copiedId === this.currentSwitchId
                                  ? "Copied!"
                                  : "Copy"}
                              </button>
                            </div>
                          `
                        : ""}
                    </div>
                  `;
                })()
              : ""}
          </div>

          <div class="drawer-footer">
            ${this.schedule?.id && !this.readOnly
              ? html`
                  <button
                    type="button"
                    class="btn"
                    ?disabled=${this.duplicating || this.saving}
                    @click=${this._duplicate}
                  >
                    ${renderIcon("mdi:content-copy", 15)}
                    ${this.duplicating ? "Duplicating..." : "Duplicate"}
                  </button>
                `
              : html`<span></span>`}
            <div class="footer-right">
              <button type="button" class="btn" @click=${this._requestClose}>Cancel</button>
              ${!this.readOnly
                ? html`
                    <button
                      type="button"
                      class="btn btn-primary"
                      ?disabled=${this.saving || this.duplicating}
                      @click=${this._save}
                    >
                      ${this.saving ? "Saving..." : "Save Schedule"}
                    </button>
                  `
                : ""}
            </div>
          </div>
        </div>
      </div>

      ${this.renameModalOpen
        ? (() => {
            const slug = slugifyEntityName((this.draft.name || "").trim());
            const nextBs = slug ? `binary_sensor.${slug}_active` : this.currentBinarySensorId;
            const nextSw = slug ? `switch.${slug}_enabled` : this.currentSwitchId;
            return html`
              <div
                class="rename-modal-backdrop"
                @click=${(e: Event) =>
                  e.target === e.currentTarget && (this.renameModalOpen = false)}
              >
                <div class="rename-modal" role="dialog" aria-label="Rename Entity IDs Warning">
                  <strong style="font-size:16px;">Rename Automation Entities?</strong>
                  <div class="warn-note">
                    <strong>Warning:</strong> Changing the <code>binary_sensor</code> and <code>switch</code> entity IDs will break any existing Home Assistant automations, scripts, or dashboard cards that reference the old names until you update them. This change takes effect when you click <strong>Save Schedule</strong> (cancelling will leave entity IDs unchanged).
                  </div>

                  <div class="rename-preview">
                    ${this.currentBinarySensorId
                      ? html`
                          <div>
                            <span style="color:var(--cs-text-muted);">Binary Sensor:</span><br />
                            <code>${this.currentBinarySensorId}</code> → <code>${nextBs}</code>
                          </div>
                        `
                      : ""}
                    ${this.currentSwitchId
                      ? html`
                          <div>
                            <span style="color:var(--cs-text-muted);">Switch:</span><br />
                            <code>${this.currentSwitchId}</code> → <code>${nextSw}</code>
                          </div>
                        `
                      : ""}
                  </div>

                  <div style="display:flex; justify-content:flex-end; gap:8px;">
                    <button
                      type="button"
                      class="btn"
                      @click=${() => (this.renameModalOpen = false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      class="btn btn-warn-solid"
                      @click=${this._confirmRenameEntities}
                    >
                      Rename on Save
                    </button>
                  </div>
                </div>
              </div>
            `;
          })()
        : ""}

      ${this.discardModalOpen
        ? html`
            <div
              class="rename-modal-backdrop"
              @click=${(e: Event) =>
                e.target === e.currentTarget && (this.discardModalOpen = false)}
            >
              <div class="rename-modal" role="dialog" aria-label="Discard Unsaved Changes">
                <strong style="font-size:16px;">Discard unsaved changes?</strong>
                <div style="font-size:13px; color:var(--cs-text-muted); line-height:1.45;">
                  You have unsaved changes to this schedule. Closing now will discard them.
                </div>
                <div style="display:flex; justify-content:flex-end; gap:8px;">
                  <button
                    type="button"
                    class="btn"
                    @click=${() => (this.discardModalOpen = false)}
                  >
                    Keep Editing
                  </button>
                  <button
                    type="button"
                    class="btn btn-danger-solid"
                    @click=${() => {
                      this.discardModalOpen = false;
                      this._close();
                    }}
                  >
                    Discard Changes
                  </button>
                </div>
              </div>
            </div>
          `
        : ""}
    `;
  }
}
