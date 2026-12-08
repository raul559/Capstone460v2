import { fireEvent, render, screen } from '@testing-library/react-native';

import { SegmentedControl, type SegmentedOption } from '@/components/ui/segmented-control';
import { ThemePreferenceProvider } from '@/providers/theme-preference';

// Jest has no native worklets runtime, and Reanimated 4's bundled mock still
// initializes the native module. These tests cover selection behavior, not the
// slide animation, so stub only the APIs the component uses.
jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: () => true,
    useAnimatedStyle: (styleFactory: () => object) => styleFactory(),
    withTiming: (target: number) => target,
    useSharedValue: (initial: number) => {
      let current = initial;
      return {
        get: () => current,
        set: (next: number) => {
          current = next;
        },
      };
    },
  };
});

type Choice = 'one' | 'two' | 'three';

const OPTIONS: readonly SegmentedOption<Choice>[] = [
  { value: 'one', label: 'One', icon: 'sun' },
  { value: 'two', label: 'Two', icon: 'moon' },
  { value: 'three', label: 'Three', icon: 'contrast' },
];

async function renderControl(value: Choice, onChange = jest.fn()) {
  await render(
    <ThemePreferenceProvider>
      <SegmentedControl
        options={OPTIONS}
        value={value}
        onChange={onChange}
        accessibilityLabel="Choices"
      />
    </ThemePreferenceProvider>,
  );
  return onChange;
}

describe('SegmentedControl', () => {
  it('exposes a labelled group with one radio per option', async () => {
    await renderControl('one');

    // The group stays non-accessible so each segment remains reachable on iOS,
    // which means getByRole cannot match it; find it by its label instead.
    expect(screen.getByLabelText('Choices')).toBeOnTheScreen();
    expect(screen.getAllByRole('radio')).toHaveLength(OPTIONS.length);
  });

  it('marks only the selected option as checked', async () => {
    await renderControl('two');

    expect(screen.getByRole('radio', { name: 'Two' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'One' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Three' })).not.toBeChecked();
  });

  it('reports the pressed option value', async () => {
    const onChange = await renderControl('one');

    await fireEvent.press(screen.getByRole('radio', { name: 'Three' }));

    expect(onChange).toHaveBeenCalledWith('three');
  });
});
