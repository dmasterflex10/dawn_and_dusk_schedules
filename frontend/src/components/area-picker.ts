import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { sharedStyles } from "../styles/theme";
import type { HassArea, HomeAssistant } from "../types";

type AreaNativeMode = "ha-area-picker" | "ha-selector" | "fallback";

const AREA_SELECTOR = { area: {} };

let preloadTriggered = false;

function detectNativeMode(): AreaNativeMode {
  if (typeof customElements === "undefined") return "fallback";
  if (customElements.get("ha-area-picker")) return "ha-area-picker";
  if (customElements.get("ha-selector")) return "ha-selector";
  return "fallback";
}

async function ensureNativeAreaElement(): Promise<void> {
  if (preloadTriggered || detectNativeMode() !== "fallback") return;
  preloadTriggered = true;
  try {
    const win = window as unknown as {
      loadCardHelpers?: () => Promise<{
        createCardElement?: (cfg: Record<string, unknown>) => Promise<{
          constructor?: { getConfigElement?: () => Promise<unknown> };
        }>;
      }>;
    };
    if (typeof win.loadCardHelpers !== "function") return;
    const helpers = await win.loadCardHelpers();
    const card = await helpers?.createCardElement?.({ type: "area", area: "" });
    await card?.constructor?.getConfigElement?.();
  } catch {
    // Ignore when running outside Home Assistant
  }
}

@customElement("cs-area-picker")
export class AreaPicker extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ type: String }) value = "";
  @property({ type: Array }) areas: HassArea[] = [];
  @property({ type: Boolean }) disabled = false;

  @state() private nativeMode: AreaNativeMode = detectNativeMode();

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }
      ha-area-picker,
      ha-selector {
        display: block;
        width: 100%;
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    const current = detectNativeMode();
    if (current !== this.nativeMode) {
      this.nativeMode = current;
    }

    if (
      typeof customElements !== "undefined" &&
      typeof customElements.whenDefined === "function"
    ) {
      if (this.nativeMode !== "ha-area-picker") {
        customElements.whenDefined("ha-area-picker").then(() => {
          this.nativeMode = "ha-area-picker";
        });
      }
      if (this.nativeMode === "fallback") {
        customElements.whenDefined("ha-selector").then(() => {
          if (this.nativeMode === "fallback") {
            this.nativeMode = "ha-selector";
          }
        });
        void ensureNativeAreaElement();
      }
    }
  }

  private _emit(areaId: string | null): void {
    this.dispatchEvent(
      new CustomEvent("value-changed", {
        detail: areaId || null,
        bubbles: true,
        composed: true,
      })
    );
  }

  render() {
    if (this.nativeMode === "ha-area-picker") {
      return html`
        <ha-area-picker
          .hass=${this.hass}
          .value=${this.value || ""}
          .disabled=${this.disabled}
          @value-changed=${(e: CustomEvent<{ value?: string }>) => {
            e.stopPropagation();
            this._emit(e.detail?.value || null);
          }}
        ></ha-area-picker>
      `;
    }

    if (this.nativeMode === "ha-selector") {
      return html`
        <ha-selector
          .hass=${this.hass}
          .selector=${AREA_SELECTOR}
          .value=${this.value || undefined}
          .disabled=${this.disabled}
          .required=${false}
          @value-changed=${(e: CustomEvent<{ value?: string }>) => {
            e.stopPropagation();
            this._emit(e.detail?.value || null);
          }}
        ></ha-selector>
      `;
    }

    const fallbackAreas = this.areas.length
      ? this.areas
      : Object.values(this.hass?.areas || {}).sort((a, b) =>
          a.name.localeCompare(b.name)
        );
    const current = this.value || "";

    return html`
      <select
        class="select"
        .value=${current}
        ?disabled=${this.disabled}
        @change=${(e: Event) =>
          this._emit((e.target as HTMLSelectElement).value || null)}
      >
        <option value="" ?selected=${current === ""}>None</option>
        ${fallbackAreas.map(
          (a) =>
            html`<option value=${a.area_id} ?selected=${current === a.area_id}>
              ${a.name}
            </option>`
        )}
      </select>
    `;
  }
}
