import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/widgets/async_body.dart';

/// The doctor's staff accounts (doctors only): list, add, switch on or off.
class StaffPage extends StatefulWidget {
  const StaffPage({super.key});

  @override
  State<StaffPage> createState() => _StaffPageState();
}

class _StaffPageState extends State<StaffPage> {
  var _tick = 0;

  ApiClient get _api => Get.find<ApiClient>();

  Future<void> _add() async {
    final name = TextEditingController();
    final mobile = TextEditingController();
    final password = TextEditingController();
    final ok = await Get.dialog<bool>(
      AlertDialog(
        title: Text('staff.add'.tr),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: name,
                decoration: InputDecoration(labelText: 'patient.name'.tr),
              ),
              TextField(
                controller: mobile,
                keyboardType: TextInputType.phone,
                decoration: InputDecoration(labelText: 'patient.mobile'.tr),
              ),
              TextField(
                controller: password,
                obscureText: true,
                decoration: InputDecoration(labelText: 'login.password'.tr),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Get.back(result: false),
            child: Text('common.cancel'.tr),
          ),
          FilledButton(
            onPressed: () => Get.back(result: true),
            child: Text('common.save'.tr),
          ),
        ],
      ),
    );
    final body = {
      'name': name.text.trim(),
      'mobile': mobile.text.trim(),
      'password': password.text,
    };
    name.dispose();
    mobile.dispose();
    password.dispose();
    if (ok != true) return;
    try {
      await _api.post('doctor/doctor-staff', body: body);
      showDone('staff.added'.tr);
      if (mounted) setState(() => _tick++);
    } catch (e) {
      showError(e);
    }
  }

  Future<void> _toggle(Json s, bool active) async {
    try {
      await _api.patch(
        'doctor/doctor-staff/${s['id']}',
        body: {'isActive': active},
      );
      if (mounted) setState(() => _tick++);
    } catch (e) {
      showError(e);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('more.staff'.tr)),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _add,
        icon: const Icon(Icons.person_add_alt),
        label: Text('staff.add'.tr),
      ),
      body: AsyncBody<List<Json>>(
        key: ValueKey(_tick),
        load: () async {
          final data = await _api.get(
            'doctor/doctor-staff',
            query: {'limit': 100},
          ) as Json;
          return (data['items'] as List).cast<Json>();
        },
        builder: (context, items, reload) {
          if (items.isEmpty) return EmptyView(text: 'staff.none'.tr);
          return ListView(
            padding: const EdgeInsets.only(bottom: 90),
            children: [
              for (final s in items)
                SwitchListTile(
                  title: Text('${s['name']}'),
                  subtitle: Text('${s['mobile']}'),
                  value: s['isActive'] == true,
                  onChanged: (v) => _toggle(s, v),
                ),
            ],
          );
        },
      ),
    );
  }
}
