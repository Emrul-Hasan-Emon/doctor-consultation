import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';
import '../chambers/chamber_detail_page.dart';
import '../chambers/chamber_form_page.dart';

/// The doctor's chambers: open one to see or change it, or add a new one.
class ChambersPage extends StatefulWidget {
  const ChambersPage({super.key});

  @override
  State<ChambersPage> createState() => _ChambersPageState();
}

class _ChambersPageState extends State<ChambersPage> {
  Future<void> Function()? _reload;

  Future<void> _add(bool online) async {
    await Get.to<bool>(() => ChamberFormPage(online: online));
    await _reload?.call();
  }

  Future<void> _open(Json c) async {
    await Get.to<bool>(() => ChamberDetailPage(id: c['id'] as int));
    await _reload?.call();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('more.chambers'.tr),
        actions: [
          PopupMenuButton<bool>(
            tooltip: 'chamber.add'.tr,
            icon: const Icon(Icons.add),
            onSelected: _add,
            itemBuilder: (context) => [
              PopupMenuItem(value: false, child: Text('chamber.add'.tr)),
              PopupMenuItem(value: true, child: Text('chamber.addOnline'.tr)),
            ],
          ),
        ],
      ),
      body: AsyncBody<List<Json>>(
        load: () async {
          final data = await Get.find<ApiClient>().get(
            'doctor/chamber',
            query: {'limit': 100},
          ) as Json;
          return (data['items'] as List).cast<Json>();
        },
        builder: (context, items, reload) {
          _reload = reload;
          if (items.isEmpty) return EmptyView(text: 'chamber.none'.tr);
          return ListView(
            children: [
              for (final c in items)
                InkWell(
                  onTap: () => _open(c),
                  child: SectionCard(
                    title: chamberName(c),
                    children: [
                      InfoRow(
                        'chamber.type'.tr,
                        'chamber.${c['chamberType']}'.tr,
                      ),
                      InfoRow('appt.fee'.tr, fmtMoney(c['fee'] as num?)),
                      if (c['paymentMode'] != null)
                        InfoRow(
                          'pay.mode'.tr,
                          'pay.mode.${c['paymentMode']}'.tr,
                        ),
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
                ),
            ],
          );
        },
      ),
    );
  }
}
