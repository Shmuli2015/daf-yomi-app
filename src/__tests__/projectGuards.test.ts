type DirectoryEntry = { name: string; isDirectory: () => boolean };

type FileSystem = {
  existsSync: (target: string) => boolean;
  readdirSync: (target: string, options: { withFileTypes: true }) => DirectoryEntry[];
  readFileSync: (target: string, encoding: 'utf8') => string;
};

type PathModule = {
  join: (...parts: string[]) => string;
  extname: (target: string) => string;
  relative: (from: string, to: string) => string;
  sep: string;
};

const fs: FileSystem = require('fs');
const path: PathModule = require('path');

const ROOT = process.cwd();
const EM_DASH = String.fromCharCode(0x2014);
const HEX_COLOR = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-zA-Z])/;

const EM_DASH_ALLOWED_FILES = [
  'src/__tests__/projectGuards.test.ts',
  'src/components/Guide/__tests__/guideContent.test.ts',
  'src/utils/chapterBoundaries.ts',
  'src/utils/chavrutaFootnoteEmphasis.ts',
  'src/utils/commentaryEmphasis.ts',
  'src/utils/windows1255.ts',
];

const IGNORED_DIRECTORIES = new Set(['node_modules', '.git', 'assets', 'android', 'ios']);

function listFiles(directory: string, extensions: string[]): string[] {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry: DirectoryEntry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return IGNORED_DIRECTORIES.has(entry.name) ? [] : listFiles(fullPath, extensions);
    }
    return extensions.includes(path.extname(entry.name)) ? [fullPath] : [];
  });
}

function relativePath(file: string): string {
  return path.relative(ROOT, file).split(path.sep).join('/');
}

function filesContaining(files: string[], matcher: (content: string) => boolean): string[] {
  return files
    .filter((file) => matcher(fs.readFileSync(file, 'utf8')))
    .map(relativePath);
}

describe('project guards', () => {
  it('scans a meaningful number of files', () => {
    expect(listFiles(path.join(ROOT, 'src'), ['.ts', '.tsx']).length).toBeGreaterThan(100);
  });

  it('keeps the em dash out of source and docs', () => {
    const files = [
      ...listFiles(path.join(ROOT, 'src'), ['.ts', '.tsx', '.json']),
      ...listFiles(path.join(ROOT, 'docs'), ['.html', '.css', '.js', '.md']),
    ].filter((file) => !EM_DASH_ALLOWED_FILES.includes(relativePath(file)));
    expect(filesContaining(files, (content) => content.includes(EM_DASH))).toEqual([]);
  });

  it('keeps hardcoded hex colors out of style files and components', () => {
    const styleFiles = listFiles(path.join(ROOT, 'src'), ['.ts', '.tsx']).filter((file) => {
      const relative = relativePath(file);
      return (
        !relative.includes('__tests__') &&
        (relative.endsWith('.styles.ts') || relative.startsWith('src/components/'))
      );
    });
    expect(filesContaining(styleFiles, (content) => HEX_COLOR.test(content))).toEqual([]);
  });
});
