# AudioPlaylist never reports its end over AirPlay

When an iPhone sends its sound to an AirPlay device, `AudioPlaylist` in `expo-audio` doesn't send `didJustFinish` and doesn't start again with `loop: 'all'`.

You need a physical iPhone and an AirPlay receiver, for example a Mac with AirPlay Receiver turned on.

## Steps

1. `npm install`
2. `npx expo prebuild -p ios`, then choose your signing team in Xcode and change the bundle identifier if needed.
3. `npm run ios` and choose the iPhone.
4. Open Control Center and choose the AirPlay device as the output.
5. Return to the app and tap **Run**. It takes up to two minutes.

The app plays three one-second clips to the end 10 times, then plays the same clips with `loop: 'all'` and counts the restarts.

## Results

iPhone 13, iOS 27.2.1, Release build, MacBook Air as the AirPlay receiver:

| Version | Output | `didJustFinish` received | Restarts with `loop: 'all'` |
| --- | --- | --- | --- |
| expo-audio 58.0.12 | iPhone speaker | 10 of 10 | 10 of 10 |
| expo-audio 58.0.12 | AirPlay, two runs | **1 of 20** | **0 of 20** |
| expo-audio 58.0.12, patched | iPhone speaker | 10 of 10 | 10 of 10 |
| expo-audio 58.0.12, patched | AirPlay | 10 of 10 | 10 of 10 |
| expo-audio 59.0.4 | iPhone speaker | 9 of 10 | 10 of 10 |
| expo-audio 59.0.4 | AirPlay | **0 of 10** | **0 of 10** |
| expo-audio 59.0.4, patched | iPhone speaker | 19 of 20 | 20 of 20 |
| expo-audio 59.0.4, patched | AirPlay | 10 of 10 | 10 of 10 |

The single misses on the speaker with 59.0.4 happen with and without the patch, so they look like a separate problem.

The patch is one line, `avQueuePlayer.allowsExternalPlayback = false`. To apply it, run `npx patch-package` and build again. `package.json` builds `expo-audio` from source so that the patch takes effect.

To test SDK 59, run `npm install expo@next && npx expo install --fix`, delete `ios`, and start again from step 2. The patch file is only for 58.0.12. On 59.0.4, add the same line by hand in `ios/ExpoAudio/AudioModule.swift`.
