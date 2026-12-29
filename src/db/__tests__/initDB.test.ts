jest.mock('../connection', () => ({
  db: {
    execSync: jest.fn(),
    getAllSync: jest.fn(() => []),
    getFirstSync: jest.fn(() => ({ user_version: 5 })),
    runSync: jest.fn(),
  },
}));

import { db } from '../connection';
import { initDB } from '../init';

describe('initDB', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (db.getAllSync as jest.Mock).mockReturnValue([]);
    (db.getFirstSync as jest.Mock).mockReturnValue({ user_version: 5 });
  });

  it('still creates tables and checks columns when schema version is current', () => {
    initDB();

    const statements = (db.execSync as jest.Mock).mock.calls.map((call) => String(call[0]));

    expect(statements.some((sql) => sql.includes('CREATE TABLE IF NOT EXISTS settings'))).toBe(true);
    expect(statements.some((sql) => sql.includes('CREATE TABLE IF NOT EXISTS daily_daf'))).toBe(true);
    expect(db.getAllSync).toHaveBeenCalled();
    expect(statements).toContain('PRAGMA user_version = 5');
  });

  it('adds a missing settings column even when schema version is already current', () => {
    (db.getAllSync as jest.Mock).mockImplementation((sql: string) => {
      if (String(sql).includes('PRAGMA table_info(settings)')) {
        return [{ name: 'id' }, { name: 'notification_hour' }, { name: 'notification_minute' }];
      }
      return [];
    });

    initDB();

    const statements = (db.execSync as jest.Mock).mock.calls.map((call) => String(call[0]));
    expect(statements).toContain('ALTER TABLE settings ADD COLUMN auto_backup_enabled INTEGER DEFAULT 0;');
    expect(statements).toContain('ALTER TABLE settings ADD COLUMN onboarding_completed INTEGER DEFAULT 0;');
  });
});
