import { BadRequestException, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { Area, District, Division, SubArea } from '../../../database/entities';

export interface GeoSelection {
  divisionId?: number | null;
  districtId?: number | null;
  areaId?: number | null;
  subAreaId?: number | null;
}

/** Location rules shared by every module that stores an address. */
@Injectable()
export class GeoCommonService {
  /**
   * Each chosen level must exist and sit inside the level above it. `label`
   * prefixes messages, e.g. "Present address".
   */
  async assertSelection(
    manager: EntityManager,
    s: GeoSelection,
    label = 'Location',
  ): Promise<void> {
    const fail = (message: string): never => {
      throw new BadRequestException(`${label}: ${message}`);
    };
    if (s.districtId && !s.divisionId) fail('choose a division');
    if (s.areaId && !s.districtId) fail('choose a district');
    if (s.subAreaId && !s.areaId) fail('choose an area');

    if (s.divisionId) {
      const found = await manager
        .getRepository(Division)
        .existsBy({ id: s.divisionId });
      if (!found) fail('division not found');
    }
    if (s.districtId) {
      const row = await manager
        .getRepository(District)
        .findOneBy({ id: s.districtId });
      if (!row) fail('district not found');
      else if (row.divisionId !== s.divisionId) {
        fail('district does not belong to the division');
      }
    }
    if (s.areaId) {
      const row = await manager.getRepository(Area).findOneBy({ id: s.areaId });
      if (!row) fail('area not found');
      else if (row.districtId !== s.districtId) {
        fail('area does not belong to the district');
      }
    }
    if (s.subAreaId) {
      const row = await manager
        .getRepository(SubArea)
        .findOneBy({ id: s.subAreaId });
      if (!row) fail('sub area not found');
      else if (row.areaId !== s.areaId) {
        fail('sub area does not belong to the area');
      }
    }
  }
}
