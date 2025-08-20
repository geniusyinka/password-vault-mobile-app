import { supabase } from '../libs/supabase';
import { Session } from '@supabase/supabase-js';

// Supabase Auth Service
export class SupabaseAuthService {
  private static instance: SupabaseAuthService;
  private session: Session | null = null;

  private constructor() {
    // Private constructor for singleton pattern
    // Initialize listener for auth state changes
    this.setupAuthListener();
  }

  public static getInstance(): SupabaseAuthService {
    if (!SupabaseAuthService.instance) {
      SupabaseAuthService.instance = new SupabaseAuthService();
    }
    return SupabaseAuthService.instance;
  }

  private setupAuthListener() {
    // Listen for auth state changes
    supabase.auth.onAuthStateChange((event, session) => {
      this.session = session;
      console.log('Supabase auth event:', event);
    });
  }

  // Check if user is authenticated
  public async checkAuthentication(): Promise<boolean> {
    try {
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Auth check failed:', error.message);
        return false;
      }
      
      this.session = data.session;
      return !!data.session;
    } catch (error) {
      console.error('Authentication check failed:', error);
      return false;
    }
  }

  // User login with email and password
  public async login(email: string, password: string): Promise<boolean> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        console.error('Login failed:', error.message);
        return false;
      }
      
      this.session = data.session;
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  }

  // User signup with email and password
  public async signup(email: string, password: string): Promise<boolean> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
      
      if (error) {
        console.error('Signup failed:', error.message);
        return false;
      }
      
      // Note: For email confirmation, user might not be immediately signed in
      // You might want to show a message to check email if email confirmation is enabled
      return true;
    } catch (error) {
      console.error('Signup failed:', error);
      return false;
    }
  }

  // User logout
  public async logout(): Promise<boolean> {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Logout failed:', error.message);
        return false;
      }
      
      this.session = null;
      return true;
    } catch (error) {
      console.error('Logout failed:', error);
      return false;
    }
  }

  // Get current user data
  public getUserData(): any {
    return this.session?.user || null;
  }

  // Check if user is authenticated
  public isUserAuthenticated(): boolean {
    return !!this.session;
  }
} 