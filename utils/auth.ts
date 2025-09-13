import * as SecureStore from 'expo-secure-store';
import { makeRedirectUri } from 'expo-auth-session';
import * as QueryParams from 'expo-auth-session/build/QueryParams';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from '~/lib/supabase';
import * as Crypto from 'expo-crypto';

// WebBrowser.maybeCompleteAuthSession()
const redirectTo = makeRedirectUri();

const createSessionFromUrl = async (url: string) => {
  const { params, errorCode } = QueryParams.getQueryParams(url);

  if (errorCode) throw new Error(errorCode);
  const { access_token, refresh_token } = params;

  if (!access_token) return;

  const { data, error } = await supabase.auth.setSession({
    access_token,
    refresh_token,
  });
  if (error) throw error;
  return data.session;
};

export const performGoogleOAuth = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: {
        prompt: "select_account",
        access_type: "offline"
      }
    },
  });
  if (error) throw error;

  const res = await WebBrowser.openAuthSessionAsync(data?.url ?? '', redirectTo);

  if (res.type === 'success') {
    const { url } = res;
    return await createSessionFromUrl(url);
  }
};


// Keep the existing Facebook and Discord functions unchanged
export const performFacebookOAuth = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'facebook',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });
  if (error) throw error;

  const res = await WebBrowser.openAuthSessionAsync(data?.url ?? '', redirectTo);

  if (res.type === 'success') {
    const { url } = res;
    return await createSessionFromUrl(url);
  }
};

export const performDiscordOAuth = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'discord',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });
  if (error) throw error;

  const res = await WebBrowser.openAuthSessionAsync(data?.url ?? '', redirectTo);

  if (res.type === 'success') {
    const { url } = res;
    return await createSessionFromUrl(url);
  }
};

export default class Auth {
    private tokenKey: string;

    constructor(tokenKey: string = 'jwt') {
        this.tokenKey = tokenKey;
    }

  getToken(): string | null {
    try {
      return SecureStore.getItem(this.tokenKey);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  setToken(value: string): void {
    try {
      SecureStore.setItem(this.tokenKey, value);
    } catch (error) {
      console.error('Error setting token:', error);
    }
  }

  async clearToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(this.tokenKey);
    } catch (error) {
      console.error('Error clearing token:', error);
    }
  }
}