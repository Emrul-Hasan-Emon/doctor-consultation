import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../api/api_client.dart';
import '../theme/app_colors.dart';

/// A link as this phone can reach it: a server that wrote `localhost` into
/// its links is, from the phone, the server it is already talking to.
String? reachable(String? url) {
  if (url == null || url.isEmpty) return null;
  final link = Uri.tryParse(url);
  if (link == null || !(link.host == 'localhost' || link.host == '127.0.0.1')) {
    return url;
  }
  final base = Uri.tryParse(Get.find<ApiClient>().baseUrl);
  if (base == null) return url;
  return link
      .replace(scheme: base.scheme, host: base.host, port: base.port)
      .toString();
}

/// A round picture, or the first letters of the name when there is none.
class AppAvatar extends StatelessWidget {
  const AppAvatar({super.key, this.url, required this.name, this.radius = 24});

  final String? url;
  final String name;
  final double radius;

  String get _initials {
    final parts = name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty);
    return parts.take(2).map((p) => p.characters.first.toUpperCase()).join();
  }

  @override
  Widget build(BuildContext context) {
    final link = reachable(url);
    final fallback = CircleAvatar(
      radius: radius,
      backgroundColor: AppColors.brandTint,
      child: Text(
        _initials.isEmpty ? '?' : _initials,
        style: TextStyle(
          color: AppColors.brand,
          fontWeight: FontWeight.w700,
          fontSize: radius * 0.7,
        ),
      ),
    );
    if (link == null) return fallback;
    return ClipOval(
      child: SizedBox(
        width: radius * 2,
        height: radius * 2,
        child: Image.network(
          link,
          fit: BoxFit.cover,
          errorBuilder: (_, _, _) => fallback,
          loadingBuilder: (context, child, progress) =>
              progress == null ? child : fallback,
        ),
      ),
    );
  }
}
