# How the doctor app is laid out

```
lib/
  main.dart            starts the app
  app/                 the app itself and its routes
  core/                used by every feature
    theme/             colours and the look of widgets
    i18n/              English and Bangla words, and the chosen language
    widgets/           shared widgets
  features/<name>/     one folder per feature: its screens, and later its
                       controllers, models and API calls
```

Rules:

- A feature may use `core/`, not another feature's insides.
- Words on screen go through `'some.key'.tr`, added to both `en_us.dart` and `bn_bd.dart`.
- Colours and shapes come from `core/theme/`, not from the screen.
- GetX is used for state, navigation and translations.
