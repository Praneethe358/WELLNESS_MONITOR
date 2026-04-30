import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the wellness dashboard', () => {
  render(<App />);

  expect(screen.getByText(/Academic Wellness Monitor/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Daily Check-in/i })).toBeInTheDocument();
});
