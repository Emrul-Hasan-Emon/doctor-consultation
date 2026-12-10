import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import type { AuthActor } from '../auth/types/auth-actor';
import { AuditService } from '../shared/audit/audit.service';
import {
  SETTING_KEYS,
  SETTINGS,
  type SettingKey,
  type SettingValues,
} from './settings.definition';
import type { UpdateSettingsDto } from './settings.dto';

const CACHE_MS = 30_000;

/** Values an admin can change, kept in the database over built-in defaults. */
@Injectable()
export class SettingsService {
  private cache: { at: number; values: SettingValues } | null = null;

  constructor(
    private readonly dataSource: DataSource,
    private readonly audit: AuditService,
    private readonly config: ConfigService,
  ) {}

  /** What the setting is when nobody changed it: the environment, then the built-in value. */
  private defaults(): SettingValues {
    const env = Number(this.config.get('CALL_RING_SECONDS'));
    const { min, max } = SETTINGS.callRingSeconds;
    return {
      clinicName: SETTINGS.clinicName.default,
      callRingSeconds:
        env >= min! && env <= max! ? env : SETTINGS.callRingSeconds.default,
    };
  }

  async all(): Promise<SettingValues> {
    if (this.cache && Date.now() - this.cache.at < CACHE_MS) {
      return this.cache.values;
    }
    const rows = await this.dataSource.query<{ key: string; value: unknown }[]>(
      `SELECT "key", "value" FROM "app_setting"`,
    );
    const values: SettingValues = this.defaults();
    for (const row of rows) {
      if ((SETTING_KEYS as string[]).includes(row.key)) {
        (values as Record<string, unknown>)[row.key] = row.value;
      }
    }
    this.cache = { at: Date.now(), values };
    return values;
  }

  async get<K extends SettingKey>(key: K): Promise<SettingValues[K]> {
    return (await this.all())[key];
  }

  async update(
    dto: UpdateSettingsDto,
    actor: AuthActor,
  ): Promise<SettingValues> {
    const changes: Record<string, unknown> = {};
    for (const key of SETTING_KEYS) {
      const value = dto[key];
      if (value === undefined) continue;
      await this.dataSource.query(
        `INSERT INTO "app_setting" ("key", "value", "updatedBy") VALUES ($1, $2::jsonb, $3)
         ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", "updatedAt" = now(), "updatedBy" = EXCLUDED."updatedBy"`,
        [
          key,
          JSON.stringify(typeof value === 'string' ? value.trim() : value),
          actor.profileId,
        ],
      );
      changes[key] = value;
    }
    this.cache = null;
    if (Object.keys(changes).length) {
      await this.audit.log(actor, {
        action: 'settings.update',
        entityType: 'settings',
        entityId: 0,
        changes,
      });
    }
    return this.all();
  }
}
