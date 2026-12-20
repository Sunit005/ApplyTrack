import fs from 'fs';
import os from 'os';
import path from 'path';
import net from 'net';
import { spawn } from 'child_process';
import { connectDB, disconnectDB } from '../config/db.js';
import mongoose from 'mongoose';

const CANDIDATE_MONGOD_PATHS = [
  process.env.MONGOD_PATH,
  'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe',
  'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
  'C:\\Program Files\\MongoDB\\Server\\6.0\\bin\\mongod.exe',
  '/usr/bin/mongod',
  '/usr/local/bin/mongod',
].filter(Boolean);

const findMongodBinary = () => CANDIDATE_MONGOD_PATHS.find((candidate) => fs.existsSync(candidate));

const getFreePort = () =>
  new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
    server.on('error', reject);
  });

const waitForPort = (port, timeoutMs = 15000) =>
  new Promise((resolve, reject) => {
    const started = Date.now();
    const attempt = () => {
      const socket = new net.Socket();
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - started >= timeoutMs) {
          reject(new Error(`Timed out waiting for mongod on port ${port}`));
        } else {
          setTimeout(attempt, 150);
        }
      });
      socket.connect(port, '127.0.0.1');
    };
    attempt();
  });

let mongodProcess = null;
let tempDbDir = null;

export const startTestDB = async () => {
  if (process.env.MONGODB_TEST_URI) {
    await connectDB(process.env.MONGODB_TEST_URI);
    return;
  }

  const mongodBinary = findMongodBinary();
  if (!mongodBinary) {
    throw new Error(
      'No MongoDB binary found for tests. Install MongoDB locally or set MONGODB_TEST_URI / MONGOD_PATH.'
    );
  }

  const port = await getFreePort();
  tempDbDir = fs.mkdtempSync(path.join(os.tmpdir(), 'applytrack-test-db-'));

  mongodProcess = spawn(
    mongodBinary,
    ['--dbpath', tempDbDir, '--port', String(port), '--bind_ip', '127.0.0.1', '--quiet'],
    { stdio: 'ignore' }
  );

  await waitForPort(port);
  await connectDB(`mongodb://127.0.0.1:${port}/applytrack_test`);
};

export const clearTestDB = async () => {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
};

export const stopTestDB = async () => {
  await disconnectDB();

  if (mongodProcess) {
    await new Promise((resolve) => {
      mongodProcess.once('exit', resolve);
      mongodProcess.kill();
      setTimeout(resolve, 3000);
    });
    mongodProcess = null;
  }

  if (tempDbDir && fs.existsSync(tempDbDir)) {
    fs.rmSync(tempDbDir, { recursive: true, force: true });
    tempDbDir = null;
  }
};
