import 'package:flutter/material.dart';
import 'package:get/get.dart';

import 'patients_page.dart';

/// Chooses one of the doctor's patients and returns it.
class PatientPicker extends StatelessWidget {
  const PatientPicker({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('booking.choosePatient'.tr)),
      body: const PatientList(pick: true),
    );
  }
}
