import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppSettings } from './entities/app-settings.entity';
import { UpdateSettingsDto } from './dto/update-settings.dto';

export const DEFAULT_CONTACT_EMAIL = 'info@acelerador.com';
const SETTINGS_ID = 'platform';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(AppSettings)
    private readonly settingsRepository: Repository<AppSettings>,
  ) {}

  async getOrCreate(): Promise<AppSettings> {
    const existing = await this.settingsRepository.findOne({
      where: { id: SETTINGS_ID },
    });
    if (existing) {
      return existing;
    }
    const created = this.settingsRepository.create({
      id: SETTINGS_ID,
      contactEmail: DEFAULT_CONTACT_EMAIL,
    });
    return this.settingsRepository.save(created);
  }

  async getContactEmail(): Promise<string> {
    const settings = await this.getOrCreate();
    return settings.contactEmail;
  }

  async getSettings(): Promise<AppSettings> {
    return this.getOrCreate();
  }

  async updateSettings(dto: UpdateSettingsDto): Promise<AppSettings> {
    const settings = await this.getOrCreate();
    settings.contactEmail = dto.contactEmail;
    return this.settingsRepository.save(settings);
  }
}
