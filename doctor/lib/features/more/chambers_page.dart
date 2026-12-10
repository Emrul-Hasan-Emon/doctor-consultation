import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';

/// The doctor's chambers with their fee and open days. Editing stays on the
/// web portal.
class ChambersPage extends StatelessWidget {
  const ChambersPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('more.chambers'.tr)),
      body: AsyncBody<List<Json>>(
        load: () async {
          final data = await Get.find<ApiClient>().get(
            'doctor/chamber',
            query: {'limit': 100},
          ) as Json;
          return (data['items'] as List).cast<Json>();
        },
        builder: (context, items, reload) {
          if (items.isEmpty) return EmptyView(text: 'chamber.none'.tr);
          return ListView(
            children: [
              for (final c in items)
                SectionCard(
                  title: chamberName(c),
                  children: [
                    InfoRow(
                      'chamber.type'.tr,
                      'chamber.${c['chamberType']}'.tr,
                    ),
                    InfoRow('appt.fee'.tr, fmtMoney(c['fee'] as num?)),
                    if (c['paymentMode'] != null)
                      InfoRow('pay.mode'.tr, 'pay.mode.${c['paymentMode']}'.tr),
                    InfoRow(
                      'chamber.days'.tr,
                      [
                        for (final d
                            in ((c['openDays'] as List?) ?? const [])
                                .cast<int>())
                          if (d >= 0 && d < weekdayKeys.length)
                            weekdayKeys[d].tr,
                      ].join(', '),
                    ),
                    InfoRow('chamber.address'.tr, '${c['address'] ?? ''}'),
                    if (c['isActive'] == false) Text('chamber.inactive'.tr),
                  ],
                ),
            ],
          );
        },
      ),
    );
  }
}
