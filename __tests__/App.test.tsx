import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import App from '../App';

// Mock react-native and expo-av modules
jest.mock('expo-av', () => ({
	Audio: {
		Sound: jest.fn().mockImplementation(() => ({
			playAsync: jest.fn(),
			pauseAsync: jest.fn(),
			setPositionAsync: jest.fn(),
			unloadAsync: jest.fn(),
			setOnPlaybackStatusUpdate: jest.fn(),
		})),
		setAudioModeAsync: jest.fn(),
	},
}));

// Mock icons
jest.mock('../constants/icons', () => ({
	play: 1,
	pause: 2,
	rewind: 3,
	forward: 4,
}));

// Mock transcript
jest.mock('../transcript.json', () => ({
	pause: 250,
	speakers: [
		{
			name: 'John',
			phrases: [
				{ words: 'this is one phrase.', time: 1474 },
				{ words: 'now the second phrase.', time: 1667 },
				{ words: 'end with last phrase.', time: 1214 },
			],
		},
		{
			name: 'Jack',
			phrases: [
				{ words: 'another speaker here.', time: 1570 },
				{ words: 'saying her second phrase.', time: 1989 },
				{ words: 'and eventually finishing up.', time: 1486 },
			],
		},
	],
}));

describe('App', () => {

	it('renders play, pause, rewind, and forward buttons', async () => {
		const { getByTestId } = render(<App />);
		expect(getByTestId('play-pause-btn')).toBeTruthy();
		expect(getByTestId('rewind-btn')).toBeTruthy();
		expect(getByTestId('forward-btn')).toBeTruthy();
	});

	it('toggles play and pause', async () => {
		const { getByTestId } = render(<App />);
		const playPauseBtn = getByTestId('play-pause-btn');
		// Simulate play
		await act(async () => {
			fireEvent.press(playPauseBtn);
		});
		// Simulate pause
		await act(async () => {
			fireEvent.press(playPauseBtn);
		});
	});

	it('rewind and forward buttons are pressable', async () => {
		const { getByTestId } = render(<App />);
		const rewindBtn = getByTestId('rewind-btn');
		const forwardBtn = getByTestId('forward-btn');
		await act(async () => {
			fireEvent.press(rewindBtn);
			fireEvent.press(forwardBtn);
		});
	});

	it('shows time and progress bar', async () => {
		const { getAllByText } = render(<App />);
		// Should show at least two time labels (start and end)
		expect(getAllByText(/\d{2}:\d{2}/).length).toBeGreaterThanOrEqual(2);
	});
});
