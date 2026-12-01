import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { SchedulesApi } from "../api";
import { sharedStyles } from "../styles/theme";
import type { ActionSpec, HomeAssistant } from "../types";
import {
  actionsMatch,
  buildDefaultActionForEntity,
  buildOppositeActions,
  formatPresetLabel,
  getClimatePresets,
  getEntityDomain,
  getPrimaryTargetEntity,
  hexToRgb,
  rgbToHex,
  summarizeAction,
} from "../utils/action-helpers";
import "./entity-picker";
import { renderIcon } from "./ha-icon-bridge";
import { formatError } from "../utils/error";

@customElement("cs-action-builder")
export class ActionBuilder extends LitElement {
  @property({ type: Array }) actions: ActionSpec[] = [];
  @property({ type: String }) title = "Actions";
  @property({ type: String }) subtitle = "";
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ attribute: false }) api?: SchedulesApi;
  @property({ type: Boolean }) disabled = false;
  @property({ type: Array }) oppositeSourceActions?: ActionSpec[];

  @state() private advancedOpen: Record<number, boolean> = {};
  @state() private testFeedback = "";
  @state() private noPresetNotice: Record<number, boolean> = {};
  private noPresetTimers = new Map<number, number>();

  static styles = [
    sharedStyles,
    css`
      .section {
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px 12px;
        background: var(--cs-bg);
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      .header-title-wrap {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .header-title-row {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .header-title {
        font-size: 13px;
        font-weight: 600;
      }
      .count-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 20px;
        height: 20px;
        padding: 0 6px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 600;
        background: var(--cs-surface);
        color: var(--cs-text-muted);
        border: 1px solid var(--cs-divider);
      }
      .header-subtitle {
        font-size: 11px;
        color: var(--cs-text-muted);
      }
      .header-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .action-item {
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px;
        margin-bottom: 8px;
      }
      .action-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      .controls-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 10px;
        align-items: start;
      }
      .control-box {
        background: var(--cs-bg);
        border: 1px solid var(--cs-divider);
        border-radius: 8px;
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .control-box-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .add-bar {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 8px;
        margin-top: 6px;
        align-items: center;
      }
      .range-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .range-row input[type="range"] {
        width: 100%;
      }
      .range-val {
        font-size: 12px;
        font-weight: 600;
        color: var(--cs-primary);
        background: color-mix(in srgb, var(--cs-primary) 12%, transparent);
        padding: 2px 7px;
        border-radius: 999px;
      }
      .toggle-label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 600;
        color: var(--cs-text-muted);
        cursor: pointer;
      }
      .control-box-disabled {
        opacity: 0.45;
      }
      .control-box-disabled .toggle-label {
        cursor: not-allowed;
      }
      .preset-notice {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 8px;
        border-radius: 6px;
        background: color-mix(in srgb, var(--cs-warning) 16%, transparent);
        border: 1px solid color-mix(in srgb, var(--cs-warning) 42%, transparent);
        color: var(--cs-warning);
        font-size: 11px;
        line-height: 1.35;
      }
      .feedback {
        font-size: 12px;
        margin-top: 6px;
        color: var(--cs-text-muted);
      }
      .btn-autofill-active {
        background: var(--cs-primary);
        color: #ffffff;
        border-color: var(--cs-primary);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--cs-primary) 28%, transparent);
      }
      .btn-autofill-active:hover:not(:disabled) {
        background: var(--cs-primary);
        filter: brightness(1.08);
      }
      @media (max-width: 520px) {
        .add-bar,
        .controls-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._clearNoPresetNotices();
  }

  private _clearNoPresetNotices(): void {
    for (const tid of this.noPresetTimers.values()) {
      window.clearTimeout(tid);
    }
    this.noPresetTimers.clear();
    this.noPresetNotice = {};
  }

  private _showNoPresetNotice(index: number): void {
    const existing = this.noPresetTimers.get(index);
    if (existing !== undefined) {
      window.clearTimeout(existing);
    }
    this.noPresetNotice = { ...this.noPresetNotice, [index]: true };
    const tid = window.setTimeout(() => {
      this.noPresetTimers.delete(index);
      const next = { ...this.noPresetNotice };
      delete next[index];
      this.noPresetNotice = next;
    }, 4000);
    this.noPresetTimers.set(index, tid);
  }

  private _emit(next: ActionSpec[]): void {
    this.dispatchEvent(
      new CustomEvent("actions-changed", {
        detail: next,
        bubbles: true,
        composed: true,
      })
    );
  }

  private _addEntityAction(entityId: string): void {
    if (!entityId) return;
    const built = buildDefaultActionForEntity(entityId);
    const newIdx = this.actions.length;
    if (!built.service) {
      this.advancedOpen = { ...this.advancedOpen, [newIdx]: true };
    }
    this._emit([...this.actions, built]);
  }

  private _addGenericAction(): void {
    const idx = this.actions.length;
    this.advancedOpen = { ...this.advancedOpen, [idx]: true };
    this._emit([
      ...this.actions,
      { service: "", target: {}, data: {} },
    ]);
  }

  private _toggleAutofillOpposites(
    expectedOpposites: ActionSpec[],
    isOppositesMatched: boolean
  ): void {
    this.advancedOpen = {};
    this._clearNoPresetNotices();
    if (isOppositesMatched) {
      this._emit([]);
      return;
    }
    this._emit(expectedOpposites);
  }

  private _updateAt(index: number, nextAction: ActionSpec): void {
    const copy = [...this.actions];
    copy[index] = nextAction;
    this._emit(copy);
  }

  private _removeAt(index: number): void {
    this.advancedOpen = {};
    this._clearNoPresetNotices();
    this._emit(this.actions.filter((_, i) => i !== index));
  }

  private _move(index: number, delta: number): void {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= this.actions.length) return;
    this.advancedOpen = {};
    this._clearNoPresetNotices();
    const copy = [...this.actions];
    const [item] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, item);
    this._emit(copy);
  }

  private async _runTest(): Promise<void> {
    if (!this.api || this.actions.length === 0) return;
    this.testFeedback = "Running actions...";
    try {
      const res = await this.api.testActions(this.actions);
      this.testFeedback = res.success
        ? "Actions executed successfully."
        : `Completed with error: ${res.error}`;
    } catch (err) {
      this.testFeedback = `Error: ${formatError(err)}`;
    }
  }

  private _renderSmartControls(action: ActionSpec, index: number) {
    const entityId = getPrimaryTargetEntity(action);
    const domain = getEntityDomain(entityId) || action.service.split(".")[0];
    const isAdvanced = Boolean(this.advancedOpen[index]);

    if (isAdvanced || !action.service) {
      return this._renderGenericControls(action, index);
    }

    if (domain === "light") {
      const mode =
        action.service === "light.turn_off"
          ? "off"
          : action.service === "light.toggle"
            ? "toggle"
            : "on";
      const useBrightness =
        action.data.brightness_pct !== undefined || action.data.brightness !== undefined;
      const brightness =
        typeof action.data.brightness_pct === "number"
          ? action.data.brightness_pct
          : typeof action.data.brightness === "number"
            ? Math.round((action.data.brightness / 255) * 100)
            : 80;
      const kelvin =
        typeof action.data.color_temp_kelvin === "number"
          ? action.data.color_temp_kelvin
          : typeof action.data.kelvin === "number"
            ? action.data.kelvin
            : 2700;
      const useKelvin =
        action.data.color_temp_kelvin !== undefined || action.data.kelvin !== undefined;
      const useRgb = Array.isArray(action.data.rgb_color);

      return html`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">State</label>
            <select
              class="select"
              .value=${mode}
              ?disabled=${this.disabled}
              @change=${(e: Event) => {
                const m = (e.target as HTMLSelectElement).value;
                if (m === "off") {
                  this._updateAt(index, {
                    ...action,
                    service: "light.turn_off",
                    data: {},
                  });
                } else if (m === "toggle") {
                  this._updateAt(index, {
                    ...action,
                    service: "light.toggle",
                    data: {},
                  });
                } else {
                  this._updateAt(index, {
                    ...action,
                    service: "light.turn_on",
                    data: {},
                  });
                }
              }}
            >
              <option value="on" ?selected=${mode === "on"}>Turn On</option>
              <option value="off" ?selected=${mode === "off"}>Turn Off</option>
              <option value="toggle" ?selected=${mode === "toggle"}>Toggle</option>
            </select>
          </div>

          ${mode === "on"
            ? html`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="toggle-label">
                      <input
                        type="checkbox"
                        .checked=${useBrightness}
                        ?disabled=${this.disabled}
                        @change=${(e: Event) => {
                          const checked = (e.target as HTMLInputElement).checked;
                          const nextData: Record<string, unknown> = { ...action.data };
                          delete nextData.brightness;
                          if (checked) {
                            nextData.brightness_pct = brightness;
                          } else {
                            delete nextData.brightness_pct;
                          }
                          this._updateAt(index, { ...action, data: nextData });
                        }}
                      />
                      <span>Set Brightness</span>
                    </label>
                    ${useBrightness
                      ? html`<span class="range-val">${brightness}%</span>`
                      : ""}
                  </div>
                  ${useBrightness
                    ? html`
                        <div class="range-row">
                          <input
                            type="range"
                            min="1"
                            max="100"
                            .value=${String(brightness)}
                            ?disabled=${this.disabled}
                            @input=${(e: Event) => {
                              const pct = Number((e.target as HTMLInputElement).value);
                              const nextData: Record<string, unknown> = {
                                ...action.data,
                                brightness_pct: pct,
                              };
                              delete nextData.brightness;
                              this._updateAt(index, { ...action, data: nextData });
                            }}
                          />
                        </div>
                      `
                    : ""}
                </div>

                <div class="control-box">
                  <div class="control-box-head">
                    <label class="toggle-label">
                      <input
                        type="checkbox"
                        .checked=${useKelvin}
                        ?disabled=${this.disabled}
                        @change=${(e: Event) => {
                          const checked = (e.target as HTMLInputElement).checked;
                          const nextData: Record<string, unknown> = { ...action.data };
                          delete nextData.kelvin;
                          if (checked) {
                            delete nextData.rgb_color;
                            nextData.color_temp_kelvin = kelvin;
                          } else {
                            delete nextData.color_temp_kelvin;
                          }
                          this._updateAt(index, { ...action, data: nextData });
                        }}
                      />
                      <span>Color Temp</span>
                    </label>
                    ${useKelvin
                      ? html`<span class="range-val">${kelvin}K</span>`
                      : ""}
                  </div>
                  ${useKelvin
                    ? html`
                        <div class="range-row">
                          <input
                            type="range"
                            min="2000"
                            max="6500"
                            step="100"
                            .value=${String(kelvin)}
                            ?disabled=${this.disabled}
                            @input=${(e: Event) => {
                              const k = Number((e.target as HTMLInputElement).value);
                              const nextData: Record<string, unknown> = {
                                ...action.data,
                                color_temp_kelvin: k,
                              };
                              delete nextData.kelvin;
                              this._updateAt(index, { ...action, data: nextData });
                            }}
                          />
                        </div>
                      `
                    : ""}
                </div>

                <div class="control-box">
                  <div class="control-box-head">
                    <label class="toggle-label">
                      <input
                        type="checkbox"
                        .checked=${useRgb}
                        ?disabled=${this.disabled}
                        @change=${(e: Event) => {
                          const checked = (e.target as HTMLInputElement).checked;
                          const nextData: Record<string, unknown> = { ...action.data };
                          if (checked) {
                            delete nextData.color_temp_kelvin;
                            delete nextData.kelvin;
                            nextData.rgb_color = [255, 180, 90];
                          } else {
                            delete nextData.rgb_color;
                          }
                          this._updateAt(index, { ...action, data: nextData });
                        }}
                      />
                      <span>RGB Color</span>
                    </label>
                  </div>
                  ${useRgb
                    ? html`
                        <div class="range-row">
                          <input
                            type="color"
                            .value=${rgbToHex(action.data.rgb_color)}
                            ?disabled=${this.disabled}
                            @input=${(e: Event) => {
                              const hex = (e.target as HTMLInputElement).value;
                              this._updateAt(index, {
                                ...action,
                                data: { ...action.data, rgb_color: hexToRgb(hex) },
                              });
                            }}
                          />
                        </div>
                      `
                    : ""}
                </div>
              `
            : ""}
        </div>
      `;
    }

    if (domain === "cover") {
      const pos = typeof action.data.position === "number" ? action.data.position : 100;
      const validSvc = [
        "cover.open_cover",
        "cover.close_cover",
        "cover.set_cover_position",
      ].includes(action.service)
        ? action.service
        : "cover.open_cover";
      return html`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Cover Action</label>
            <select
              class="select"
              .value=${validSvc}
              ?disabled=${this.disabled}
              @change=${(e: Event) => {
                const svc = (e.target as HTMLSelectElement).value;
                this._updateAt(index, {
                  ...action,
                  service: svc,
                  data: svc === "cover.set_cover_position" ? { position: pos } : {},
                });
              }}
            >
              <option value="cover.open_cover" ?selected=${validSvc === "cover.open_cover"}>Open</option>
              <option value="cover.close_cover" ?selected=${validSvc === "cover.close_cover"}>Close</option>
              <option value="cover.set_cover_position" ?selected=${validSvc === "cover.set_cover_position"}>Set Position %</option>
            </select>
          </div>
          ${validSvc === "cover.set_cover_position"
            ? html`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="field-label" style="margin:0;">Position</label>
                    <span class="range-val">${pos}%</span>
                  </div>
                  <div class="range-row">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(pos)}
                      ?disabled=${this.disabled}
                      @input=${(e: Event) =>
                        this._updateAt(index, {
                          ...action,
                          data: { position: Number((e.target as HTMLInputElement).value) },
                        })}
                    />
                  </div>
                </div>
              `
            : ""}
        </div>
      `;
    }

    if (domain === "climate") {
      const hvac = action.data.hvac_mode
        ? String(action.data.hvac_mode)
        : action.service === "climate.turn_off"
          ? "off"
          : "heat";
      const availablePresets = getClimatePresets(entityId, this.hass);
      const savedPreset =
        typeof action.data.preset_mode === "string" ? action.data.preset_mode : "";
      const usePreset =
        action.service === "climate.set_preset_mode" && Boolean(savedPreset);
      const useTemp =
        !usePreset &&
        action.service === "climate.set_temperature" &&
        typeof action.data.temperature === "number";
      const temp =
        typeof action.data.temperature === "number" ? action.data.temperature : 21;
      const presetOptions =
        savedPreset && !availablePresets.includes(savedPreset)
          ? [savedPreset, ...availablePresets]
          : availablePresets;
      const defaultPreset =
        presetOptions.find((p) => p.toLowerCase() !== "none") ||
        presetOptions[0] ||
        "";
      const activePreset = savedPreset || defaultPreset;

      return html`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">HVAC Mode</label>
            <select
              class="select"
              .value=${hvac}
              ?disabled=${this.disabled}
              @change=${(e: Event) => {
                const nextMode = (e.target as HTMLSelectElement).value;
                const cleanData: Record<string, unknown> = {
                  ...action.data,
                  hvac_mode: nextMode,
                };
                if (nextMode === "off") {
                  delete cleanData.temperature;
                  delete cleanData.preset_mode;
                  this._updateAt(index, {
                    ...action,
                    service: "climate.set_hvac_mode",
                    data: cleanData,
                  });
                } else if (usePreset) {
                  delete cleanData.temperature;
                  cleanData.preset_mode = activePreset;
                  this._updateAt(index, {
                    ...action,
                    service: "climate.set_preset_mode",
                    data: cleanData,
                  });
                } else if (hvac === "off" || useTemp) {
                  delete cleanData.preset_mode;
                  cleanData.temperature = temp;
                  this._updateAt(index, {
                    ...action,
                    service: "climate.set_temperature",
                    data: cleanData,
                  });
                } else {
                  delete cleanData.temperature;
                  delete cleanData.preset_mode;
                  this._updateAt(index, {
                    ...action,
                    service: "climate.set_hvac_mode",
                    data: cleanData,
                  });
                }
              }}
            >
              <option value="heat" ?selected=${hvac === "heat"}>Heat</option>
              <option value="cool" ?selected=${hvac === "cool"}>Cool</option>
              <option value="heat_cool" ?selected=${hvac === "heat_cool"}>Auto / Heat-Cool</option>
              <option value="off" ?selected=${hvac === "off"}>Off</option>
            </select>
          </div>
          <div class="control-box ${usePreset ? "control-box-disabled" : ""}">
            <div class="control-box-head">
              <label class="toggle-label">
                <input
                  type="checkbox"
                  .checked=${useTemp}
                  ?disabled=${this.disabled || usePreset}
                  @change=${(e: Event) => {
                    const checked = (e.target as HTMLInputElement).checked;
                    const nextData: Record<string, unknown> = {
                      ...action.data,
                      hvac_mode: hvac,
                    };
                    delete nextData.preset_mode;
                    if (checked) {
                      nextData.temperature = temp;
                      this._updateAt(index, {
                        ...action,
                        service: "climate.set_temperature",
                        data: nextData,
                      });
                    } else {
                      delete nextData.temperature;
                      this._updateAt(index, {
                        ...action,
                        service: "climate.set_hvac_mode",
                        data: nextData,
                      });
                    }
                  }}
                />
                <span>Set Temperature</span>
              </label>
            </div>
            ${useTemp
              ? html`
                  <input
                    class="input"
                    type="number"
                    step="0.5"
                    .value=${String(temp)}
                    ?disabled=${this.disabled || usePreset}
                    @change=${(e: Event) =>
                      this._updateAt(index, {
                        ...action,
                        service: "climate.set_temperature",
                        data: {
                          ...action.data,
                          hvac_mode: hvac,
                          temperature: Number((e.target as HTMLInputElement).value),
                        },
                      })}
                  />
                `
              : ""}
          </div>
          <div class="control-box ${useTemp ? "control-box-disabled" : ""}">
            <div class="control-box-head">
              <label class="toggle-label">
                <input
                  type="checkbox"
                  .checked=${usePreset}
                  ?disabled=${this.disabled || useTemp}
                  @change=${(e: Event) => {
                    const input = e.target as HTMLInputElement;
                    const checked = input.checked;
                    if (checked && presetOptions.length === 0) {
                      input.checked = false;
                      this._showNoPresetNotice(index);
                      return;
                    }
                    const nextData: Record<string, unknown> = {
                      ...action.data,
                      hvac_mode: hvac,
                    };
                    delete nextData.temperature;
                    if (checked) {
                      nextData.preset_mode = activePreset;
                      this._updateAt(index, {
                        ...action,
                        service: "climate.set_preset_mode",
                        data: nextData,
                      });
                    } else {
                      delete nextData.preset_mode;
                      this._updateAt(index, {
                        ...action,
                        service: "climate.set_hvac_mode",
                        data: nextData,
                      });
                    }
                  }}
                />
                <span>Set Preset</span>
              </label>
            </div>
            ${this.noPresetNotice[index]
              ? html`
                  <div class="preset-notice" role="status">
                    ${renderIcon("mdi:alert-circle-outline", 14)}
                    <span>This thermostat has no available presets.</span>
                  </div>
                `
              : ""}
            ${usePreset && presetOptions.length > 0
              ? html`
                  <select
                    class="select"
                    .value=${activePreset}
                    ?disabled=${this.disabled || useTemp}
                    @change=${(e: Event) => {
                      const nextPreset = (e.target as HTMLSelectElement).value;
                      const nextData: Record<string, unknown> = {
                        ...action.data,
                        hvac_mode: hvac,
                        preset_mode: nextPreset,
                      };
                      delete nextData.temperature;
                      this._updateAt(index, {
                        ...action,
                        service: "climate.set_preset_mode",
                        data: nextData,
                      });
                    }}
                  >
                    ${presetOptions.map(
                      (p) => html`
                        <option value=${p} ?selected=${activePreset === p}>
                          ${formatPresetLabel(p)}
                        </option>
                      `
                    )}
                  </select>
                `
              : ""}
          </div>
        </div>
      `;
    }

    if (domain === "fan") {
      const validSvc = ["fan.turn_on", "fan.turn_off", "fan.set_percentage"].includes(
        action.service
      )
        ? action.service
        : "fan.turn_on";
      const pct = typeof action.data.percentage === "number" ? action.data.percentage : 50;
      return html`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Fan Action</label>
            <select
              class="select"
              .value=${validSvc}
              ?disabled=${this.disabled}
              @change=${(e: Event) => {
                const svc = (e.target as HTMLSelectElement).value;
                this._updateAt(index, {
                  ...action,
                  service: svc,
                  data: svc === "fan.set_percentage" ? { percentage: pct } : {},
                });
              }}
            >
              <option value="fan.turn_on" ?selected=${validSvc === "fan.turn_on"}>Turn On</option>
              <option value="fan.turn_off" ?selected=${validSvc === "fan.turn_off"}>Turn Off</option>
              <option value="fan.set_percentage" ?selected=${validSvc === "fan.set_percentage"}>Set Speed %</option>
            </select>
          </div>
          ${validSvc === "fan.set_percentage"
            ? html`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="field-label" style="margin:0;">Speed</label>
                    <span class="range-val">${pct}%</span>
                  </div>
                  <div class="range-row">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(pct)}
                      ?disabled=${this.disabled}
                      @input=${(e: Event) =>
                        this._updateAt(index, {
                          ...action,
                          data: { percentage: Number((e.target as HTMLInputElement).value) },
                        })}
                    />
                  </div>
                </div>
              `
            : ""}
        </div>
      `;
    }

    if (domain === "media_player") {
      const validSvc = [
        "media_player.turn_on",
        "media_player.turn_off",
        "media_player.media_play",
        "media_player.media_pause",
        "media_player.volume_set",
      ].includes(action.service)
        ? action.service
        : "media_player.turn_on";
      const volPct = Math.round(Number(action.data.volume_level ?? 0.4) * 100);
      return html`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Media Action</label>
            <select
              class="select"
              .value=${validSvc}
              ?disabled=${this.disabled}
              @change=${(e: Event) => {
                const svc = (e.target as HTMLSelectElement).value;
                this._updateAt(index, {
                  ...action,
                  service: svc,
                  data: svc === "media_player.volume_set" ? { volume_level: 0.4 } : {},
                });
              }}
            >
              <option value="media_player.turn_on" ?selected=${validSvc === "media_player.turn_on"}>Turn On</option>
              <option value="media_player.turn_off" ?selected=${validSvc === "media_player.turn_off"}>Turn Off</option>
              <option value="media_player.media_play" ?selected=${validSvc === "media_player.media_play"}>Play</option>
              <option value="media_player.media_pause" ?selected=${validSvc === "media_player.media_pause"}>Pause</option>
              <option value="media_player.volume_set" ?selected=${validSvc === "media_player.volume_set"}>Set Volume</option>
            </select>
          </div>
          ${validSvc === "media_player.volume_set"
            ? html`
                <div class="control-box">
                  <div class="control-box-head">
                    <label class="field-label" style="margin:0;">Volume</label>
                    <span class="range-val">${volPct}%</span>
                  </div>
                  <div class="range-row">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      .value=${String(volPct)}
                      ?disabled=${this.disabled}
                      @input=${(e: Event) =>
                        this._updateAt(index, {
                          ...action,
                          data: {
                            volume_level: Number((e.target as HTMLInputElement).value) / 100,
                          },
                        })}
                    />
                  </div>
                </div>
              `
            : ""}
        </div>
      `;
    }

    if (domain === "lock") {
      const validSvc = action.service === "lock.unlock" ? "lock.unlock" : "lock.lock";
      return html`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Lock Action</label>
            <select
              class="select"
              .value=${validSvc}
              ?disabled=${this.disabled}
              @change=${(e: Event) =>
                this._updateAt(index, {
                  ...action,
                  service: (e.target as HTMLSelectElement).value,
                })}
            >
              <option value="lock.lock" ?selected=${validSvc === "lock.lock"}>Lock</option>
              <option value="lock.unlock" ?selected=${validSvc === "lock.unlock"}>Unlock</option>
            </select>
          </div>
        </div>
      `;
    }

    if (domain === "scene" || domain === "script") {
      const svc = `${domain}.turn_on`;
      return html`
        <div class="controls-grid">
          <div class="control-box">
            <label class="field-label">Action</label>
            <select
              class="select"
              .value=${svc}
              ?disabled=${this.disabled}
              @change=${(e: Event) =>
                this._updateAt(index, {
                  ...action,
                  service: (e.target as HTMLSelectElement).value,
                })}
            >
              <option value=${svc} selected>
                ${domain === "scene" ? "Activate Scene" : "Run Script"}
              </option>
            </select>
          </div>
        </div>
      `;
    }

    const baseDomain = domain || "homeassistant";
    const opts = [
      { value: `${baseDomain}.turn_on`, label: "Turn On" },
      { value: `${baseDomain}.turn_off`, label: "Turn Off" },
      { value: `${baseDomain}.toggle`, label: "Toggle" },
    ];
    const isKnown = opts.some((o) => o.value === action.service);
    if (!isKnown) {
      return this._renderGenericControls(action, index);
    }

    return html`
      <div class="controls-grid">
        <div class="control-box">
          <label class="field-label">Action</label>
          <select
            class="select"
            .value=${action.service}
            ?disabled=${this.disabled}
            @change=${(e: Event) =>
              this._updateAt(index, {
                ...action,
                service: (e.target as HTMLSelectElement).value,
              })}
          >
            ${opts.map(
              (o) =>
                html`<option value=${o.value} ?selected=${action.service === o.value}>
                  ${o.label}
                </option>`
            )}
          </select>
        </div>
      </div>
    `;
  }

  private _renderGenericControls(action: ActionSpec, index: number) {
    return html`
      <div class="controls-grid">
        <div>
          <label class="field-label">Service (domain.service)</label>
          <input
            class="input"
            placeholder="e.g. notify.mobile_app"
            .value=${action.service}
            ?disabled=${this.disabled}
            @change=${(e: Event) =>
              this._updateAt(index, {
                ...action,
                service: (e.target as HTMLInputElement).value.trim(),
              })}
          />
        </div>
        <div>
          <label class="field-label">Target Entity ID</label>
          <input
            class="input"
            placeholder="optional entity_id"
            .value=${getPrimaryTargetEntity(action)}
            ?disabled=${this.disabled}
            @change=${(e: Event) => {
              const val = (e.target as HTMLInputElement).value.trim();
              this._updateAt(index, {
                ...action,
                target: val ? { entity_id: val } : {},
              });
            }}
          />
        </div>
      </div>
      <div style="margin-top:8px;">
        <label class="field-label">Service Data (JSON)</label>
        <textarea
          class="textarea"
          rows="2"
          .value=${JSON.stringify(action.data || {})}
          ?disabled=${this.disabled}
          @change=${(e: Event) => {
            try {
              const parsed = JSON.parse((e.target as HTMLTextAreaElement).value || "{}");
              this._updateAt(index, { ...action, data: parsed });
            } catch {
              // ignore invalid JSON while editing
            }
          }}
        ></textarea>
      </div>
    `;
  }

  render() {
    const canAutofill =
      !this.disabled &&
      Array.isArray(this.oppositeSourceActions) &&
      this.oppositeSourceActions.length > 0;
    const expectedOpposites = canAutofill
      ? buildOppositeActions(this.oppositeSourceActions!).actions
      : [];
    const isOppositesMatched =
      expectedOpposites.length > 0 && actionsMatch(this.actions, expectedOpposites);

    return html`
      <div class="section">
        <div class="header">
          <div class="header-title-wrap">
            <div class="header-title-row">
              <span class="header-title">${this.title}</span>
              <span class="count-badge">${this.actions.length}</span>
            </div>
            ${this.subtitle
              ? html`<span class="header-subtitle">${this.subtitle}</span>`
              : ""}
          </div>
          <div class="header-actions">
            ${expectedOpposites.length > 0 && !this.disabled
              ? html`
                  <button
                    type="button"
                    class="btn btn-sm ${isOppositesMatched ? "btn-autofill-active" : ""}"
                    aria-pressed=${isOppositesMatched ? "true" : "false"}
                    title=${isOppositesMatched
                      ? "Clear auto-filled opposite actions"
                      : "Fill with the opposite of Start Actions"}
                    @click=${() => this._toggleAutofillOpposites(expectedOpposites, isOppositesMatched)}
                  >
                    ${renderIcon("mdi:auto-fix", 14)} Auto-fill Opposites
                  </button>
                `
              : ""}
            ${this.actions.length > 0 && this.api && !this.disabled
              ? html`
                  <button type="button" class="btn btn-sm" @click=${this._runTest}>
                    ${renderIcon("mdi:play", 14)} Test Now
                  </button>
                `
              : ""}
          </div>
        </div>

        ${this.actions.map(
          (action, idx) => html`
            <div class="action-item">
              <div class="action-top">
                <strong style="font-size:13px;">${summarizeAction(action, this.hass)}</strong>
                <div style="display:flex; gap:4px;">
                  <button
                    type="button"
                    class="btn btn-sm"
                    @click=${() =>
                      (this.advancedOpen = {
                        ...this.advancedOpen,
                        [idx]: !this.advancedOpen[idx],
                      })}
                  >
                    ${this.advancedOpen[idx] ? "Smart UI" : "Raw"}
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm"
                    title="Move up"
                    ?disabled=${this.disabled || idx === 0}
                    @click=${() => this._move(idx, -1)}
                  >
                    ${renderIcon("mdi:chevron-up", 14)}
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm"
                    title="Move down"
                    ?disabled=${this.disabled || idx === this.actions.length - 1}
                    @click=${() => this._move(idx, 1)}
                  >
                    ${renderIcon("mdi:chevron-down", 14)}
                  </button>
                  <button
                    type="button"
                    class="btn btn-icon btn-sm btn-danger"
                    title="Remove action"
                    ?disabled=${this.disabled}
                    @click=${() => this._removeAt(idx)}
                  >
                    ${renderIcon("mdi:delete", 14)}
                  </button>
                </div>
              </div>
              ${this._renderSmartControls(action, idx)}
            </div>
          `
        )}

        ${!this.disabled
          ? html`
              <div class="add-bar">
                <cs-entity-picker
                  .hass=${this.hass}
                  .clearOnSelect=${true}
                  placeholder="Search entity by name or ID to add..."
                  @entity-selected=${(e: CustomEvent<string>) =>
                    this._addEntityAction(e.detail)}
                ></cs-entity-picker>

                <button
                  type="button"
                  class="btn btn-sm"
                  @click=${this._addGenericAction}
                >
                  + Any Service
                </button>
              </div>
            `
          : ""}
        ${this.testFeedback
          ? html`<div class="feedback">${this.testFeedback}</div>`
          : ""}
      </div>
    `;
  }
}
