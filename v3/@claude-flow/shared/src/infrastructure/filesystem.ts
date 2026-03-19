/**
 * FileSystem Abstraction - ADR-054
 * Allows redirection of file operations to virtual or restricted environments.
 */

export interface FileStats {
  size: number;
  atime: Date;
  mtime: Date;
  ctime: Date;
  birthtime: Date;
  isDirectory(): boolean;
  isFile(): boolean;
}

export interface FileSystem {
  readFile(path: string, encoding?: string): Promise<any>;
  writeFile(path: string, data: any, options?: any): Promise<void>;
  mkdir(path: string, options?: any): Promise<void>;
  readdir(path: string): Promise<string[]>;
  unlink(path: string): Promise<void>;
  stat(path: string): Promise<FileStats>;
  existsSync(path: string): boolean;
}

import * as fs from 'fs';
import { promises as fsPromises } from 'fs';

export class NodeFileSystem implements FileSystem {
  async readFile(path: string, encoding: string = 'utf8'): Promise<any> {
    return fsPromises.readFile(path, encoding as any);
  }

  async writeFile(path: string, data: any, options?: any): Promise<void> {
    return fsPromises.writeFile(path, data, options);
  }

  async mkdir(path: string, options?: any): Promise<void> {
    return fsPromises.mkdir(path, options);
  }

  async readdir(path: string): Promise<string[]> {
    return fsPromises.readdir(path);
  }

  async unlink(path: string): Promise<void> {
    return fsPromises.unlink(path);
  }

  async stat(path: string): Promise<FileStats> {
    const stats = await fsPromises.stat(path);
    return stats;
  }

  existsSync(path: string): boolean {
    return fs.existsSync(path);
  }
}

export class VirtualFileSystem implements FileSystem {
  private files: Map<string, { data: any; stats: FileStats }> = new Map();

  async readFile(path: string, _encoding?: string): Promise<any> {
    const file = this.files.get(path);
    if (!file) throw new Error(`File not found: ${path}`);
    return file.data;
  }

  async writeFile(path: string, data: any, _options?: any): Promise<void> {
    const now = new Date();
    const existing = this.files.get(path);
    const stats: FileStats = {
      size: data.length,
      atime: now,
      mtime: now,
      ctime: now,
      birthtime: existing ? existing.stats.birthtime : now,
      isDirectory: () => false,
      isFile: () => true,
    };
    this.files.set(path, { data, stats });
  }

  async mkdir(_path: string, _options?: any): Promise<void> {
    // Basic implementation
  }

  async readdir(path: string): Promise<string[]> {
    const results: string[] = [];
    for (const key of this.files.keys()) {
      if (key.startsWith(path)) {
        const relative = key.substring(path.length).replace(/^\//, '');
        const firstPart = relative.split('/')[0];
        if (firstPart) results.push(firstPart);
      }
    }
    return [...new Set(results)];
  }

  async unlink(path: string): Promise<void> {
    this.files.delete(path);
  }

  async stat(path: string): Promise<FileStats> {
    const file = this.files.get(path);
    if (!file) throw new Error(`File not found: ${path}`);
    return file.stats;
  }

  existsSync(path: string): boolean {
    return this.files.has(path);
  }
}
