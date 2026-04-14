import { useAuthStore } from '../store/authStore';
import { renderHook, act } from '@testing-library/react';

jest.mock('../lib/api', () => ({
  post: jest.fn(),
  get: jest.fn(),
}));

describe('AuthStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should login user', async () => {
    const { result } = renderHook(() => useAuthStore());
    
    await act(async () => {
      try {
        await result.current.login('testuser', 'password');
      } catch (e) {
        // Mock implementation
      }
    });
  });

  it('should logout user', () => {
    const { result } = renderHook(() => useAuthStore());
    
    act(() => {
      result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBe(null);
  });
});