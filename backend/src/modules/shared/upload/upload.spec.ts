import { detectImage } from './image-type';
import { LocalStorageDriver } from './local-storage.driver';

const bytes = (...head: number[]) =>
  Buffer.concat([Buffer.from(head), Buffer.alloc(16)]);

describe('detectImage', () => {
  it('recognizes jpg, png and webp by content', () => {
    expect(detectImage(bytes(0xff, 0xd8, 0xff))?.ext).toBe('jpg');
    expect(
      detectImage(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))?.ext,
    ).toBe('png');
    expect(detectImage(Buffer.from('RIFF\0\0\0\0WEBPVP8 ', 'ascii'))?.ext).toBe(
      'webp',
    );
  });
  it('refuses other content', () => {
    expect(detectImage(Buffer.from('<svg onload=alert(1)></svg>'))).toBeNull();
    expect(detectImage(Buffer.from('GIF89a..........'))).toBeNull();
    expect(detectImage(Buffer.alloc(2))).toBeNull();
  });
});

describe('LocalStorageDriver', () => {
  const driver = new LocalStorageDriver(
    'uploads',
    'http://api',
    's'.repeat(32),
  );
  const key = 'private/doctor/signature/a.png';
  const parts = async (seconds: number) => {
    const url = new URL(await driver.temporaryUrl(key, seconds));
    return {
      expires: Number(url.searchParams.get('expires')),
      signature: url.searchParams.get('signature') ?? '',
    };
  };

  it('accepts only its own unexpired signature for that file', async () => {
    const { expires, signature } = await parts(60);
    expect(driver.verify(key, expires, signature)).toBe(true);
    expect(driver.verify(key + 'x', expires, signature)).toBe(false);
    expect(driver.verify(key, expires + 1, signature)).toBe(false);
    const old = await parts(-1);
    expect(driver.verify(key, old.expires, old.signature)).toBe(false);
  });
  it('refuses keys that leave the upload folder', () => {
    expect(() => driver.pathOf('../.env')).toThrow();
    expect(() => driver.pathOf('doctor/photo/../../../.env')).toThrow();
  });
});
