// Les tests n'attendent pas : le faux serveur répond tout de suite.
import { mockServer } from '@/mock-api/server';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

beforeEach(() => {
  mockServer.reset();
  mockServer.latency = 0;
});
