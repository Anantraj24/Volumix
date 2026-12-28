# Product evidence

Main and the released v2.0 resolve to cdeac2e7789f5dedccb1c603af79bddd3d845dcd at review. GitHub's latest stable release has one APK, Volumix_V2.0_Stable.apk, 74,405,809 bytes. The official asset returned HTTP 200 after redirect. Android minimum is API 24 from android/app/build.gradle.

| Claim | Source at v2.0 | Limits |
| --- | --- | --- |
| Six volume streams and system updates | lib/core/constants/audio_stream_types.dart, Android VolumeManager/VolumeObserver/VolumePlatformChannel | Supported streams and step counts are device-dependent. Android can link ring and notification. |
| Master, mute and restore | lib/state/volume_controller.dart, Android VolumeManager | Master sets a percentage on each supported stream; displayed average prefers media, ring, notification, alarm. Snapshot belongs to mute-all; a single-stream unmute uses an approximate midpoint. |
| Presets | lib/models/volume_preset.dart, lib/state/presets_controller.dart and volume_controller.dart | 25/50/75/100 are the actual built-ins; README's named profiles are not used. Notification and system follow media on apply. Custom fields: Media, Ring, Alarm, Call. |
| Quick and drawer controls | lib/screens/quick_controls_screen.dart, notification_controls_screen.dart, native service and receiver, notification RemoteViews | Expanded rows are Media, Ring, Alarm and Call. Compact display uses Media, with optional percentage badge. Muting and step buttons are device-controlled. |
| Local settings, optional permissions | pubspec.yaml, lib/services/preferences_service.dart, AndroidManifest.xml, BootReceiver | No INTERNET permission in the release manifest. Notification permission on Android 13+, optional DND policy access, foreground service for drawer, conditional restore after reboot. No promise of identical OEM behavior. |
| Branding and illustrations | assets/icons/app_icon.png, lib/theme and screenshots-related source screens | No authentic screenshots tracked or attached. Flutter/Android emulator not available here. The gallery uses labeled source-based illustrations. |

Unsupported and not advertised: per-app control, gain/amplification, equalization, guaranteed power or latency improvements, ratings and download counts.
