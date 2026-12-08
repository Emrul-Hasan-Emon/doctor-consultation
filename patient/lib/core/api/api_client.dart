import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:shared_preferences/shared_preferences.dart';

typedef Json = Map<String, dynamic>;

/// A failed call. `status` 0 means the server could not be reached.
class ApiException implements Exception {
  ApiException(this.status, this.messages);

  final int status;
  final List<String> messages;

  bool get offline => status == 0;
  String get message =>
      messages.isEmpty ? 'Something went wrong' : messages.first;

  @override
  String toString() => message;
}

class RawResponse {
  const RawResponse(this.status, this.body);

  final int status;
  final String body;
}

/// Sends one request. Tests swap in a pretend server.
///
/// `body` is text (JSON) or bytes (an uploaded file), or null.
typedef Transport = Future<RawResponse> Function(
  String method,
  Uri uri,
  Map<String, String> headers,
  Object? body,
);

Future<RawResponse> ioTransport(
  String method,
  Uri uri,
  Map<String, String> headers,
  Object? body,
) async {
  final client = HttpClient()..connectionTimeout = const Duration(seconds: 10);
  try {
    final request = await client.openUrl(method, uri);
    headers.forEach(request.headers.set);
    if (body is String) request.add(utf8.encode(body));
    if (body is List<int>) request.add(body);
    final response = await request.close().timeout(const Duration(seconds: 30));
    final text = await response.transform(utf8.decoder).join();
    return RawResponse(response.statusCode, text);
  } on SocketException {
    throw ApiException(0, ['Cannot reach the server. Check the connection.']);
  } on TimeoutException {
    throw ApiException(0, ['The server took too long to answer.']);
  } on HandshakeException {
    throw ApiException(0, ['Cannot make a secure connection to the server.']);
  } finally {
    client.close(force: true);
  }
}

/// The one door to the server: adds the sign in, renews it once when it has
/// run out, and turns every failure into an [ApiException].
class ApiClient {
  ApiClient(this._preferences, {Transport? transport})
    : _transport = transport ?? ioTransport;

  /// An emulator reaches the computer at 10.0.2.2. A phone needs the
  /// computer's own address: set it under More, Server.
  ///
  /// A build can set its own with `--dart-define=API_BASE=http://192.168.0.5:3001`.
  static const defaultBase = String.fromEnvironment(
    'API_BASE',
    defaultValue: 'http://10.0.2.2:3001',
  );

  static const _base = 'apiBase';
  static const _access = 'accessToken';
  static const _refresh = 'refreshToken';
  static const _role = 'role';

  final SharedPreferences _preferences;
  final Transport _transport;
  Future<bool>? _renewing;

  /// Called when the session has ended for good.
  void Function()? onSignedOut;

  String get baseUrl => (_preferences.getString(_base) ?? defaultBase)
      .replaceAll(RegExp(r'/+$'), '');
  Future<void> setBaseUrl(String value) => value.trim().isEmpty
      ? _preferences.remove(_base)
      : _preferences.setString(_base, value.trim());

  bool get hasSession => _preferences.getString(_refresh) != null;

  /// `doctor` or `doctor-staff`: the part of the sign in path.
  String get role => _preferences.getString(_role) ?? 'doctor';

  Future<void> keep(String role, Json tokens) async {
    await _preferences.setString(_role, role);
    await _preferences.setString(_access, tokens['accessToken'] as String);
    await _preferences.setString(_refresh, tokens['refreshToken'] as String);
  }

  Future<void> forget() async {
    await _preferences.remove(_access);
    await _preferences.remove(_refresh);
    await _preferences.remove(_role);
  }

  String? get refreshToken => _preferences.getString(_refresh);

  Future<dynamic> get(String path, {Map<String, Object?>? query}) =>
      send('GET', path, query: query);
  Future<dynamic> post(String path, {Object? body}) =>
      send('POST', path, body: body ?? <String, Object?>{});
  Future<dynamic> patch(String path, {Object? body}) =>
      send('PATCH', path, body: body ?? <String, Object?>{});
  Future<dynamic> put(String path, {Object? body}) =>
      send('PUT', path, body: body ?? <String, Object?>{});
  Future<dynamic> delete(String path) => send('DELETE', path);

  /// Sends one file as a multipart form, with optional text fields.
  Future<dynamic> upload(
    String path, {
    required List<int> bytes,
    required String filename,
    Map<String, Object?> fields = const {},
  }) async {
    const boundary = '----patientapp7d3f1c';
    final head = StringBuffer();
    for (final e in fields.entries) {
      if (e.value == null) continue;
      head.write('--$boundary\r\n');
      head.write('Content-Disposition: form-data; name="${e.key}"\r\n\r\n');
      head.write('${e.value}\r\n');
    }
    head.write('--$boundary\r\n');
    head.write(
      'Content-Disposition: form-data; name="file"; filename="$filename"\r\n',
    );
    head.write('Content-Type: application/octet-stream\r\n\r\n');
    final body = <int>[
      ...utf8.encode(head.toString()),
      ...bytes,
      ...utf8.encode('\r\n--$boundary--\r\n'),
    ];
    final type = 'multipart/form-data; boundary=$boundary';
    var response = await _once(
      'POST',
      path,
      null,
      null,
      true,
      raw: body,
      type: type,
    );
    if (response.status == 401 && hasSession) {
      if (await _renew()) {
        response = await _once(
          'POST',
          path,
          null,
          null,
          true,
          raw: body,
          type: type,
        );
      }
      if (response.status == 401) {
        await forget();
        onSignedOut?.call();
      }
    }
    return _decode(response);
  }

  Future<dynamic> send(
    String method,
    String path, {
    Map<String, Object?>? query,
    Object? body,
    bool signedIn = true,
  }) async {
    var response = await _once(method, path, query, body, signedIn);
    if (response.status == 401 && signedIn && hasSession) {
      if (await _renew()) {
        response = await _once(method, path, query, body, signedIn);
      }
      if (response.status == 401) {
        await forget();
        onSignedOut?.call();
      }
    }
    return _decode(response);
  }

  Future<RawResponse> _once(
    String method,
    String path,
    Map<String, Object?>? query,
    Object? body,
    bool signedIn, {
    List<int>? raw,
    String? type,
  }) {
    final params = <String, String>{
      for (final e in (query ?? const <String, Object?>{}).entries)
        if (e.value != null && '${e.value}'.isNotEmpty) e.key: '${e.value}',
    };
    final uri = Uri.parse('$baseUrl/api/$path')
        .replace(queryParameters: params.isEmpty ? null : params);
    final headers = {
      'accept': 'application/json',
      if (raw != null) 'content-type': type!,
      if (body != null) 'content-type': 'application/json',
      if (signedIn && _preferences.getString(_access) != null)
        'authorization': 'Bearer ${_preferences.getString(_access)}',
    };
    return _transport(
      method,
      uri,
      headers,
      raw ?? (body == null ? null : jsonEncode(body)),
    );
  }

  /// One renewal at a time: a second request waits for the first.
  Future<bool> _renew() => _renewing ??= _doRenew().whenComplete(() {
    _renewing = null;
  });

  Future<bool> _doRenew() async {
    final token = refreshToken;
    if (token == null) return false;
    try {
      final response = await _once('POST', 'auth/$role/refresh', null, {
        'refreshToken': token,
      }, false);
      if (response.status != 200 && response.status != 201) return false;
      await keep(role, jsonDecode(response.body) as Json);
      return true;
    } on ApiException {
      return false;
    }
  }

  dynamic _decode(RawResponse response) {
    final ok = response.status >= 200 && response.status < 300;
    dynamic data;
    if (response.body.isNotEmpty) {
      try {
        data = jsonDecode(response.body);
      } on FormatException {
        data = null;
      }
    }
    if (ok) return data;
    final message = data is Map ? data['message'] : null;
    final messages = message is List
        ? message.map((m) => '$m').toList()
        : message is String
        ? [message]
        : ['The server answered with an error (${response.status}).'];
    throw ApiException(response.status, messages);
  }
}
