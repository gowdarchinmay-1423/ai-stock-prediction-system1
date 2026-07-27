/**
 * @file services/userService.ts
 * User Profile & Preferences Service.
 */

import apiService from './apiService';
import authService from './authService';
import userRepository from './db/userRepository';
import { UserProfile } from '../types';

export class UserService {
  /**
   * Fetch user profile by ID
   */
  public async getProfile(userId: string): Promise<UserProfile | null> {
    try {
      return await apiService.get<UserProfile>(`/user/profile/${userId}`);
    } catch (e) {
      return userRepository.getProfile(userId);
    }
  }

  /**
   * Update user profile & risk preferences
   */
  public async updateProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile> {
    try {
      return await apiService.put<UserProfile>(`/user/profile/${userId}`, data);
    } catch (e) {
      return authService.updateProfile(userId, data);
    }
  }
}

export const userService = new UserService();
export default userService;
