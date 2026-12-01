import { Injectable, NotFoundException } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { MedicineInputDto } from '../../diagnosis/dtos/diagnosis.dto';
import { escapeLike } from '../../shared/utils/like';
import { DatabaseService } from '../../../database/database.service';
import { DoctorMedicine } from '../../../database/entities';

const SAVED_FIELDS = [
  'medicineId',
  'brandName',
  'genericName',
  'manufacturer',
  'strength',
  'dosage',
  'dar',
  'frequency',
  'duration',
  'instruction',
  'isChronic',
] as const;

const toSaved = (row: DoctorMedicine) => ({
  id: row.id,
  ...(Object.fromEntries(SAVED_FIELDS.map((k) => [k, row[k]])) as Pick<
    DoctorMedicine,
    (typeof SAVED_FIELDS)[number]
  >),
});

@Injectable()
export class DoctorMedicineService {
  constructor(private readonly db: DatabaseService) {}

  /** Active catalog medicines by brand or generic name. */
  async search(search: string | undefined) {
    const q = search?.trim().toLowerCase() ?? '';
    if (q.length < 2) return [];
    const rows = await this.db.medicineRepository
      .createQueryBuilder('m')
      .where('m.isActive = true')
      .andWhere(
        '(lower(m.brandName) LIKE :q OR lower(m.genericName) LIKE :q)',
        { q: `%${escapeLike(q)}%` },
      )
      .orderBy('m.brandName', 'ASC')
      .take(20)
      .getMany();
    return rows.map((m) => ({
      id: m.id,
      brandName: m.brandName,
      genericName: m.genericName,
      manufacturer: m.manufacturer,
      strength: m.strength,
      dosage: m.dosage,
      dar: m.dar,
      isChronic: m.isChronic,
    }));
  }

  async saved(doctorId: number) {
    const rows = await this.db.doctorMedicineRepository.find({
      where: { doctorId },
      order: { brandName: 'ASC' },
      take: 200,
    });
    return rows.map(toSaved);
  }

  /** One entry per catalog medicine (or typed name): saving again updates it. */
  async save(doctorId: number, dto: MedicineInputDto) {
    const repo = this.db.doctorMedicineRepository;
    const existing = await repo.findOneBy(
      dto.medicineId
        ? { doctorId, medicineId: dto.medicineId }
        : { doctorId, medicineId: IsNull(), brandName: dto.brandName.trim() },
    );
    const values = Object.fromEntries(
      SAVED_FIELDS.map((k) => [
        k,
        dto[k] ?? (k === 'isChronic' ? false : null),
      ]),
    );
    const row = await repo.save(
      repo.create({ ...existing, ...values, doctorId }),
    );
    return toSaved(row);
  }

  async remove(doctorId: number, id: number): Promise<void> {
    const result = await this.db.doctorMedicineRepository.delete({
      id,
      doctorId,
    });
    if (!result.affected)
      throw new NotFoundException('Saved medicine not found');
  }
}
