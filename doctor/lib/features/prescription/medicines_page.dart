import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';
import 'medicine_search.dart';

/// The doctor's own medicine list. These come first when prescribing.
class MedicinesPage extends StatefulWidget {
  const MedicinesPage({super.key});

  @override
  State<MedicinesPage> createState() => _MedicinesPageState();
}

class _MedicinesPageState extends State<MedicinesPage> {
  final _api = Get.find<ApiClient>();
  Future<void> Function()? _reload;

  Future<void> _save(Json line) async {
    try {
      await _api.post('doctor/medicine/saved', body: line);
      showDone('medicines.saved'.tr);
      await _reload?.call();
    } catch (e) {
      showError(e);
    }
  }

  Future<void> _add() async {
    final line = await Get.to<Json>(() => const MedicineSearchPage());
    if (line != null) await _save(line);
  }

  Future<void> _edit(Json saved) async {
    final line = await Get.to<Json>(
      () => MedicineLinePage(line: saved, usualOnly: true),
    );
    if (line != null) await _save(line);
  }

  Future<void> _remove(Json saved) async {
    if (!await confirmDialog(
      'medicines.removeTitle'.tr,
      'medicines.removeAsk'.trParams({'name': '${saved['brandName']}'}),
      'medicines.remove'.tr,
    )) {
      return;
    }
    try {
      await _api.delete('doctor/medicine/saved/${saved['id']}');
      showDone('medicines.removed'.tr);
      await _reload?.call();
    } catch (e) {
      showError(e);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('more.medicines'.tr)),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _add,
        icon: const Icon(Icons.add),
        label: Text('rx.addMedicine'.tr),
      ),
      body: AsyncBody<List<Json>>(
        load: () async =>
            ((await _api.get('doctor/medicine/saved')) as List).cast<Json>(),
        builder: (context, items, reload) {
          _reload = reload;
          if (items.isEmpty) {
            return ListView(
              children: [
                Padding(
                  padding: const EdgeInsets.all(32),
                  child: Text(
                    'medicines.empty'.tr,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: AppColors.textMuted),
                  ),
                ),
              ],
            );
          }
          return ListView(
            padding: const EdgeInsets.only(bottom: 88),
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
                child: Text(
                  '${'medicines.onList'.tr}: ${items.length}',
                  style: const TextStyle(color: AppColors.textMuted),
                ),
              ),
              for (final m in items)
                Card(
                  margin: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 5,
                  ),
                  child: ListTile(
                    title: Text(
                      '${m['brandName']}',
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                    subtitle: Text(
                      [
                        medicineSummary({
                          'strength': m['strength'],
                          'dosage': m['dosage'],
                        }),
                        medicineSummary({
                          'frequency': m['frequency'],
                          'duration': m['duration'],
                          'instruction': m['instruction'],
                        }),
                      ].where((t) => t.isNotEmpty).join('\n'),
                    ),
                    onTap: () => _edit(m),
                    trailing: IconButton(
                      tooltip: 'medicines.remove'.tr,
                      icon: const Icon(
                        Icons.delete_outline,
                        color: AppColors.danger,
                      ),
                      onPressed: () => _remove(m),
                    ),
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}
