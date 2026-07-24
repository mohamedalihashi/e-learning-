import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppLayout } from '../components/layout/app-layout';
import { HomePage } from './home';

describe('HomePage', () => {
  it('renders the Horseed Academy homepage', () => {
    const router = createMemoryRouter([
      {
        path: '/',
        element: <AppLayout />,
        children: [{ index: true, element: <HomePage /> }]
      }
    ]);
    render(<RouterProvider router={router} />);
    expect(screen.getAllByText('Horseed Academy').length).toBeGreaterThan(0);
    expect(screen.getByRole('search')).toBeInTheDocument();
  });
});
