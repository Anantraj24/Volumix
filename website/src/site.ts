export const repo = 'https://github.com/Anantraj24/Volumix'
export const releases = repo + '/releases'
export const issues = repo + '/issues'
export const icon = '/assets/volumix.webp'
export const navigation = [
  ['Features', '#features'], ['Try it', '#try'], ['Presets', '#presets'], ['FAQ', '#faq'],
] as const
export const installation = [
  ['Download the APK', 'Use the official GitHub release linked here.'],
  ['Open the file', 'Find the APK in your browser downloads or file manager.'],
  ['Allow this source if prompted', 'Android may ask whether this browser or file manager can install apps. Leave Play Protect on.'],
  ['Make it yours', 'Open Volumix and enable the optional controls you want.'],
] as const
export const permissions = [
  ['Notifications', 'On Android 13 and later, allow notifications if you want volume controls in the drawer. In-app controls do not depend on this permission.'],
  ['Do Not Disturb access', 'Optional policy access helps Volumix change protected levels when Android would otherwise block a change. Device and DND rules still apply.'],
  ['Background controls', 'A foreground service runs the persistent control panel while enabled. Android can restore it after reboot if it was enabled and the phone allows it.'],
  ['Local preferences', 'Custom presets, notification options and appearance settings are stored on your device. The released app does not declare internet access.'],
] as const
export const faq = [
  ['What is Volumix?', 'Volumix is an Android utility for changing media, ring, notification, alarm, voice call and system sound levels in one place.'],
  ['Does Volumix work offline?', 'Yes. The controls use Android’s local audio system; there is no account to sign into. Downloading or updating the APK requires internet access.'],
  ['Which Android versions are supported?', 'The v2.0 release requires Android 7.0 (API 24) or later. Available controls and step sizes depend on the phone.'],
  ['Why do ring and notification levels move together?', 'Some Android versions and manufacturers link these streams. Volumix uses the controls provided by Android and cannot override that linkage.'],
  ['Can I save my own presets?', 'Yes. Use Presets to save levels for media, ring, alarm and calls. In the app, notification and system use the media target when a preset is applied.'],
  ['Can I adjust volume from notifications?', 'Yes. Enable Persistent Notification in Settings and allow notifications when Android asks. You can choose which supported rows and controls appear.'],
  ['Does Volumix boost volume or change audio quality?', 'No. It changes Android stream levels within the device’s normal range. It does not amplify, equalise or set volume per app.'],
  ['How do I update or report a problem?', 'Get the latest stable APK from the official GitHub release and install it over the existing app. Report issues on GitHub with your Android version and steps to reproduce.'],
] as const
