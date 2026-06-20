import { api } from './api.js';

export const messageService = {
  async conversation(userId) {
    const { data } = await api.get(`/messages/${userId}`);
    return data;
  },
  async send(payload) {
    const { data } = await api.post('/messages', payload);
    return data;
  }
};
