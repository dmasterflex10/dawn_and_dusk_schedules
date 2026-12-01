import { getIntegrationDomain } from "./config";
import type {
  ActionSpec,
  HomeAssistant,
  IntegrationSettings,
  PanelInfo,
  Schedule,
  SchedulesSnapshot,
  TimeSpec,
} from "./types";

export class SchedulesApi {
  private domain: string;

  constructor(private hass: HomeAssistant, panel?: PanelInfo) {
    this.domain = getIntegrationDomain(panel?.config);
  }

  updateHass(hass: HomeAssistant, panel?: PanelInfo): void {
    this.hass = hass;
    this.domain = getIntegrationDomain(panel?.config);
  }

  async list(): Promise<SchedulesSnapshot> {
    return this.hass.callWS<SchedulesSnapshot>({
      type: `${this.domain}/list`,
    });
  }

  async subscribe(
    onSnapshot: (snapshot: SchedulesSnapshot) => void
  ): Promise<{ initial: SchedulesSnapshot; unsub: () => void }> {
    const initial = await this.list();
    const unsub = await this.hass.connection.subscribeMessage<SchedulesSnapshot>(
      (snapshot) => onSnapshot(snapshot),
      { type: `${this.domain}/subscribe` }
    );
    return { initial, unsub };
  }

  async createSchedule(schedule: Partial<Schedule>): Promise<SchedulesSnapshot> {
    const res = await this.hass.callWS<{ snapshot: SchedulesSnapshot }>({
      type: `${this.domain}/create`,
      schedule,
    });
    return res.snapshot;
  }

  async updateSchedule(
    scheduleId: string,
    schedule: Partial<Schedule>
  ): Promise<SchedulesSnapshot> {
    const res = await this.hass.callWS<{ snapshot: SchedulesSnapshot }>({
      type: `${this.domain}/update`,
      schedule_id: scheduleId,
      schedule,
    });
    return res.snapshot;
  }

  async deleteSchedule(scheduleId: string): Promise<SchedulesSnapshot> {
    const res = await this.hass.callWS<{ snapshot: SchedulesSnapshot }>({
      type: `${this.domain}/delete`,
      schedule_id: scheduleId,
    });
    return res.snapshot;
  }

  async toggleSchedule(
    scheduleId: string,
    enabled?: boolean
  ): Promise<SchedulesSnapshot> {
    const res = await this.hass.callWS<{ snapshot: SchedulesSnapshot }>({
      type: `${this.domain}/toggle`,
      schedule_id: scheduleId,
      ...(enabled !== undefined ? { enabled } : {}),
    });
    return res.snapshot;
  }

  async previewSun(
    timeSpec: TimeSpec,
    weekdays?: number[]
  ): Promise<{ today: string | null; next: string | null }> {
    return this.hass.callWS<{ today: string | null; next: string | null }>({
      type: `${this.domain}/preview_sun`,
      time_spec: timeSpec,
      ...(weekdays ? { weekdays } : {}),
    });
  }

  async runSchedulePhase(
    scheduleId: string,
    phase: "start" | "end"
  ): Promise<{ success: boolean; error: string | null; snapshot?: SchedulesSnapshot }> {
    return this.hass.callWS<{
      success: boolean;
      error: string | null;
      snapshot?: SchedulesSnapshot;
    }>({
      type: `${this.domain}/run_schedule`,
      schedule_id: scheduleId,
      phase,
    });
  }

  async testActions(
    actions: ActionSpec[],
    scheduleId?: string
  ): Promise<{ success: boolean; error: string | null; snapshot?: SchedulesSnapshot }> {
    return this.hass.callWS<{
      success: boolean;
      error: string | null;
      snapshot?: SchedulesSnapshot;
    }>({
      type: `${this.domain}/test_actions`,
      actions,
      ...(scheduleId ? { schedule_id: scheduleId } : {}),
    });
  }

  async updateSettings(
    settings: Partial<IntegrationSettings>
  ): Promise<SchedulesSnapshot> {
    return this.hass.callWS<SchedulesSnapshot>({
      type: `${this.domain}/settings/update`,
      ...settings,
    });
  }

  async renameEntities(
    scheduleId: string,
    newName: string
  ): Promise<{
    binary_sensor_entity_id: string | null;
    switch_entity_id: string | null;
    snapshot: SchedulesSnapshot;
  }> {
    return this.hass.callWS({
      type: `${this.domain}/rename_entities`,
      schedule_id: scheduleId,
      new_name: newName,
    });
  }
}
