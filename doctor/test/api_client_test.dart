import 'dart:convert';

import 'package:doctor_app/core/api/api_client.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<ApiClient> client(Transport transport) async {
  SharedPreferences.setMockInitialValues({
    'accessToken': 'old',
    'refreshToken': 'r1',
    'role': 'doctor-staff',
  });
  return ApiClient(await SharedPreferences.getInstance(), transport: transport);
}

void main() {
  test('renews an expired token once and repeats the request', () async {
    final calls = <String>[];
    final api = await client((method, uri, headers, body) async {
      calls.add('$method ${uri.path} ${headers['authorization'] ?? ''}');
      if (uri.path.endsWith('/auth/doctor-staff/refresh')) {
        return RawResponse(
          201,
          jsonEncode({'accessToken': 'new', 'refreshToken': 'r2'}),
        );
      }
      return headers['authorization'] == 'Bearer new'
          ? RawResponse(200, jsonEncode({'ok': true}))
          : const RawResponse(401, '{"message":"expired"}');
    });
    expect(await api.get('doctor/thing'), {'ok': true});
    expect(calls, [
      'GET /api/doctor/thing Bearer old',
      'POST /api/auth/doctor-staff/refresh ',
      'GET /api/doctor/thing Bearer new',
    ]);
    expect(api.refreshToken, 'r2');
  });

  test('a failed renewal ends the session', () async {
    final api = await client(
      (method, uri, headers, body) async =>
          const RawResponse(401, '{"message":"expired"}'),
    );
    var left = false;
    api.onSignedOut = () => left = true;
    await expectLater(api.get('doctor/thing'), throwsA(isA<ApiException>()));
    expect(left, isTrue);
    expect(api.hasSession, isFalse);
  });

  test(
    'a message list becomes one text, a dead connection is offline',
    () async {
      final api = await client(
        (method, uri, headers, body) async => const RawResponse(
          400,
          '{"message":["name must not be empty","mobile is invalid"]}',
        ),
      );
      try {
        await api.post('doctor/patient', body: {});
        fail('should throw');
      } on ApiException catch (e) {
        expect(e.status, 400);
        expect(e.message, contains('name must not be empty'));
      }
      final down = await client(
        (method, uri, headers, body) async =>
            throw ApiException(0, ['offline']),
      );
      try {
        await down.get('x');
        fail('should throw');
      } on ApiException catch (e) {
        expect(e.offline, isTrue);
      }
    },
  );
}
