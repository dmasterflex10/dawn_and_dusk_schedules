import { LitElement, css, html } from "lit";
import { property, state } from "lit/decorators.js";
import { SchedulesApi } from "./api";
import { INTEGRATION_NAME, PANEL_TAG, SIDEBAR_TITLE } from "./config";
import { sharedStyles } from "./styles/theme";
import type {
  ActionSpec,
  HassArea,
  HomeAssistant,
  IntegrationSettings,
  NonAdminPermission,
  PanelInfo,
  Schedule,
  SchedulesSnapshot,
} from "./types";
import { summarizeAction } from "./utils/action-helpers";
import { renderIcon } from "./components/ha-icon-bridge";
import "./components/schedule-card";
import "./components/schedule-editor";
import "./components/timeline-view";
import { formatError } from "./utils/error";

export class CustomSchedulesPanel extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ type: Boolean }) narrow = false;
  @property({ attribute: false }) panel?: PanelInfo;

  @state() private snapshot: SchedulesSnapshot | null = null;
  @state() private loading = true;
  @state() private errorMsg = "";
  @state() private activeView: "cards" | "timeline" = "cards";
  @state() private searchQuery = "";
  @state() private selectedGroup = "ALL";
  @state() private selectedTag = "";
  @state() private editorOpen = false;
  @state() private editingSchedule: Schedule | null = null;
  @state() private settingsOpen = false;
  @state() private settingsDraft: Partial<IntegrationSettings> = {};
  @state() private deletingSchedule: Schedule | null = null;
  @state() private deletingBusy = false;
  @state() private runningConfirm: {
    schedule: Schedule;
    startActions: ActionSpec[];
    endActions: ActionSpec[];
    hasWindows: boolean;
    selectedPhase: "start" | "end";
  } | null = null;
  @state() private runningBusy = false;

  private api?: SchedulesApi;
  private unsubWs?: () => void;

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        min-height: 100vh;
        background: var(--cs-bg);
      }
      .app-bar {
        position: sticky;
        top: 0;
        z-index: 20;
        background: var(--cs-card);
        border-bottom: 1px solid var(--cs-divider);
        padding: 12px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 18px;
        font-weight: 600;
      }
      .top-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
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
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-family: inherit;
      }
      .seg button.active {
        background: var(--cs-primary);
        color: #fff;
      }
      .content {
        max-width: 1320px;
        margin: 0 auto;
        padding: 16px 18px 36px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .filters-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .group-tabs {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .tab-pill {
        border: 1px solid var(--cs-divider);
        background: var(--cs-card);
        color: var(--cs-text-muted);
        border-radius: 999px;
        padding: 5px 12px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        font-family: inherit;
      }
      .tab-pill.active {
        background: var(--cs-primary);
        border-color: var(--cs-primary);
        color: #fff;
      }
      .group-section {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .group-heading {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--cs-text-muted);
      }
      .cards-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
        gap: 14px;
      }
      .search-input {
        max-width: 250px;
      }
      @media (max-width: 640px) {
        .app-bar {
          padding: 10px 12px;
        }
        .content {
          padding: 12px 12px 28px;
        }
        .filters-bar {
          flex-direction: column;
          align-items: stretch;
        }
        .group-tabs {
          flex-wrap: nowrap;
          overflow-x: auto;
          padding-bottom: 4px;
          -webkit-overflow-scrolling: touch;
        }
        .tab-pill {
          white-space: nowrap;
        }
        .search-input {
          max-width: 100%;
        }
      }
      .empty-state {
        background: var(--cs-card);
        border: 1px dashed var(--cs-divider);
        border-radius: var(--cs-radius);
        padding: 36px 20px;
        text-align: center;
        color: var(--cs-text-muted);
      }
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.5);
        z-index: 95;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .modal-card {
        width: min(460px, 100%);
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 14px;
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.28);
      }
      .delete-head {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .delete-icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--cs-error) 14%, transparent);
        color: var(--cs-error);
        flex-shrink: 0;
      }
      .btn-danger-solid {
        background: var(--cs-error);
        color: #ffffff;
        border-color: var(--cs-error);
      }
      .btn-danger-solid:hover:not(:disabled) {
        background: var(--cs-error);
        filter: brightness(1.08);
      }
      .run-icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--cs-primary) 14%, transparent);
        color: var(--cs-primary);
        flex-shrink: 0;
      }
      .run-actions-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 10px 12px;
        border-radius: 8px;
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    this._initConnection();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.unsubWs) {
      this.unsubWs();
      this.unsubWs = undefined;
    }
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this.hass) {
      if (!this.api) {
        this._initConnection();
      } else {
        this.api.updateHass(this.hass, this.panel);
      }
    }
  }

  private async _initConnection(): Promise<void> {
    if (!this.hass) return;
    if (!this.api) {
      this.api = new SchedulesApi(this.hass, this.panel);
    } else {
      this.api.updateHass(this.hass, this.panel);
    }

    if (this.unsubWs) {
      this.unsubWs();
      this.unsubWs = undefined;
    }

    this.loading = true;
    this.errorMsg = "";
    try {
      const { initial, unsub } = await this.api.subscribe((snap) => {
        this.snapshot = snap;
      });
      this.snapshot = initial;
      this.unsubWs = unsub;
    } catch (err) {
      this.errorMsg = formatError(err);
    } finally {
      this.loading = false;
    }
  }

  private _toggleSidebar(): void {
    this.dispatchEvent(
      new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })
    );
  }

  private _getGroups(schedules: Schedule[]): string[] {
    const set = new Set<string>();
    for (const s of schedules) {
      if (s.group) set.add(s.group);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }

  private _getTags(schedules: Schedule[]): string[] {
    const set = new Set<string>();
    for (const s of schedules) {
      for (const t of s.tags || []) set.add(t);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }

  private _getAreas(): HassArea[] {
    const map = new Map<string, HassArea>();
    for (const area of this.snapshot?.areas || []) {
      map.set(area.area_id, area);
    }
    for (const area of Object.values(this.hass?.areas || {})) {
      if (!map.has(area.area_id)) {
        map.set(area.area_id, area);
      }
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }

  private _filterSchedules(schedules: Schedule[]): Schedule[] {
    const q = this.searchQuery.trim().toLowerCase();
    return schedules.filter((s) => {
      if (this.selectedGroup === "__UNGROUPED__" && s.group) return false;
      if (
        this.selectedGroup !== "ALL" &&
        this.selectedGroup !== "__UNGROUPED__" &&
        s.group !== this.selectedGroup
      ) {
        return false;
      }
      if (this.selectedTag && !(s.tags || []).includes(this.selectedTag)) {
        return false;
      }
      if (q) {
        const hay = `${s.name} ${s.group} ${(s.tags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  private async _onToggle(e: CustomEvent<{ scheduleId: string; enabled: boolean }>) {
    if (!this.api) return;
    try {
      this.snapshot = await this.api.toggleSchedule(
        e.detail.scheduleId,
        e.detail.enabled
      );
    } catch (err) {
      this.errorMsg = formatError(err);
    }
  }

  private _onDelete(e: CustomEvent<Schedule>) {
    this.deletingSchedule = e.detail;
  }

  private async _confirmDelete(): Promise<void> {
    if (!this.api || !this.deletingSchedule) return;
    const sched = this.deletingSchedule;
    this.deletingBusy = true;
    try {
      const snap = await this.api.deleteSchedule(sched.id);
      this.snapshot = snap;
      this.deletingSchedule = null;
      const remaining = snap.schedules || [];
      if (
        this.selectedGroup !== "ALL" &&
        this.selectedGroup !== "__UNGROUPED__" &&
        !remaining.some((s) => s.group === this.selectedGroup)
      ) {
        this.selectedGroup = "ALL";
      }
      if (
        this.selectedTag &&
        !remaining.some((s) => (s.tags || []).includes(this.selectedTag))
      ) {
        this.selectedTag = "";
      }
    } catch (err) {
      this.errorMsg = formatError(err);
      this.deletingSchedule = null;
    } finally {
      this.deletingBusy = false;
    }
  }

  private _onRunNow(
    e: CustomEvent<{
      schedule: Schedule;
      startActions: ActionSpec[];
      endActions: ActionSpec[];
      hasWindows: boolean;
    }>
  ) {
    const selectedPhase: "start" | "end" =
      e.detail.startActions.length > 0 ? "start" : "end";
    this.runningConfirm = {
      ...e.detail,
      selectedPhase,
    };
  }

  private async _confirmRunNow(): Promise<void> {
    if (!this.api || !this.runningConfirm) return;
    const { schedule, startActions, endActions, selectedPhase } = this.runningConfirm;
    const actions = selectedPhase === "end" ? endActions : startActions;
    if (actions.length === 0) return;

    this.runningBusy = true;
    this.errorMsg = "";
    try {
      const res = await this.api.runSchedulePhase(schedule.id, selectedPhase);
      if (res.snapshot) {
        this.snapshot = res.snapshot;
      }
      if (!res.success) {
        this.errorMsg = res.error || "Failed to run actions.";
      }
      this.runningConfirm = null;
    } catch (err) {
      this.errorMsg = formatError(err);
      this.runningConfirm = null;
    } finally {
      this.runningBusy = false;
    }
  }

  private async _saveSettings(): Promise<void> {
    if (!this.api) return;
    this.errorMsg = "";
    try {
      this.snapshot = await this.api.updateSettings({
        non_admin_permission: this.settingsDraft.non_admin_permission || "full",
      });
      this.settingsOpen = false;
    } catch (err) {
      this.errorMsg = formatError(err);
    }
  }

  render() {
    const schedules = this.snapshot?.schedules || [];
    const permissions = this.snapshot?.permissions || {
      is_admin: Boolean(this.hass?.user?.is_admin),
      non_admin_permission: "full" as NonAdminPermission,
      can_view: true,
      can_toggle: true,
      can_run: true,
      can_edit: true,
      can_manage_settings: Boolean(this.hass?.user?.is_admin),
    };
    const groups = this._getGroups(schedules);
    const tags = this._getTags(schedules);
    if (
      this.selectedGroup !== "ALL" &&
      this.selectedGroup !== "__UNGROUPED__" &&
      !groups.includes(this.selectedGroup)
    ) {
      this.selectedGroup = "ALL";
    }
    if (this.selectedTag && !tags.includes(this.selectedTag)) {
      this.selectedTag = "";
    }
    const filtered = this._filterSchedules(schedules);
    const panelTitle =
      this.snapshot?.settings?.panel_title ||
      (this.panel?.config?.panel_title as string) ||
      SIDEBAR_TITLE;

    return html`
      <header class="app-bar">
        <div class="brand">
          ${this.narrow
            ? html`
                <button type="button" class="btn btn-icon" @click=${this._toggleSidebar}>
                  ${renderIcon("mdi:menu", 20)}
                </button>
              `
            : ""}
          ${renderIcon("mdi:calendar-clock", 22)}
          <span>${INTEGRATION_NAME}</span>
        </div>

        <div class="top-controls">
          <div class="seg">
            <button
              type="button"
              class=${this.activeView === "cards" ? "active" : ""}
              @click=${() => (this.activeView = "cards")}
            >
              ${renderIcon("mdi:view-grid-outline", 16)} Cards
            </button>
            <button
              type="button"
              class=${this.activeView === "timeline" ? "active" : ""}
              @click=${() => (this.activeView = "timeline")}
            >
              ${renderIcon("mdi:chart-timeline", 16)} Timeline
            </button>
          </div>

          ${permissions.can_manage_settings
            ? html`
                <button
                  type="button"
                  class="btn btn-icon"
                  title="Permissions & Panel Settings"
                  @click=${() => {
                    this.settingsDraft = {
                      ...(this.snapshot?.settings || {
                        panel_title: panelTitle,
                        panel_icon: "mdi:calendar-clock",
                        non_admin_permission: "full",
                      }),
                    };
                    this.settingsOpen = true;
                  }}
                >
                  ${renderIcon("mdi:shield-account", 18)}
                </button>
              `
            : ""}

          ${permissions.can_edit
            ? html`
                <button
                  type="button"
                  class="btn btn-primary"
                  @click=${() => {
                    this.editingSchedule = null;
                    this.editorOpen = true;
                  }}
                >
                  ${renderIcon("mdi:plus", 16)} New Schedule
                </button>
              `
            : ""}
        </div>
      </header>

      <main class="content">
        ${this.errorMsg
          ? html`
              <div style="padding:10px 14px; border-radius:10px; background:color-mix(in srgb, var(--cs-error) 14%, transparent); color:var(--cs-error);">
                ${this.errorMsg}
              </div>
            `
          : ""}

        <div class="filters-bar">
          <div class="group-tabs">
            <button
              type="button"
              class="tab-pill ${this.selectedGroup === "ALL" ? "active" : ""}"
              @click=${() => (this.selectedGroup = "ALL")}
            >
              All (${schedules.length})
            </button>
            ${groups.map(
              (g) => html`
                <button
                  type="button"
                  class="tab-pill ${this.selectedGroup === g ? "active" : ""}"
                  @click=${() => (this.selectedGroup = g)}
                >
                  ${g}
                </button>
              `
            )}
            ${schedules.some((s) => !s.group) && groups.length > 0
              ? html`
                  <button
                    type="button"
                    class="tab-pill ${this.selectedGroup === "__UNGROUPED__" ? "active" : ""}"
                    @click=${() => (this.selectedGroup = "__UNGROUPED__")}
                  >
                    Ungrouped
                  </button>
                `
              : ""}
            ${tags.map(
              (t) => html`
                <button
                  type="button"
                  class="tab-pill ${this.selectedTag === t ? "active" : ""}"
                  @click=${() => (this.selectedTag = this.selectedTag === t ? "" : t)}
                >
                  #${t}
                </button>
              `
            )}
          </div>

          <input
            class="input search-input"
            placeholder="Search schedules..."
            .value=${this.searchQuery}
            @input=${(e: Event) =>
              (this.searchQuery = (e.target as HTMLInputElement).value)}
          />
        </div>

        ${this.loading && !this.snapshot
          ? html`<div class="empty-state">Loading schedules...</div>`
          : this.activeView === "timeline"
            ? html`
                <cs-timeline-view
                  .schedules=${filtered}
                  .solarToday=${this.snapshot?.solar_today}
                  .solarWeek=${this.snapshot?.solar_week || []}
                  .nowIso=${this.snapshot?.now || ""}
                  @edit-schedule=${(e: CustomEvent<Schedule>) => {
                    this.editingSchedule = e.detail;
                    this.editorOpen = true;
                  }}
                ></cs-timeline-view>
              `
            : this._renderCardsGrouped(filtered, permissions)}
      </main>

      ${this.editorOpen
        ? html`
            <cs-schedule-editor
              .schedule=${this.editingSchedule}
              .existingGroups=${groups}
              .availableAreas=${this._getAreas()}
              .hass=${this.hass}
              .api=${this.api}
              .readOnly=${!permissions.can_edit}
              @close=${() => (this.editorOpen = false)}
              @snapshot-updated=${(e: CustomEvent<SchedulesSnapshot>) => {
                if (e.detail) this.snapshot = e.detail;
              }}
              @saved=${(e: CustomEvent<SchedulesSnapshot>) => {
                if (e.detail) this.snapshot = e.detail;
              }}
            ></cs-schedule-editor>
          `
        : ""}

      ${this.settingsOpen
        ? html`
            <div
              class="modal-backdrop"
              @click=${(e: Event) => e.target === e.currentTarget && (this.settingsOpen = false)}
            >
              <div class="modal-card">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>Access & Sidebar Settings</strong>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm"
                    @click=${() => (this.settingsOpen = false)}
                  >
                    ${renderIcon("mdi:close", 16)}
                  </button>
                </div>

                <div>
                  <label class="field-label">Non-Admin User Permissions</label>
                  <select
                    class="select"
                    .value=${this.settingsDraft.non_admin_permission || "full"}
                    @change=${(e: Event) =>
                      (this.settingsDraft = {
                        ...this.settingsDraft,
                        non_admin_permission: (e.target as HTMLSelectElement)
                          .value as NonAdminPermission,
                      })}
                  >
                    <option
                      value="full"
                      ?selected=${(this.settingsDraft.non_admin_permission || "full") === "full"}
                    >
                      Full access (view, toggle, create, edit, delete)
                    </option>
                    <option
                      value="toggle_only"
                      ?selected=${this.settingsDraft.non_admin_permission === "toggle_only"}
                    >
                      Toggle & run (view, enable/disable, and run schedules)
                    </option>
                    <option
                      value="view_only"
                      ?selected=${this.settingsDraft.non_admin_permission === "view_only"}
                    >
                      View only
                    </option>
                  </select>
                </div>

                <div style="display:flex; justify-content:flex-end; gap:8px;">
                  <button
                    type="button"
                    class="btn"
                    @click=${() => (this.settingsOpen = false)}
                  >
                    Cancel
                  </button>
                  <button type="button" class="btn btn-primary" @click=${this._saveSettings}>
                    Save Settings
                  </button>
                </div>
              </div>
            </div>
          `
        : ""}

      ${this.deletingSchedule
        ? html`
            <div
              class="modal-backdrop"
              @click=${(e: Event) =>
                e.target === e.currentTarget && !this.deletingBusy && (this.deletingSchedule = null)}
            >
              <div class="modal-card" role="dialog" aria-label="Delete Schedule Confirmation">
                <div class="delete-head">
                  <div class="delete-icon">${renderIcon("mdi:delete", 22)}</div>
                  <div>
                    <strong style="font-size:16px;">Delete "${this.deletingSchedule.name}"?</strong>
                    <div style="font-size:12px; color:var(--cs-text-muted); margin-top:2px;">
                      This cannot be undone.
                    </div>
                  </div>
                </div>

                <div style="font-size:13px; color:var(--cs-text-muted); line-height:1.45;">
                  Removing this schedule will permanently delete its configuration and its Home Assistant
                  <code>binary_sensor</code> and <code>switch</code> entities.
                </div>

                <div style="display:flex; justify-content:flex-end; gap:8px;">
                  <button
                    type="button"
                    class="btn"
                    ?disabled=${this.deletingBusy}
                    @click=${() => (this.deletingSchedule = null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    class="btn btn-danger-solid"
                    ?disabled=${this.deletingBusy}
                    @click=${this._confirmDelete}
                  >
                    ${this.deletingBusy ? "Deleting..." : "Delete Schedule"}
                  </button>
                </div>
              </div>
            </div>
          `
        : ""}

      ${this.runningConfirm
        ? (() => {
            const { schedule, startActions, endActions, hasWindows, selectedPhase } =
              this.runningConfirm;
            const activeActions =
              selectedPhase === "end" ? endActions : startActions;
            const showPhaseChooser =
              hasWindows || (startActions.length > 0 && endActions.length > 0);
            const runLabel = showPhaseChooser
              ? selectedPhase === "end"
                ? "Run End Actions"
                : "Run Start Actions"
              : "Run Actions";
            return html`
              <div
                class="modal-backdrop"
                @click=${(e: Event) =>
                  e.target === e.currentTarget && !this.runningBusy && (this.runningConfirm = null)}
              >
                <div class="modal-card" role="dialog" aria-label="Run Actions Confirmation">
                  <div class="delete-head">
                    <div class="run-icon">${renderIcon("mdi:play", 22)}</div>
                    <div>
                      <strong style="font-size:16px;">
                        Run Actions for "${schedule.name}"
                      </strong>
                      <div style="font-size:12px; color:var(--cs-text-muted); margin-top:2px;">
                        ${showPhaseChooser
                          ? "Choose whether to run the Start Actions or End Actions right now."
                          : "Confirm to run this routine's actions right now."}
                      </div>
                    </div>
                  </div>

                  ${showPhaseChooser
                    ? html`
                        <div class="seg" style="width:100%;">
                          <button
                            type="button"
                            style="flex:1; justify-content:center;"
                            class=${selectedPhase === "start" ? "active" : ""}
                            ?disabled=${this.runningBusy || startActions.length === 0}
                            @click=${() =>
                              (this.runningConfirm = {
                                ...this.runningConfirm!,
                                selectedPhase: "start",
                              })}
                          >
                            Start Actions (${startActions.length})
                          </button>
                          <button
                            type="button"
                            style="flex:1; justify-content:center;"
                            class=${selectedPhase === "end" ? "active" : ""}
                            ?disabled=${this.runningBusy || endActions.length === 0}
                            @click=${() =>
                              (this.runningConfirm = {
                                ...this.runningConfirm!,
                                selectedPhase: "end",
                              })}
                          >
                            End Actions (${endActions.length})
                          </button>
                        </div>
                      `
                    : ""}

                  <div class="run-actions-list">
                    ${activeActions.length > 0
                      ? activeActions.map(
                          (a) => html`<span class="pill">${summarizeAction(a, this.hass)}</span>`
                        )
                      : html`<span style="font-size:12px; color:var(--cs-text-muted);">
                          No actions configured for this phase.
                        </span>`}
                  </div>

                  <div style="display:flex; justify-content:flex-end; gap:8px;">
                    <button
                      type="button"
                      class="btn"
                      ?disabled=${this.runningBusy}
                      @click=${() => (this.runningConfirm = null)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      class="btn btn-primary"
                      ?disabled=${this.runningBusy || activeActions.length === 0}
                      @click=${this._confirmRunNow}
                    >
                      ${this.runningBusy ? "Running..." : runLabel}
                    </button>
                  </div>
                </div>
              </div>
            `;
          })()
        : ""}
    `;
  }

  private _renderCardsGrouped(
    filtered: Schedule[],
    permissions: SchedulesSnapshot["permissions"]
  ) {
    if (filtered.length === 0) {
      return html`
        <div class="empty-state">
          <p style="margin:0 0 10px;">No schedules match the current view.</p>
          ${permissions.can_edit
            ? html`
                <button
                  type="button"
                  class="btn btn-primary"
                  @click=${() => {
                    this.editingSchedule = null;
                    this.editorOpen = true;
                  }}
                >
                  ${renderIcon("mdi:plus", 16)} Create Your First Schedule
                </button>
              `
            : ""}
        </div>
      `;
    }

    const grouped = new Map<string, Schedule[]>();
    for (const s of filtered) {
      const key = s.group || "General";
      const list = grouped.get(key) || [];
      list.push(s);
      grouped.set(key, list);
    }

    return html`
      ${[...grouped.entries()].map(
        ([groupName, items]) => html`
          <section class="group-section">
            <div class="group-heading">
              ${renderIcon("mdi:folder-outline", 15)}
              <span>${groupName} (${items.length})</span>
            </div>
            <div class="cards-grid">
              ${items.map(
                (sched) => html`
                  <cs-schedule-card
                    .schedule=${sched}
                    .permissions=${permissions}
                    .hass=${this.hass}
                    .nowIso=${this.snapshot?.now || ""}
                    @toggle-schedule=${this._onToggle}
                    @edit-schedule=${(e: CustomEvent<Schedule>) => {
                      this.editingSchedule = e.detail;
                      this.editorOpen = true;
                    }}
                    @run-schedule-now=${this._onRunNow}
                    @delete-schedule=${this._onDelete}
                  ></cs-schedule-card>
                `
              )}
            </div>
          </section>
        `
      )}
    `;
  }
}

if (!customElements.get(PANEL_TAG)) {
  customElements.define(PANEL_TAG, CustomSchedulesPanel);
}
