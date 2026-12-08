import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/widgets/language_action.dart';
import '../appointments/appointments_page.dart';
import '../calls/call_watcher.dart';
import '../doctors/doctors_tab.dart';
import '../more/more_page.dart';
import 'home_nav.dart';
import 'home_tab.dart';

/// The frame of the signed-in app: a title, the language switch and the
/// bottom bar.
class HomePage extends StatelessWidget {
  const HomePage({super.key});

  static const _tabs = [
    (
      key: 'nav.home',
      icon: Icons.home_outlined,
      selected: Icons.home,
      page: HomeTab(),
    ),
    (
      key: 'nav.doctors',
      icon: Icons.medical_services_outlined,
      selected: Icons.medical_services,
      page: DoctorsTab(),
    ),
    (
      key: 'nav.appointments',
      icon: Icons.event_note_outlined,
      selected: Icons.event_note,
      page: AppointmentsPage(),
    ),
    (
      key: 'nav.more',
      icon: Icons.menu,
      selected: Icons.menu_open,
      page: MorePage(),
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final nav = Get.put(HomeNav());
    return CallWatcher(
      child: Obx(() {
        final index = nav.tab.value;
        return Scaffold(
          appBar: AppBar(
            title: Text(_tabs[index].key.tr),
            actions: const [LanguageAction()],
          ),
          body: SafeArea(
            child: IndexedStack(
              index: index,
              children: [for (final t in _tabs) t.page],
            ),
          ),
          bottomNavigationBar: NavigationBar(
            selectedIndex: index,
            onDestinationSelected: (i) => nav.tab.value = i,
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
      }),
    );
  }
}
