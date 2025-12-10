import Settings from '@src/models/settings';
import http from '../http';
import { API_URLS } from '@src/constants/APIUrls';

export const getSettings = () => {
  return http.get(API_URLS.SYSTEM_CONFIGS).then(data => new Settings(data));
};
