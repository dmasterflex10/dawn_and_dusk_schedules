import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { sharedStyles } from "../styles/theme";
import type { HomeAssistant } from "../types";
import { getEntityDomain, getEntityFriendlyName } from "../utils/action-helpers";
import { renderIcon } from "./ha-icon-bridge";

const DOMAIN_ICONS: Record<string, string> = {
  light: "mdi:lightbulb",
  switch: "mdi:power-plug",
  cover: "mdi:blinds",
  climate: "mdi:thermostat",
  fan: "mdi:fan",
  media_player: "mdi:television",
  person: "mdi:shield-account",
  sun: "mdi:white-balance-sunny",
};

@customElement("cs-entity-picker")
export class EntityPicker extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;
  @property({ type: String }) value = "";
  @property({ type: String }) placeholder = "Search entity by name or ID...";
  @property({ type: Boolean }) clearOnSelect = false;
  @property({ type: Boolean }) disabled = false;

  @state() private open = false;
  @state() private query = "";
  @state() private highlightIdx = 0;

  static styles = [
    sharedStyles,
    css`
      :host {
        position: relative;
        display: block;
      }
      .input-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .input-icon {
        position: absolute;
        left: 9px;
        color: var(--cs-text-muted);
        pointer-events: none;
        display: flex;
      }
      .search-input {
        padding-left: 30px;
        padding-right: 28px;
      }
      .chevron {
        position: absolute;
        right: 8px;
        color: var(--cs-text-muted);
        pointer-events: none;
        display: flex;
      }
      .dropdown {
        position: absolute;
        top: calc(100% + 4px);
        left: 0;
        right: 0;
        z-index: 45;
        background: var(--cs-card);
        border: 1px solid var(--cs-divider);
        border-radius: 10px;
        box-shadow: 0 10px 26px rgba(15, 23, 42, 0.22);
        max-height: 240px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        padding: 4px;
      }
      .option {
        width: 100%;
        border: none;
        background: transparent;
        color: var(--cs-text);
        text-align: left;
        padding: 10px 12px;
        border-radius: 7px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 9px;
        font-family: inherit;
        touch-action: manipulation;
      }
      .option:hover,
      .option.highlighted {
        background: var(--cs-surface);
      }
      .option.selected {
        background: color-mix(in srgb, var(--cs-primary) 13%, transparent);
      }
      .opt-text {
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .opt-name {
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .opt-id {
        font-size: 11px;
        color: var(--cs-text-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .empty {
        padding: 10px;
        font-size: 12px;
        color: var(--cs-text-muted);
        text-align: center;
      }
    `,
  ];

  private _onDocPointerDown = (e: PointerEvent) => {
    if (!e.composedPath().includes(this)) {
      this.open = false;
      if (!this.clearOnSelect) {
        this.query = "";
      }
    }
  };

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("pointerdown", this._onDocPointerDown);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("pointerdown", this._onDocPointerDown);
  }

  private _getMatches(): { entity_id: string; name: string; domain: string }[] {
    const states = this.hass?.states || {};
    const q = this.query.trim().toLowerCase();
    const items = Object.keys(states).map((entity_id) => ({
      entity_id,
      name: getEntityFriendlyName(this.hass, entity_id),
      domain: getEntityDomain(entity_id),
    }));

    return items
      .filter((item) => {
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.entity_id.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name) || a.entity_id.localeCompare(b.entity_id))
      .slice(0, 100);
  }

  private _pick(entityId: string): void {
    this.open = false;
    this.query = "";
    this.highlightIdx = 0;
    this.dispatchEvent(
      new CustomEvent("entity-selected", {
        detail: entityId,
        bubbles: true,
        composed: true,
      })
    );
  }

  private _onKeyDown(e: KeyboardEvent, matches: { entity_id: string }[]): void {
    if (!this.open && (e.key === "ArrowDown" || e.key === "Enter")) {
      this.open = true;
      return;
    }
    if (!this.open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      this.highlightIdx = Math.min(matches.length - 1, this.highlightIdx + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      this.highlightIdx = Math.max(0, this.highlightIdx - 1);
    } else if (e.key === "Enter" && matches[this.highlightIdx]) {
      e.preventDefault();
      this._pick(matches[this.highlightIdx].entity_id);
    } else if (e.key === "Escape") {
      this.open = false;
      this.query = "";
    }
  }

  render() {
    const matches = this._getMatches();
    const displayValue = this.open
      ? this.query
      : this.clearOnSelect
        ? this.query
        : this.value
          ? `${getEntityFriendlyName(this.hass, this.value)} (${this.value})`
          : "";

    return html`
      <div class="input-wrap">
        <span class="input-icon">${renderIcon("mdi:magnify", 15)}</span>
        <input
          class="input search-input"
          .value=${displayValue}
          placeholder=${this.placeholder}
          ?disabled=${this.disabled}
          @focus=${() => {
            if (!this.disabled) {
              this.open = true;
              this.highlightIdx = 0;
              requestAnimationFrame(() => {
                this.scrollIntoView({ block: "nearest", behavior: "smooth" });
              });
            }
          }}
          @input=${(e: Event) => {
            this.query = (e.target as HTMLInputElement).value;
            this.open = true;
            this.highlightIdx = 0;
          }}
          @keydown=${(e: KeyboardEvent) => this._onKeyDown(e, matches)}
        />
        <span class="chevron">
          ${renderIcon(this.open ? "mdi:chevron-up" : "mdi:chevron-down", 15)}
        </span>
      </div>

      ${this.open && !this.disabled
        ? html`
            <div class="dropdown" role="listbox">
              ${matches.length === 0
                ? html`<div class="empty">No matching entities found</div>`
                : matches.map(
                    (item, idx) => html`
                      <button
                        type="button"
                        class="option ${idx === this.highlightIdx ? "highlighted" : ""} ${!this.clearOnSelect && item.entity_id === this.value ? "selected" : ""}"
                        @click=${() => {
                          this._pick(item.entity_id);
                        }}
                      >
                        ${renderIcon(DOMAIN_ICONS[item.domain] || "mdi:clock-outline", 17)}
                        <span class="opt-text">
                          <span class="opt-name">${item.name}</span>
                          <span class="opt-id">${item.entity_id}</span>
                        </span>
                      </button>
                    `
                  )}
            </div>
          `
        : ""}
    `;
  }
}
