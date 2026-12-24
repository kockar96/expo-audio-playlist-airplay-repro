import { createAudioPlaylist, setAudioModeAsync } from 'expo-audio';
import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

// Three one-second clips.
const sources = [require('./assets/a.wav'), require('./assets/b.wav'), require('./assets/c.wav')];
const ROUNDS = 10;
const TIMEOUT_MS = 8000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function createPlaylist(loop) {
  const playlist = createAudioPlaylist({ sources, loop, updateInterval: 50 });
  // iOS sends the sound to the chosen AirPlay device only for the app that owns the media controls.
  playlist.setActiveForLockScreen(true, { title: 'AirPlay repro' });
  return playlist;
}

// Resolves to whether an event that passes `test` arrives in time.
function waitFor(playlist, event, test) {
  return new Promise((resolve) => {
    const finish = (arrived) => {
      clearTimeout(timeout);
      subscription.remove();
      resolve(arrived);
    };
    const timeout = setTimeout(() => finish(false), TIMEOUT_MS);
    const subscription = playlist.addListener(event, (data) => test(data) && finish(true));
  });
}

// loop 'none': play to the end 10 times and count `didJustFinish`.
async function countFinishes(onCount) {
  const playlist = createPlaylist('none');
  let finishes = 0;
  for (let round = 1; round <= ROUNDS; round++) {
    playlist.play();
    if (await waitFor(playlist, 'playlistStatusUpdate', (s) => s.didJustFinish)) finishes++;
    onCount(`${finishes} of ${round}`);
    await wait(1000);
    playlist.skipTo(0);
  }
  playlist.destroy();
}

// loop 'all': play once and count how often it starts again from the first clip.
async function countRestarts(onCount) {
  const playlist = createPlaylist('all');
  playlist.play();
  let restarts = 0;
  onCount('0');
  while (
    restarts < ROUNDS &&
    (await waitFor(playlist, 'trackChanged', (e) => e.previousIndex === 2 && e.currentIndex === 0))
  ) {
    restarts++;
    onCount(`${restarts}`);
  }
  playlist.destroy();
}

export default function App() {
  const [state, setState] = useState('Ready');
  const [finishes, setFinishes] = useState('–');
  const [restarts, setRestarts] = useState('–');

  async function run() {
    setState('Running');
    await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'doNotMix' });
    await countFinishes(setFinishes);
    await wait(1000);
    await countRestarts(setRestarts);
    setState('Done');
  }

  return (
    <View style={styles.container}>
      <Button title="Run" onPress={run} disabled={state === 'Running'} />
      <Text>{state}</Text>
      <Text>loop 'none', didJustFinish received: {finishes}</Text>
      <Text>loop 'all', restarts (up to 10): {restarts}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 16, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
});
