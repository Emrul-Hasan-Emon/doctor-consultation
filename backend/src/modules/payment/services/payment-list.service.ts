import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { paginated, Paginated } from '../../shared/dto/paginated';
import { escapeLike } from '../../shared/utils/like';
import { PaymentListItemDto, PaymentListQueryDto } from '../dtos/payment.dto';

export interface PaymentScope {
  doctorId?: number;
  patientId?: number;
}

/** The payments a role may see, filtered. Reading only: changes happen on the appointment. */
@Injectable()
export class PaymentListService {
  constructor(private readonly db: DatabaseService) {}

  async list(
    scope: PaymentScope,
    query: PaymentListQueryDto,
  ): Promise<Paginated<PaymentListItemDto>> {
    const { page, limit } = query;
    const qb = this.db.paymentRepository
      .createQueryBuilder('p')
      .innerJoin('p.appointment', 'a')
      .innerJoin('patient', 'pt', 'pt.id = p.patientId')
      .innerJoin('user_account', 'pa', 'pa.id = pt.accountId')
      .innerJoin('doctor', 'd', 'd.id = p.doctorId')
      .innerJoin('chamber', 'c', 'c.id = p.chamberId')
      .leftJoin('payment_gateway', 'g', 'g.id = p.gatewayId')
      .select([
        'p.id AS "id"',
        'p.appointmentId AS "appointmentId"',
        'p.amount AS "amount"',
        'p.status AS "status"',
        'p.method AS "method"',
        'g.name AS "gatewayName"',
        'p.transactionId AS "transactionId"',
        'p.paidAt AS "paidAt"',
        'p.createdAt AS "createdAt"',
        'CAST(a.appointmentDate AS text) AS "appointmentDate"',
        'a.slotStartTime AS "slotStartTime"',
        'a.slotNumber AS "slotNumber"',
        'a.status AS "appointmentStatus"',
        'pt.id AS "patientId"',
        'pt.name AS "patientName"',
        'pa.mobile AS "patientMobile"',
        'd.id AS "doctorId"',
        'd.name AS "doctorName"',
        'c.id AS "chamberId"',
        'c.name AS "chamberName"',
        'c.chamberType AS "chamberType"',
      ]);
    if (scope.doctorId) qb.andWhere('p.doctorId = :sd', { sd: scope.doctorId });
    if (scope.patientId) {
      qb.andWhere('p.patientId = :sp', { sp: scope.patientId });
    }
    if (query.doctorId) qb.andWhere('p.doctorId = :qd', { qd: query.doctorId });
    if (query.patientId) {
      qb.andWhere('p.patientId = :qp', { qp: query.patientId });
    }
    if (query.status)
      qb.andWhere('p.status = :status', { status: query.status });
    if (query.method)
      qb.andWhere('p.method = :method', { method: query.method });
    if (query.gatewayId) {
      qb.andWhere('p.gatewayId = :gatewayId', { gatewayId: query.gatewayId });
    }
    if (query.chamberId) {
      qb.andWhere('p.chamberId = :chamberId', { chamberId: query.chamberId });
    }
    if (query.from)
      qb.andWhere('a.appointmentDate >= :from', { from: query.from });
    if (query.to) qb.andWhere('a.appointmentDate <= :to', { to: query.to });
    if (query.paidFrom) {
      qb.andWhere(`(p.paidAt AT TIME ZONE 'Asia/Dhaka')::date >= :paidFrom`, {
        paidFrom: query.paidFrom,
      });
    }
    if (query.paidTo) {
      qb.andWhere(`(p.paidAt AT TIME ZONE 'Asia/Dhaka')::date <= :paidTo`, {
        paidTo: query.paidTo,
      });
    }
    if (query.search && !scope.patientId) {
      qb.andWhere(
        '(pt.name ILIKE :q OR pa.mobile ILIKE :q OR p.transactionId ILIKE :q)',
        { q: `%${escapeLike(query.search)}%` },
      );
    }
    const total = await qb.getCount();
    const rows = await qb
      .orderBy('p.id', 'DESC')
      .offset((page - 1) * limit)
      .limit(limit)
      .getRawMany<PaymentListItemDto>();
    return paginated(
      rows.map((r) => ({
        ...r,
        id: Number(r.id),
        appointmentId: Number(r.appointmentId),
        amount: Number(r.amount),
        slotNumber: Number(r.slotNumber),
        patientId: Number(r.patientId),
        doctorId: Number(r.doctorId),
        chamberId: Number(r.chamberId),
        slotStartTime: String(r.slotStartTime).slice(0, 8),
      })),
      total,
      page,
      limit,
    );
  }
}
