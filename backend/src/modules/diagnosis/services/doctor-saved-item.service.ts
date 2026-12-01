import { Injectable, NotFoundException } from '@nestjs/common';
import { escapeLike } from '../../shared/utils/like';
import { DatabaseService } from '../../../database/database.service';
import { SaveItemDto, SavedItemQueryDto } from '../dtos/saved-item.dto';

/** A doctor's own reusable complaints, diagnoses, tests and advice. */
@Injectable()
export class DoctorSavedItemService {
  constructor(private readonly db: DatabaseService) {}

  async list(doctorId: number, { kind, search }: SavedItemQueryDto) {
    const qb = this.db.doctorSavedItemRepository
      .createQueryBuilder('s')
      .where('s.doctorId = :doctorId', { doctorId });
    if (kind) qb.andWhere('s.kind = :kind', { kind });
    if (search?.trim()) {
      qb.andWhere('s.text ILIKE :q', { q: `%${escapeLike(search.trim())}%` });
    }
    const rows = await qb.orderBy('s.text', 'ASC').take(200).getMany();
    return rows.map(({ id, kind: k, text }) => ({ id, kind: k, text }));
  }

  /** Saving the same text again returns the one already there. */
  async save(doctorId: number, dto: SaveItemDto) {
    const repo = this.db.doctorSavedItemRepository;
    const key = { doctorId, kind: dto.kind, text: dto.text.trim() };
    const existing = await repo.findOneBy(key);
    const row = existing ?? (await repo.save(repo.create(key)));
    return { id: row.id, kind: row.kind, text: row.text };
  }

  async remove(doctorId: number, id: number): Promise<void> {
    const result = await this.db.doctorSavedItemRepository.delete({
      id,
      doctorId,
    });
    if (!result.affected) throw new NotFoundException('Saved item not found');
  }
}
