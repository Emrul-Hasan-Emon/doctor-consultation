const _months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/// '2026-12-08' -> '8 Dec 2026'
String fmtDate(String? date) {
  if (date == null || date.length < 10) return '';
  final month = int.tryParse(date.substring(5, 7)) ?? 1;
  return '${int.parse(date.substring(8, 10))} ${_months[month - 1]} ${date.substring(0, 4)}';
}

/// '17:00:00' -> '5:00 PM'
String fmtTime(String? time) {
  if (time == null || time.length < 5) return '';
  final hour = int.parse(time.substring(0, 2));
  final h12 = hour % 12 == 0 ? 12 : hour % 12;
  return '$h12:${time.substring(3, 5)} ${hour < 12 ? 'AM' : 'PM'}';
}

/// An ISO moment in Dhaka time: '8 Dec 2026, 5:00 PM'.
String fmtMoment(String? iso) {
  if (iso == null) return '';
  final at = DateTime.parse(iso).toUtc().add(const Duration(hours: 6));
  final date =
      '${at.year}-${at.month.toString().padLeft(2, '0')}-${at.day.toString().padLeft(2, '0')}';
  final time =
      '${at.hour.toString().padLeft(2, '0')}:${at.minute.toString().padLeft(2, '0')}';
  return '${fmtDate(date)}, ${fmtTime(time)}';
}

String fmtMoney(num? amount) => amount == null ? '' : '৳${amount.round()}';

/// Today in Dhaka as 'YYYY-MM-DD'.
String todayDhaka([DateTime? now]) {
  final at = (now ?? DateTime.now()).toUtc().add(const Duration(hours: 6));
  return '${at.year}-${at.month.toString().padLeft(2, '0')}-${at.day.toString().padLeft(2, '0')}';
}

String addDays(String date, int days) {
  final d = DateTime.utc(
    int.parse(date.substring(0, 4)),
    int.parse(date.substring(5, 7)),
    int.parse(date.substring(8, 10)),
  ).add(Duration(days: days));
  return '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
}

/// 0 = Saturday ... 6 = Friday, as the server numbers the week.
int serverWeekday(String date) {
  final d = DateTime.utc(
    int.parse(date.substring(0, 4)),
    int.parse(date.substring(5, 7)),
    int.parse(date.substring(8, 10)),
  );
  return (d.weekday % 7 + 1) % 7;
}

const weekdayKeys = [
  'day.sat',
  'day.sun',
  'day.mon',
  'day.tue',
  'day.wed',
  'day.thu',
  'day.fri',
];

/// The name in the language shown: the Bangla one when it is Bangla and the
/// server has it.
String pick(String? name, String? nameBn, bool bangla) =>
    (bangla && nameBn != null && nameBn.isNotEmpty) ? nameBn : (name ?? '');
