import { plainToInstance } from 'class-transformer';

export const toInstance =
  <T>(cls: new () => T) =>
  ({ value }: { value: unknown }) => {
    const parsed =
      typeof value === 'string'
        ? (() => { try { return JSON.parse(value); } catch { return value; } })()
        : value;
    if (parsed == null) return parsed;
    if (Array.isArray(parsed)) return parsed.map((item) => plainToInstance(cls, item));
    return plainToInstance(cls, parsed);
  };

export const boolTransform = ({ value }: { value: unknown }): boolean => {
  if (typeof value === 'boolean') return value;
  return value === 'true' || value === '1';
};
