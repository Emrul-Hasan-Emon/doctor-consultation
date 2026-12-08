import 'package:get/get.dart';

import '../api/api_client.dart';

/// Who is signed in: a patient, and the doctor they chose.
class SessionController extends GetxController {
  SessionController(this.api);

  final ApiClient api;
  final user = Rxn<Json>();

  bool get signedIn => user.value != null;
  String get name => (user.value?['name'] as String?) ?? '';
  String get mobile => (user.value?['mobile'] as String?) ?? '';

  /// A patient who just registered is named by their number until they say
  /// who they are.
  bool get profileIncomplete => name.isEmpty || name == mobile;

  /// The doctor chosen at sign in; null until one is chosen.
  int? get doctorId => user.value?['doctorId'] as int?;

  /// Sends a sign in code. The answer is the same for every number.
  Future<void> requestCode(String mobile) async {
    await api.send(
      'POST',
      'auth/patient/otp/request',
      body: {'mobile': mobile.trim()},
      signedIn: false,
    );
  }

  Future<void> verify(String mobile, String code) async {
    final data = await api.send(
      'POST',
      'auth/patient/otp/verify',
      body: {'mobile': mobile.trim(), 'code': code.trim()},
      signedIn: false,
    ) as Json;
    await api.keep('patient', data);
    user.value = data['user'] as Json;
  }

  /// Chooses the doctor to book with. The tokens are replaced.
  Future<void> chooseDoctor(int id) async {
    final data = await api.post(
      'auth/patient/select-doctor',
      body: {'doctorId': id, 'refreshToken': api.refreshToken},
    ) as Json;
    await api.keep('patient', data);
    user.value = data['user'] as Json;
  }

  /// Picks up where the person left off. False when there is nothing to
  /// pick up or the server says the session has ended.
  Future<bool> restore() async {
    if (!api.hasSession) return false;
    try {
      user.value = await api.get('auth/patient/session') as Json;
      return true;
    } on ApiException catch (e) {
      // No connection: keep the session and let the screens say so.
      return e.offline;
    }
  }

  /// After the profile changed: show the new name everywhere.
  void renamed(String name) {
    final current = user.value;
    if (current != null) user.value = {...current, 'name': name};
  }

  Future<void> signOut() async {
    final token = api.refreshToken;
    try {
      if (token != null) {
        await api.post('auth/patient/logout', body: {'refreshToken': token});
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
