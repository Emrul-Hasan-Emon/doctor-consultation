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

List<Json> _rules(Json c) =>
    ((c['feeRules'] as List?) ?? const []).cast<Json>();

/// The weekdays with hours, as the web lists them. The server sends the weekly
/// `days`, not a ready list of open days.
String _openDays(Json c) {
  final open = <String>[];
  for (final d in ((c['days'] as List?) ?? const []).cast<Json>()) {
    final turns = ((d['turns'] as List?) ?? const []).cast<Json>();
    final weekday = d['weekday'] as int;
    if (d['isOff'] != true &&
        turns.any((t) => t['isActive'] != false) &&
        weekday >= 0 &&
        weekday < weekdayKeys.length) {
      open.add(weekday.toString());
    }
  }
  open.sort((a, b) => int.parse(a).compareTo(int.parse(b)));
  if (open.isEmpty) return 'chamber.noHours'.tr;
  return [for (final w in open) weekdayKeys[int.parse(w)].tr].join(', ');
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
          // The server answers with the plain list, not a page.
          final data =
              await Get.find<ApiClient>().get('doctor/chamber') as List;
          return data.cast<Json>();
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
                        'chamber.followUps'.tr,
                        feeRulesText(_rules(c), 'CONSULTATION').isEmpty
                            ? 'chamber.noFollowUpFee'.tr
                            : feeRulesText(_rules(c), 'CONSULTATION'),
                      ),
                      InfoRow(
                        'chamber.report'.tr,
                        c['chargesReportFee'] == true
                            ? feeRulesText(_rules(c), 'REPORT')
                            : 'chamber.free'.tr,
                      ),
                      InfoRow('chamber.days'.tr, _openDays(c)),
                      InfoRow('chamber.address'.tr, '${c['address'] ?? ''}'),
                      InfoRow(
                        'chamber.statusLabel'.tr,
                        c['isActive'] == false
                            ? 'chamber.inactive'.tr
                            : 'chamber.active'.tr,
                      ),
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
