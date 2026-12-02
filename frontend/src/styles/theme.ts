import { css } from "lit";

export const sharedStyles = css`
  :host {
    --cs-bg: var(--primary-background-color, #f4f6f9);
    --cs-card: var(--card-background-color, #ffffff);
    --cs-surface: var(--secondary-background-color, #eef2f6);
    --cs-text: var(--primary-text-color, #1e293b);
    --cs-text-muted: var(--secondary-text-color, #64748b);
    --cs-primary: var(--primary-color, #03a9f4);
    --cs-accent: var(--accent-color, #ff9800);
    --cs-divider: var(--divider-color, rgba(148, 163, 184, 0.25));
    --cs-success: var(--success-color, #16a34a);
    --cs-warning: var(--warning-color, #f59e0b);
    --cs-error: var(--error-color, #dc2626);
    --cs-radius: var(--ha-card-border-radius, 12px);
    --cs-shadow: var(--ha-card-box-shadow, 0 1px 4px rgba(15, 23, 42, 0.08));
    color: var(--cs-text);
    font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif);
    box-sizing: border-box;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid var(--cs-divider);
    background: var(--cs-card);
    color: var(--cs-text);
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
    font-family: inherit;
    line-height: 1.2;
    touch-action: manipulation;
  }

  .btn:hover:not(:disabled) {
    background: var(--cs-surface);
  }

  .btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .btn-primary {
    background: var(--cs-primary);
    color: #ffffff;
    border-color: var(--cs-primary);
  }

  .btn-primary:hover:not(:disabled) {
    filter: brightness(1.08);
    background: var(--cs-primary);
  }

  .btn-danger {
    color: var(--cs-error);
    border-color: color-mix(in srgb, var(--cs-error) 35%, transparent);
  }

  .btn-danger:hover:not(:disabled) {
    background: color-mix(in srgb, var(--cs-error) 10%, transparent);
  }

  .btn-icon {
    padding: 6px;
    min-width: 32px;
    min-height: 32px;
    border-radius: 8px;
  }

  .btn-sm {
    padding: 4px 9px;
    min-height: 32px;
    font-size: 12px;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 500;
    background: var(--cs-surface);
    color: var(--cs-text-muted);
    border: 1px solid var(--cs-divider);
  }

  .pill-active {
    background: color-mix(in srgb, var(--cs-success) 16%, transparent);
    color: var(--cs-success);
    border-color: color-mix(in srgb, var(--cs-success) 40%, transparent);
  }

  .pill-sun {
    background: color-mix(in srgb, var(--cs-accent) 14%, transparent);
    color: color-mix(in srgb, var(--cs-accent) 85%, var(--cs-text));
    border-color: color-mix(in srgb, var(--cs-accent) 35%, transparent);
  }

  .pill-warn {
    background: color-mix(in srgb, var(--cs-warning) 15%, transparent);
    color: var(--cs-warning);
    border-color: color-mix(in srgb, var(--cs-warning) 35%, transparent);
  }

  .input,
  .select,
  .textarea {
    width: 100%;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--cs-divider);
    background: var(--cs-bg);
    color: var(--cs-text);
    font-family: inherit;
    font-size: 13px;
  }

  .input:focus,
  .select:focus,
  .textarea:focus {
    outline: 2px solid color-mix(in srgb, var(--cs-primary) 45%, transparent);
    border-color: var(--cs-primary);
  }

  .field-label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: var(--cs-text-muted);
    margin-bottom: 4px;
  }

  /* Native-style toggle switch */
  .toggle-switch {
    position: relative;
    display: inline-block;
    width: 40px;
    height: 22px;
    flex-shrink: 0;
  }

  .toggle-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .toggle-slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background: color-mix(in srgb, var(--cs-text-muted) 35%, transparent);
    transition: 0.2s;
    border-radius: 999px;
  }

  .toggle-slider::before {
    position: absolute;
    content: "";
    height: 16px;
    width: 16px;
    left: 3px;
    bottom: 3px;
    background: #ffffff;
    transition: 0.2s;
    border-radius: 50%;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  }

  .toggle-switch input:checked + .toggle-slider {
    background: var(--cs-primary);
  }

  .toggle-switch input:checked + .toggle-slider::before {
    transform: translateX(18px);
  }

  .toggle-switch input:disabled + .toggle-slider {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .toggle-slider {
    touch-action: manipulation;
  }

  @media (max-width: 640px), (pointer: coarse) {
    .input,
    .select,
    .textarea {
      font-size: 16px;
      min-height: 44px;
    }

    .btn {
      min-height: 40px;
    }

    .btn-sm {
      min-height: 36px;
    }

    input[type="checkbox"] {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    input[type="range"] {
      height: 32px;
    }
  }
`;
