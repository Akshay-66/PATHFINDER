import { UserContext } from "../types";

const STORAGE_KEY = 'pathfinder_user';

export const storageService = {
  saveUser: (user: UserContext) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch (e) {
      console.error("Failed to save user", e);
    }
  },

  getUser: (): UserContext | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error("Failed to load user", e);
      return null;
    }
  },

  clearUser: () => {
    localStorage.removeItem(STORAGE_KEY);
  },

  updateStats: (user: UserContext, hoursToAdd: number): UserContext => {
    const today = new Date().toISOString().split('T')[0];
    const newStreak = user.last_login_date === today 
      ? user.streak 
      : (new Date(user.last_login_date).getTime() >= new Date(Date.now() - 86400000 * 2).getTime() ? user.streak + 1 : 1);

    const updatedUser: UserContext = {
      ...user,
      total_hours_learned: Number((user.total_hours_learned + hoursToAdd).toFixed(1)),
      streak: newStreak,
      last_login_date: today
    };

    storageService.saveUser(updatedUser);
    return updatedUser;
  }
};