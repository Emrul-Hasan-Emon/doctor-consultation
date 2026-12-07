import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../app/routes.dart';
import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';

/// The doctors a patient can book with. Choosing one sets who they act with.
class DoctorsPage extends StatelessWidget {
  const DoctorsPage({super.key});

  @override
  Widget build(BuildContext context) {
    final session = Get.find<SessionController>();
    return Scaffold(
      appBar: AppBar(title: Text('doctors.title'.tr)),
      body: AsyncBody<List<Json>>(
        load: () async =>
            (await session.api.get('patient/doctor') as List).cast<Json>(),
        builder: (context, doctors, reload) {
          if (doctors.isEmpty) return EmptyView(text: 'doctors.none'.tr);
          return ListView(
            padding: const EdgeInsets.all(12),
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(4, 0, 4, 12),
                child: Text('doctors.hint'.tr),
              ),
              for (final d in doctors)
                Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          pick(
                            d['name'] as String?,
                            d['nameBN'] as String?,
                            isBangla,
                          ),
                          style: Theme.of(context).textTheme.titleMedium,
                        ),
                        Text(
                          ((d['specialities'] as List).cast<Json>())
                              .map((s) => '${s['name']}')
                              .join(', '),
                          style: const TextStyle(color: AppColors.textMuted),
                        ),
                        Text(
                          ((d['degrees'] as List).cast<Json>())
                              .map((s) => '${s['name']}')
                              .join(', '),
                          style: const TextStyle(
                            color: AppColors.textMuted,
                            fontSize: 12,
                          ),
                        ),
                        const SizedBox(height: 10),
                        if (d['id'] == session.doctorId)
                          Text(
                            'doctors.current'.tr,
                            style: const TextStyle(
                              color: AppColors.brand,
                              fontWeight: FontWeight.w600,
                            ),
                          )
                        else
                          FilledButton(
                            onPressed: () async {
                              try {
                                await session.chooseDoctor(d['id'] as int);
                                await Get.offAllNamed<void>(Routes.home);
                              } catch (e) {
                                showError(e);
                              }
                            },
                            child: Text('doctors.choose'.tr),
                          ),
                      ],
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
