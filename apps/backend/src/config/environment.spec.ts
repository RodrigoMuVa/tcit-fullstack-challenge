import { readHttpSettings } from './environment';

describe('HTTP listener settings (AUD-01)', () => {
  it('defaults to IPv4 loopback and retains the local port and frontend origin', () => {
    expect(readHttpSettings({})).toMatchObject({
      host: '127.0.0.1',
      port: 3000,
      frontendOrigin: 'http://localhost:5173',
    });
  });

  it('allows an explicit wildcard for a container', () => {
    expect(
      readHttpSettings({
        HOST: '0.0.0.0',
        PORT: '4300',
        CORS_ORIGIN: 'http://127.0.0.1:4317',
      }),
    ).toMatchObject({
      host: '0.0.0.0',
      port: 4300,
      frontendOrigin: 'http://127.0.0.1:4317',
    });
  });

  it.each(['', '0.0.0.0:3000', 'https://127.0.0.1', 'invalid'])(
    'rejects invalid HOST %j without binding',
    (HOST) => {
      expect(() => readHttpSettings({ HOST })).toThrow(
        'HOST must be an IPv4 or IPv6 address.',
      );
    },
  );
});
