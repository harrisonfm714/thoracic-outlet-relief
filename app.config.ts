import app from './app.json';

const baseUrl = process.env.EXPO_BASE_URL?.trim().replace(/\/+$/, '');

export default {
  expo: {
    ...app.expo,
    experiments: {
      ...(baseUrl ? { baseUrl } : {}),
    },
  },
};
