import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/session/session_controller.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/booking_page.dart';

/// Starts a booking with one doctor: makes them the doctor the patient acts
/// with, then opens the booking screens.
Future<void> bookWith(Json doctor) async {
  if (doctor['canBook'] == false) {
    showError(ApiException(400, ['doctor.cannotBook'.tr]));
    return;
  }
  final session = Get.find<SessionController>();
  try {
    if (session.doctorId != doctor['id']) {
      await session.chooseDoctor(doctor['id'] as int);
    }
    await Get.to<void>(() => const BookingPage());
  } catch (e) {
    showError(e);
  }
}
