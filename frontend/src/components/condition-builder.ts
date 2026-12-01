import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { sharedStyles } from "../styles/theme";
import type { ConditionSpec, ConditionType, HomeAssistant } from "../types";
import {
  formatPresetLabel,
  getClimatePresets,
  getEntityDomain,
  hexToRgb,
  rgbToHex,
} from "../utils/action-helpers";
import {
  getDefaultStateForEntity,
  getStateOptionsForEntity,
  summarizeCondition,
} from "../utils/condition-helpers";
import "./entity-picker";
import { renderIcon } from "./ha-icon-bridge";

@customElement("cs-condition-builder")
export class ConditionBuilder extends LitElement {
  @property({ type: Array }) conditions: ConditionSpec[] = [];
  @property({ type: String }) mode: "all" | "any" = "all";
  @property({ type: Boolean }) affectsBinarySensor = false;
  @property({ type: String }) title = "Conditions";
  @property({ type: String }) subtitle = "";
  @property({ type: Boolean }) showBinarySensorOption = true;
  @property({ type: Boolean }) collapsible = false;
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ type: Boolean }) disabled = false;

  @state() private rawOpen: Record<number, boolean> = {};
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
      .top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .title-wrap {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .title-row {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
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
      .subtitle {
        font-size: 11px;
        color: var(--cs-text-muted);
      }
      .cond-card {
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        padding: 10px;
        margin-top: 8px;
      }
      .cond-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      .cond-top-controls {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 8px;
        margin-top: 8px;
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
      .toggle-label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 600;
        color: var(--cs-text-muted);
        cursor: pointer;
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
      .checkbox-row {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        margin-top: 10px;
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
      @media (max-width: 520px) {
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

  private _emit(
    conditions: ConditionSpec[],
    mode: "all" | "any" = this.mode,
    affectsBinarySensor = this.affectsBinarySensor
  ): void {
    this.dispatchEvent(
      new CustomEvent("conditions-changed", {
        detail: { conditions, mode, affectsBinarySensor },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _addCondition(): void {
    const entityIds = Object.keys(this.hass?.states || {}).sort();
    const firstEntity =
      entityIds.find((id) => getStateOptionsForEntity(id, this.hass) !== null) ||
      entityIds[0] ||
      "person.alex";
    this._emit([
      ...this.conditions,
      {
        type: "state",
        entity_id: firstEntity,
        state: getDefaultStateForEntity(firstEntity, this.hass),
        not_state: null,
        attribute: null,
        attributes: {},
        above: null,
        below: null,
        zone: null,
        sun_state: null,
      },
    ]);
  }

  private _update(index: number, patch: Partial<ConditionSpec>): void {
    const next = this.conditions.map((c, i) => (i === index ? { ...c, ...patch } : c));
    this._emit(next);
  }

  private _remove(index: number): void {
    this.rawOpen = {};
    this._clearNoPresetNotices();
    this._emit(this.conditions.filter((_, i) => i !== index));
  }

  private _renderAttributeControls(cond: ConditionSpec, index: number) {
    const domain = getEntityDomain(cond.entity_id || undefined);
    const attrs = cond.attributes || {};
    const stateVal = cond.state || "";

    if (domain === "light" && stateVal === "on") {
      const useBrightness = typeof attrs.brightness_pct === "number";
      const brightness = useBrightness ? Number(attrs.brightness_pct) : 80;
      const useKelvin =
        typeof attrs.color_temp_kelvin === "number" || typeof attrs.kelvin === "number";
      const kelvin =
        typeof attrs.color_temp_kelvin === "number"
          ? attrs.color_temp_kelvin
          : typeof attrs.kelvin === "number"
            ? attrs.kelvin
            : 2700;
      const useRgb = Array.isArray(attrs.rgb_color);

      return html`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${useBrightness}
                ?disabled=${this.disabled}
                @change=${(e: Event) => {
                  const checked = (e.target as HTMLInputElement).checked;
                  const nextAttrs: Record<string, unknown> = { ...attrs };
                  if (checked) {
                    nextAttrs.brightness_pct = brightness;
                  } else {
                    delete nextAttrs.brightness_pct;
                  }
                  this._update(index, { attributes: nextAttrs });
                }}
              />
              <span>Brightness</span>
            </label>
            ${useBrightness ? html`<span class="range-val">${brightness}%</span>` : ""}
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
                    @input=${(e: Event) =>
                      this._update(index, {
                        attributes: {
                          ...attrs,
                          brightness_pct: Number((e.target as HTMLInputElement).value),
                        },
                      })}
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
                  const nextAttrs: Record<string, unknown> = { ...attrs };
                  delete nextAttrs.kelvin;
                  if (checked) {
                    delete nextAttrs.rgb_color;
                    nextAttrs.color_temp_kelvin = kelvin;
                  } else {
                    delete nextAttrs.color_temp_kelvin;
                  }
                  this._update(index, { attributes: nextAttrs });
                }}
              />
              <span>Color Temp</span>
            </label>
            ${useKelvin ? html`<span class="range-val">${kelvin}K</span>` : ""}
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
                      const nextAttrs: Record<string, unknown> = {
                        ...attrs,
                        color_temp_kelvin: Number((e.target as HTMLInputElement).value),
                      };
                      delete nextAttrs.kelvin;
                      this._update(index, { attributes: nextAttrs });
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
                  const nextAttrs: Record<string, unknown> = { ...attrs };
                  if (checked) {
                    delete nextAttrs.color_temp_kelvin;
                    delete nextAttrs.kelvin;
                    nextAttrs.rgb_color = [255, 180, 90];
                  } else {
                    delete nextAttrs.rgb_color;
                  }
                  this._update(index, { attributes: nextAttrs });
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
                    .value=${rgbToHex(attrs.rgb_color)}
                    ?disabled=${this.disabled}
                    @input=${(e: Event) =>
                      this._update(index, {
                        attributes: {
                          ...attrs,
                          rgb_color: hexToRgb((e.target as HTMLInputElement).value),
                        },
                      })}
                  />
                </div>
              `
            : ""}
        </div>
      `;
    }

    if (domain === "cover" && stateVal === "open") {
      const usePosition =
        typeof attrs.current_position === "number" || typeof attrs.position === "number";
      const pos =
        typeof attrs.current_position === "number"
          ? attrs.current_position
          : typeof attrs.position === "number"
            ? attrs.position
            : 100;
      return html`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${usePosition}
                ?disabled=${this.disabled}
                @change=${(e: Event) => {
                  const checked = (e.target as HTMLInputElement).checked;
                  const nextAttrs: Record<string, unknown> = { ...attrs };
                  delete nextAttrs.position;
                  if (checked) {
                    nextAttrs.current_position = pos;
                  } else {
                    delete nextAttrs.current_position;
                  }
                  this._update(index, { attributes: nextAttrs });
                }}
              />
              <span>Position</span>
            </label>
            ${usePosition ? html`<span class="range-val">${pos}%</span>` : ""}
          </div>
          ${usePosition
            ? html`
                <div class="range-row">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    .value=${String(pos)}
                    ?disabled=${this.disabled}
                    @input=${(e: Event) => {
                      const nextAttrs: Record<string, unknown> = {
                        ...attrs,
                        current_position: Number((e.target as HTMLInputElement).value),
                      };
                      delete nextAttrs.position;
                      this._update(index, { attributes: nextAttrs });
                    }}
                  />
                </div>
              `
            : ""}
        </div>
      `;
    }

    if (domain === "climate") {
      const useTemp = typeof attrs.temperature === "number";
      const temp = useTemp ? Number(attrs.temperature) : 21;
      const availablePresets = getClimatePresets(cond.entity_id, this.hass);
      const savedPreset =
        typeof attrs.preset_mode === "string" ? attrs.preset_mode : "";
      const usePreset = Boolean(savedPreset);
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
        ${stateVal !== "off"
          ? html`
              <div class="control-box">
                <div class="control-box-head">
                  <label class="toggle-label">
                    <input
                      type="checkbox"
                      .checked=${useTemp}
                      ?disabled=${this.disabled}
                      @change=${(e: Event) => {
                        const checked = (e.target as HTMLInputElement).checked;
                        const nextAttrs: Record<string, unknown> = { ...attrs };
                        if (checked) {
                          nextAttrs.temperature = temp;
                        } else {
                          delete nextAttrs.temperature;
                        }
                        this._update(index, { attributes: nextAttrs });
                      }}
                    />
                    <span>Target Temp</span>
                  </label>
                </div>
                ${useTemp
                  ? html`
                      <input
                        class="input"
                        type="number"
                        step="0.5"
                        .value=${String(temp)}
                        ?disabled=${this.disabled}
                        @change=${(e: Event) =>
                          this._update(index, {
                            attributes: {
                              ...attrs,
                              temperature: Number((e.target as HTMLInputElement).value),
                            },
                          })}
                      />
                    `
                  : ""}
              </div>
            `
          : ""}
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${usePreset}
                ?disabled=${this.disabled}
                @change=${(e: Event) => {
                  const input = e.target as HTMLInputElement;
                  const checked = input.checked;
                  if (checked && presetOptions.length === 0) {
                    input.checked = false;
                    this._showNoPresetNotice(index);
                    return;
                  }
                  const nextAttrs: Record<string, unknown> = { ...attrs };
                  if (checked) {
                    nextAttrs.preset_mode = activePreset;
                  } else {
                    delete nextAttrs.preset_mode;
                  }
                  this._update(index, { attributes: nextAttrs });
                }}
              />
              <span>Preset</span>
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
                  ?disabled=${this.disabled}
                  @change=${(e: Event) =>
                    this._update(index, {
                      attributes: {
                        ...attrs,
                        preset_mode: (e.target as HTMLSelectElement).value,
                      },
                    })}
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
      `;
    }

    if (domain === "fan" && stateVal === "on") {
      const usePct = typeof attrs.percentage === "number";
      const pct = usePct ? Number(attrs.percentage) : 50;
      return html`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${usePct}
                ?disabled=${this.disabled}
                @change=${(e: Event) => {
                  const checked = (e.target as HTMLInputElement).checked;
                  const nextAttrs: Record<string, unknown> = { ...attrs };
                  if (checked) {
                    nextAttrs.percentage = pct;
                  } else {
                    delete nextAttrs.percentage;
                  }
                  this._update(index, { attributes: nextAttrs });
                }}
              />
              <span>Speed</span>
            </label>
            ${usePct ? html`<span class="range-val">${pct}%</span>` : ""}
          </div>
          ${usePct
            ? html`
                <div class="range-row">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    .value=${String(pct)}
                    ?disabled=${this.disabled}
                    @input=${(e: Event) =>
                      this._update(index, {
                        attributes: {
                          ...attrs,
                          percentage: Number((e.target as HTMLInputElement).value),
                        },
                      })}
                  />
                </div>
              `
            : ""}
        </div>
      `;
    }

    if (domain === "media_player" && stateVal !== "off") {
      const useVol = typeof attrs.volume_level === "number";
      const volPct = Math.round(Number(useVol ? attrs.volume_level : 0.4) * 100);
      return html`
        <div class="control-box">
          <div class="control-box-head">
            <label class="toggle-label">
              <input
                type="checkbox"
                .checked=${useVol}
                ?disabled=${this.disabled}
                @change=${(e: Event) => {
                  const checked = (e.target as HTMLInputElement).checked;
                  const nextAttrs: Record<string, unknown> = { ...attrs };
                  if (checked) {
                    nextAttrs.volume_level = volPct / 100;
                  } else {
                    delete nextAttrs.volume_level;
                  }
                  this._update(index, { attributes: nextAttrs });
                }}
              />
              <span>Volume</span>
            </label>
            ${useVol ? html`<span class="range-val">${volPct}%</span>` : ""}
          </div>
          ${useVol
            ? html`
                <div class="range-row">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    .value=${String(volPct)}
                    ?disabled=${this.disabled}
                    @input=${(e: Event) =>
                      this._update(index, {
                        attributes: {
                          ...attrs,
                          volume_level: Number((e.target as HTMLInputElement).value) / 100,
                        },
                      })}
                  />
                </div>
              `
            : ""}
        </div>
      `;
    }

    return "";
  }

  private _renderRawStateControls(cond: ConditionSpec, index: number) {
    return html`
      <div class="controls-grid">
        <div>
          <label class="field-label">Entity ID</label>
          <input
            class="input"
            placeholder="e.g. light.living_room_lamp"
            .value=${cond.entity_id || ""}
            ?disabled=${this.disabled}
            @change=${(e: Event) =>
              this._update(index, {
                entity_id: (e.target as HTMLInputElement).value.trim() || null,
              })}
          />
        </div>
        <div>
          <label class="field-label">Required State</label>
          <input
            class="input"
            placeholder="e.g. on, home, heat"
            .value=${cond.state || ""}
            ?disabled=${this.disabled}
            @change=${(e: Event) =>
              this._update(index, {
                state: (e.target as HTMLInputElement).value || null,
              })}
          />
        </div>
        <div>
          <label class="field-label">Must NOT Be State</label>
          <input
            class="input"
            placeholder="optional"
            .value=${cond.not_state || ""}
            ?disabled=${this.disabled}
            @change=${(e: Event) =>
              this._update(index, {
                not_state: (e.target as HTMLInputElement).value || null,
              })}
          />
        </div>
        <div>
          <label class="field-label">Attribute Name</label>
          <input
            class="input"
            placeholder="optional single attribute"
            .value=${cond.attribute || ""}
            ?disabled=${this.disabled}
            @change=${(e: Event) =>
              this._update(index, {
                attribute: (e.target as HTMLInputElement).value.trim() || null,
              })}
          />
        </div>
      </div>
      <div style="margin-top:8px;">
        <label class="field-label">Required Attributes (JSON)</label>
        <textarea
          class="textarea"
          rows="2"
          .value=${JSON.stringify(cond.attributes || {})}
          ?disabled=${this.disabled}
          @change=${(e: Event) => {
            try {
              const parsed = JSON.parse((e.target as HTMLTextAreaElement).value || "{}");
              if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                this._update(index, { attributes: parsed });
              }
            } catch {
              // ignore invalid JSON while editing
            }
          }}
        ></textarea>
      </div>
    `;
  }

  render() {
    const entityIds = Object.keys(this.hass?.states || {}).sort();
    const zones = entityIds.filter((id) => id.startsWith("zone."));

    return html`
      <div class="section">
        <div class="top-bar">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <div class="title-wrap">
              <div class="title-row">
                <strong style="font-size:13px;">${this.title}</strong>
                <span class="count-badge">${this.conditions.length}</span>
              </div>
              ${this.subtitle
                ? html`<span class="subtitle">${this.subtitle}</span>`
                : ""}
            </div>
            ${this.conditions.length > 1
              ? html`
                  <select
                    class="select"
                    style="width:auto; padding:4px 8px;"
                    .value=${this.mode}
                    ?disabled=${this.disabled}
                    @change=${(e: Event) =>
                      this._emit(
                        this.conditions,
                        (e.target as HTMLSelectElement).value as "all" | "any"
                      )}
                  >
                    <option value="all" ?selected=${this.mode === "all"}>Match ALL (AND)</option>
                    <option value="any" ?selected=${this.mode === "any"}>Match ANY (OR)</option>
                  </select>
                `
              : ""}
          </div>
          ${!this.disabled
            ? html`
                <button type="button" class="btn btn-sm" @click=${this._addCondition}>
                  ${renderIcon("mdi:plus", 14)} Add Condition
                </button>
              `
            : ""}
        </div>

        ${this.conditions.length === 0 && !this.collapsible
          ? html`<div style="font-size:12px; color:var(--cs-text-muted); margin-top:8px;">
              No conditions set — actions always run at scheduled times.
            </div>`
          : ""}

        ${this.conditions.map((cond, idx) => {
          const stateOptions =
            cond.type === "state"
              ? getStateOptionsForEntity(cond.entity_id, this.hass)
              : null;
          const canUseSmart =
            stateOptions !== null &&
            !cond.not_state &&
            !cond.attribute &&
            (!cond.state || stateOptions.some((o) => o.value === cond.state));
          const isRaw = Boolean(this.rawOpen[idx]) || !canUseSmart;
          const selectedState =
            cond.state && stateOptions?.some((o) => o.value === cond.state)
              ? cond.state
              : stateOptions?.[0]?.value || "";

          return html`
            <div class="cond-card">
              <div class="cond-top">
                <strong style="font-size:13px;">${summarizeCondition(cond, this.hass)}</strong>
                <div class="cond-top-controls">
                  <select
                    class="select"
                    style="width:auto;"
                    .value=${cond.type}
                    ?disabled=${this.disabled}
                    @change=${(e: Event) => {
                      const nextType = (e.target as HTMLSelectElement).value as ConditionType;
                      if (nextType === "sun") {
                        this._update(idx, {
                          type: nextType,
                          sun_state: cond.sun_state || "below_horizon",
                        });
                      } else if (nextType === "zone") {
                        this._update(idx, {
                          type: nextType,
                          zone: cond.zone || "home",
                        });
                      } else if (nextType === "state") {
                        this._update(idx, {
                          type: nextType,
                          state:
                            cond.state ||
                            getDefaultStateForEntity(cond.entity_id, this.hass),
                        });
                      } else {
                        this._update(idx, { type: nextType });
                      }
                    }}
                  >
                    <option value="state" ?selected=${cond.type === "state"}>Entity State</option>
                    <option value="numeric_state" ?selected=${cond.type === "numeric_state"}>Numeric Threshold</option>
                    <option value="zone" ?selected=${cond.type === "zone"}>Person / Zone</option>
                    <option value="sun" ?selected=${cond.type === "sun"}>Sun Elevation</option>
                  </select>

                  ${cond.type === "state" && stateOptions !== null && !this.disabled
                    ? html`
                        <button
                          type="button"
                          class="btn btn-sm"
                          @click=${() => {
                            if (isRaw) {
                              this.rawOpen = { ...this.rawOpen, [idx]: false };
                              const nextState =
                                cond.state &&
                                stateOptions.some((o) => o.value === cond.state)
                                  ? cond.state
                                  : stateOptions[0].value;
                              this._update(idx, {
                                not_state: null,
                                attribute: null,
                                state: nextState,
                              });
                            } else {
                              this.rawOpen = { ...this.rawOpen, [idx]: true };
                            }
                          }}
                        >
                          ${isRaw ? "Smart UI" : "Raw"}
                        </button>
                      `
                    : ""}

                  <button
                    type="button"
                    class="btn btn-icon btn-sm btn-danger"
                    title="Remove condition"
                    ?disabled=${this.disabled}
                    @click=${() => this._remove(idx)}
                  >
                    ${renderIcon("mdi:delete", 14)}
                  </button>
                </div>
              </div>

              ${cond.type === "state"
                ? isRaw
                  ? this._renderRawStateControls(cond, idx)
                  : html`
                      <div style="margin-bottom:8px;">
                        <label class="field-label">Entity</label>
                        <cs-entity-picker
                          .hass=${this.hass}
                          .value=${cond.entity_id || ""}
                          .clearOnSelect=${false}
                          .disabled=${this.disabled}
                          placeholder="Search entity..."
                          @entity-selected=${(e: CustomEvent<string>) => {
                            const nextId = e.detail;
                            this._clearNoPresetNotices();
                            const prevDomain = getEntityDomain(cond.entity_id || undefined);
                            const nextDomain = getEntityDomain(nextId);
                            const nextOpts = getStateOptionsForEntity(nextId, this.hass);
                            const stateValid =
                              Boolean(cond.state) &&
                              (!nextOpts || nextOpts.some((o) => o.value === cond.state));
                            if (prevDomain !== nextDomain || !stateValid) {
                              this._update(idx, {
                                entity_id: nextId,
                                state: getDefaultStateForEntity(nextId, this.hass),
                                attributes: {},
                                not_state: null,
                                attribute: null,
                              });
                            } else {
                              this._update(idx, { entity_id: nextId });
                            }
                          }}
                        ></cs-entity-picker>
                      </div>

                      <div class="controls-grid">
                        <div class="control-box">
                          <label class="field-label">Required State</label>
                          <select
                            class="select"
                            .value=${selectedState}
                            ?disabled=${this.disabled}
                            @change=${(e: Event) => {
                              const nextState = (e.target as HTMLSelectElement).value;
                              const clearAttrs =
                                nextState === "off" || nextState === "closed";
                              if (
                                clearAttrs &&
                                getEntityDomain(cond.entity_id || undefined) === "climate"
                              ) {
                                const nextAttrs: Record<string, unknown> = {
                                  ...(cond.attributes || {}),
                                };
                                delete nextAttrs.temperature;
                                this._update(idx, {
                                  state: nextState,
                                  attributes: nextAttrs,
                                });
                              } else {
                                this._update(idx, {
                                  state: nextState,
                                  ...(clearAttrs ? { attributes: {} } : {}),
                                });
                              }
                            }}
                          >
                            ${stateOptions!.map(
                              (opt) => html`
                                <option
                                  value=${opt.value}
                                  ?selected=${selectedState === opt.value}
                                >
                                  ${opt.label}
                                </option>
                              `
                            )}
                          </select>
                        </div>

                        ${this._renderAttributeControls(cond, idx)}
                      </div>
                    `
                : html`
                    <div class="grid">
                      ${cond.type !== "sun"
                        ? html`
                            <div>
                              <label class="field-label">Entity</label>
                              <cs-entity-picker
                                .hass=${this.hass}
                                .value=${cond.entity_id || ""}
                                .clearOnSelect=${false}
                                .disabled=${this.disabled}
                                placeholder="Search entity..."
                                @entity-selected=${(e: CustomEvent<string>) =>
                                  this._update(idx, { entity_id: e.detail })}
                              ></cs-entity-picker>
                            </div>
                          `
                        : ""}

                      ${cond.type === "numeric_state"
                        ? html`
                            <div>
                              <label class="field-label">Above</label>
                              <input
                                class="input"
                                type="number"
                                .value=${cond.above !== null ? String(cond.above) : ""}
                                ?disabled=${this.disabled}
                                @change=${(e: Event) => {
                                  const v = (e.target as HTMLInputElement).value;
                                  this._update(idx, { above: v === "" ? null : Number(v) });
                                }}
                              />
                            </div>
                            <div>
                              <label class="field-label">Below</label>
                              <input
                                class="input"
                                type="number"
                                .value=${cond.below !== null ? String(cond.below) : ""}
                                ?disabled=${this.disabled}
                                @change=${(e: Event) => {
                                  const v = (e.target as HTMLInputElement).value;
                                  this._update(idx, { below: v === "" ? null : Number(v) });
                                }}
                              />
                            </div>
                          `
                        : ""}

                      ${cond.type === "zone"
                        ? html`
                            <div>
                              <label class="field-label">Zone</label>
                              <select
                                class="select"
                                .value=${cond.zone || "home"}
                                ?disabled=${this.disabled}
                                @change=${(e: Event) =>
                                  this._update(idx, {
                                    zone: (e.target as HTMLSelectElement).value,
                                  })}
                              >
                                <option value="home" ?selected=${(cond.zone || "home") === "home"}>home</option>
                                <option value="not_home" ?selected=${cond.zone === "not_home"}>not_home</option>
                                ${zones.map(
                                  (z) =>
                                    html`<option value=${z} ?selected=${cond.zone === z}>${z}</option>`
                                )}
                              </select>
                            </div>
                          `
                        : ""}

                      ${cond.type === "sun"
                        ? html`
                            <div>
                              <label class="field-label">Sun State</label>
                              <select
                                class="select"
                                .value=${cond.sun_state || "below_horizon"}
                                ?disabled=${this.disabled}
                                @change=${(e: Event) =>
                                  this._update(idx, {
                                    sun_state: (e.target as HTMLSelectElement).value as
                                      | "above_horizon"
                                      | "below_horizon",
                                  })}
                              >
                                <option
                                  value="below_horizon"
                                  ?selected=${(cond.sun_state || "below_horizon") === "below_horizon"}
                                >
                                  Below Horizon (Night)
                                </option>
                                <option
                                  value="above_horizon"
                                  ?selected=${cond.sun_state === "above_horizon"}
                                >
                                  Above Horizon (Day)
                                </option>
                              </select>
                            </div>
                          `
                        : ""}
                    </div>
                  `}
            </div>
          `;
        })}

        ${this.showBinarySensorOption && this.conditions.length > 0
          ? html`
              <label class="checkbox-row">
                <input
                  type="checkbox"
                  .checked=${this.affectsBinarySensor}
                  ?disabled=${this.disabled}
                  @change=${(e: Event) =>
                    this._emit(
                      this.conditions,
                      this.mode,
                      (e.target as HTMLInputElement).checked
                    )}
                />
                <span>Also hold <code>binary_sensor</code> OFF when conditions aren't met</span>
              </label>
            `
          : ""}
      </div>
    `;
  }
}
