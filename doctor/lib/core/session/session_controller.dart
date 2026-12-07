import 'package:get/get.dart';

import '../api/api_client.dart';

/// Who is signed in: a doctor or one of their staff.
class SessionController extends GetxController {
  SessionController(this.api);

  final ApiClient api;
  final user = Rxn<Json>();

  bool get signedIn => user.value != null;
  bool get isStaff => user.value?['type'] == 'DOCTOR_STAFF';
  bool get isDoctor => user.value?['type'] == 'DOCTOR';
  String get name => (user.value?['name'] as String?) ?? '';

  Future<void> signIn({
    required bool staff,
    required String identifier,
    required String password,
  }) async {
    final role = staff ? 'doctor-staff' : 'doctor';
    final data = await api.send(
      'POST',
      'auth/$role/login',
      body: {'identifier': identifier.trim(), 'password': password},
      signedIn: false,
    ) as Json;
    await api.keep(role, data);
    user.value = data['user'] as Json;
  }

  /// Picks up where the person left off. False when there is nothing to
  /// pick up or the server says the session has ended.
  Future<bool> restore() async {
    if (!api.hasSession) return false;
    try {
      user.value = await api.get('auth/doctor/session') as Json;
      return true;
    } on ApiException catch (e) {
      // No connection: keep the session and let the screens say so.
      if (e.offline) {
        return true;
      }
      return false;
    }
  }

  Future<void> signOut() async {
    final token = api.refreshToken;
    final role = api.role;
    try {
      if (token != null) {
        await api.post('auth/$role/logout', body: {'refreshToken': token});
      }
    } on ApiException {
      // Leaving works even when the server cannot be reached.
    }
    await clear();
  }

  Future<void> clear() async {
    await api.forget();
    user.value = null;
  }
}
