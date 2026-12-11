import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../appointments/appointments_page.dart';
import '../dashboard/dashboard_page.dart';
import '../patients/patients_page.dart';
import '../queue/queue_page.dart';
import '../more/more_page.dart';

/// The frame of the signed-in app: a title and the bottom bar.
class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  static const _tabs = [
    (
      key: 'nav.dashboard',
      icon: Icons.dashboard_outlined,
      selected: Icons.dashboard,
      page: DashboardPage(),
    ),
    (
      key: 'nav.appointments',
      icon: Icons.event_note_outlined,
      selected: Icons.event_note,
      page: AppointmentsPage(),
    ),
    (
      key: 'queue.title',
      icon: Icons.format_list_numbered,
      selected: Icons.format_list_numbered,
      page: QueuePage(),
    ),
    (
      key: 'nav.patients',
      icon: Icons.people_outline,
      selected: Icons.people,
      page: PatientsPage(),
    ),
    (
      key: 'nav.more',
      icon: Icons.menu,
      selected: Icons.menu_open,
      page: MorePage(),
    ),
  ];

  var _index = 0;

  @override
  Widget build(BuildContext context) {
    final tab = _tabs[_index];
    return Scaffold(
      appBar: AppBar(title: Text(tab.key.tr)),
      body: SafeArea(child: tab.page),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (index) => setState(() => _index = index),
        destinations: [
          for (final t in _tabs)
            NavigationDestination(
              icon: Icon(t.icon),
              selectedIcon: Icon(t.selected),
              label: t.key.tr,
            ),
        ],
      ),
    );
  }
}
