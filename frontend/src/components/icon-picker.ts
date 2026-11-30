import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { sharedStyles } from "../styles/theme";
import type { HomeAssistant } from "../types";
import { renderIcon } from "./ha-icon-bridge";

export const ICON_PRESETS: { icon: string; label: string }[] = [
  { icon: "mdi:calendar-clock", label: "Schedule" },
  { icon: "mdi:lightbulb", label: "Lightbulb" },
  { icon: "mdi:lamp", label: "Lamp" },
  { icon: "mdi:weather-sunset", label: "Sunset" },
  { icon: "mdi:weather-sunrise", label: "Sunrise" },
  { icon: "mdi:weather-night", label: "Night" },
  { icon: "mdi:home-automation", label: "Home" },
  { icon: "mdi:thermostat", label: "Climate" },
  { icon: "mdi:blinds", label: "Blinds" },
  { icon: "mdi:fan", label: "Fan" },
  { icon: "mdi:power-plug", label: "Plug" },
  { icon: "mdi:shield-home", label: "Security" },
  { icon: "mdi:television", label: "TV" },
  { icon: "mdi:speaker", label: "Speaker" },
  { icon: "mdi:door", label: "Door" },
  { icon: "mdi:garage", label: "Garage" },
  { icon: "mdi:coffee", label: "Coffee" },
  { icon: "mdi:bed", label: "Bedtime" },
];

const CUSTOM_ICON_RE = /^[a-z0-9_-]+:[a-z0-9_-]+$/i;

@customElement("cs-icon-picker")
export class IconPicker extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ type: String }) value = "mdi:calendar-clock";
  @property({ type: Boolean }) disabled = false;

  @state() private open = false;
  @state() private search = "";
  @state() private haPickerReady =
    typeof customElements !== "undefined" && Boolean(customElements.get("ha-icon-picker"));

  static styles = [
    sharedStyles,
    css`
      :host {
        position: relative;
        display: block;
      }
      ha-icon-picker {
        display: block;
        width: 100%;
      }
      .trigger {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 8px;
        border: 1px solid var(--cs-divider);
        background: var(--cs-bg);
        color: var(--cs-text);
        font-family: inherit;
        font-size: 13px;
        cursor: pointer;
        text-align: left;
        touch-action: manipulation;
      }
      .trigger:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .trigger-main {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .trigger-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .popover {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        right: 0;
        min-width: 240px;
        z-index: 40;
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.22);
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
        gap: 6px;
        max-height: 220px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
      }
      .icon-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 9px 4px;
        border-radius: 8px;
        border: 1px solid var(--cs-divider);
        background: var(--cs-bg);
        color: var(--cs-text);
        cursor: pointer;
        font-size: 11px;
        font-family: inherit;
        touch-action: manipulation;
      }
      .icon-tile:hover {
        background: var(--cs-surface);
      }
      .icon-tile.selected {
        border-color: var(--cs-primary);
        background: color-mix(in srgb, var(--cs-primary) 14%, transparent);
        color: var(--cs-primary);
        font-weight: 600;
      }
      @media (max-width: 640px), (pointer: coarse) {
        .trigger {
          min-height: 44px;
          font-size: 16px;
        }
      }
    `,
  ];

  private _onDocPointerDown = (e: PointerEvent) => {
    if (!e.composedPath().includes(this)) {
      this.open = false;
    }
  };

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("pointerdown", this._onDocPointerDown);
    if (
      typeof customElements !== "undefined" &&
      !this.haPickerReady &&
      typeof customElements.whenDefined === "function"
    ) {
      customElements.whenDefined("ha-icon-picker").then(() => {
        this.haPickerReady = true;
      });
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("pointerdown", this._onDocPointerDown);
  }

  private _emit(icon: string): void {
    this.dispatchEvent(
      new CustomEvent("value-changed", {
        detail: icon,
        bubbles: true,
        composed: true,
      })
    );
  }

  private _select(icon: string): void {
    this.open = false;
    this.search = "";
    this._emit(icon);
  }

  render() {
    if (this.haPickerReady) {
      return html`
        <ha-icon-picker
          .hass=${this.hass}
          .value=${this.value || "mdi:calendar-clock"}
          .disabled=${this.disabled}
          @value-changed=${(e: CustomEvent<{ value?: string }>) => {
            e.stopPropagation();
            if (e.detail?.value) {
              this._emit(e.detail.value);
            }
          }}
        ></ha-icon-picker>
      `;
    }

    const q = this.search.trim().toLowerCase();
    const filtered = ICON_PRESETS.filter(
      (p) =>
        !q ||
        p.label.toLowerCase().includes(q) ||
        p.icon.toLowerCase().includes(q)
    );
    const customCandidate = CUSTOM_ICON_RE.test(q) ? q : "";

    return html`
      <button
        type="button"
        class="trigger"
        ?disabled=${this.disabled}
        @click=${() => (this.open = !this.open)}
      >
        <span class="trigger-main">
          ${renderIcon(this.value || "mdi:calendar-clock", 18)}
          <span class="trigger-text">
            ${ICON_PRESETS.find((p) => p.icon === this.value)?.label ||
            this.value ||
            "mdi:calendar-clock"}
          </span>
        </span>
        ${renderIcon(this.open ? "mdi:chevron-up" : "mdi:chevron-down", 16)}
      </button>

      ${this.open
        ? html`
            <div class="popover">
              <input
                class="input"
                placeholder="Search icons or type prefix:name..."
                .value=${this.search}
                @input=${(e: Event) =>
                  (this.search = (e.target as HTMLInputElement).value)}
              />

              ${customCandidate
                ? html`
                    <button
                      type="button"
                      class="btn btn-sm"
                      @click=${() => this._select(customCandidate)}
                    >
                      ${renderIcon(customCandidate, 16)} Use "${customCandidate}"
                    </button>
                  `
                : ""}

              <div class="grid">
                ${filtered.map(
                  (preset) => html`
                    <button
                      type="button"
                      class="icon-tile ${this.value === preset.icon ? "selected" : ""}"
                      title=${preset.icon}
                      @click=${() => this._select(preset.icon)}
                    >
                      ${renderIcon(preset.icon, 20)}
                      <span>${preset.label}</span>
                    </button>
                  `
                )}
              </div>
            </div>
          `
        : ""}
    `;
  }
}
