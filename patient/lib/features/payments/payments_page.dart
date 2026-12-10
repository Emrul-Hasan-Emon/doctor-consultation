import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/cursor_list.dart';
import '../appointments/appointment_detail_page.dart';
import 'payment_parts.dart';

/// What the patient has paid and what is still due. A row opens its
/// appointment, where the payment can be made.
class PaymentsPage extends StatefulWidget {
  const PaymentsPage({super.key});

  @override
  State<PaymentsPage> createState() => _PaymentsPageState();
}

class _PaymentsPageState extends State<PaymentsPage> {
  final _list = GlobalKey<CursorListState>();
  String? _status;

  /// The server pages by number; the list asks by cursor, so the next page
  /// number is the cursor.
  Future<CursorPage> _load(int? cursor) async {
    final page = cursor ?? 1;
    final data = await Get.find<ApiClient>().get(
      'patient/payment',
      query: {'page': page, 'limit': 15, 'status': _status},
    ) as Json;
    final meta = data['meta'] as Json;
    return (
      items: (data['items'] as List).cast<Json>(),
      next: (meta['page'] as int) < (meta['totalPages'] as int)
          ? page + 1
          : null,
    );
  }

  void _filter(String? status) {
    setState(() => _status = status);
    _list.currentState?.reload();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('pay.list'.tr)),
      body: CursorList(
        key: _list,
        emptyText: 'pay.none'.tr,
        load: _load,
        header: SizedBox(
          height: 52,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
            children: [
              for (final s in const [null, 'DUE', 'PAID', 'REFUND_DUE'])
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(s == null ? 'appt.all'.tr : 'pay.status.$s'.tr),
                    selected: _status == s,
                    onSelected: (_) => _filter(s),
                  ),
                ),
            ],
          ),
        ),
        itemBuilder: (context, p) => Card(
          margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: () => Get.to<void>(
              () => AppointmentDetailPage(id: p['appointmentId'] as int),
            ),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '${p['doctorName']}',
                          style: const TextStyle(fontWeight: FontWeight.w700),
                        ),
                        Text(
                          '${fmtDate(p['appointmentDate'] as String?)}, '
                          '${fmtTime(p['slotStartTime'] as String?)}',
                          style: const TextStyle(color: AppColors.textMuted),
                        ),
                        if (p['method'] != null)
                          Text(
                            'pay.method.${p['method']}'.tr +
                                (p['gatewayName'] == null
                                    ? ''
                                    : ' · ${p['gatewayName']}'),
                            style: const TextStyle(
                              color: AppColors.textMuted,
                              fontSize: 12,
                            ),
                          ),
                      ],
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        fmtMoney(p['amount'] as num?),
                        style: const TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 16,
                        ),
                      ),
                      const SizedBox(height: 4),
                      PaymentChip(p['status'] as String),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
