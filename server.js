import { spawn } from 'child_process';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Check if node_modules exists
function hasNodeModules(path) {
  return existsSync(join(path, 'node_modules'));
}

// Install dependencies
function installDependencies(path, name) {
  return new Promise((resolve, reject) => {
    log(`\n📦 Installing dependencies for ${name}...`, 'cyan');
    const installProcess = spawn('npm', ['install'], {
      cwd: path,
      stdio: 'inherit',
      shell: true
    });

    installProcess.on('close', (code) => {
      if (code === 0) {
        log(`✅ ${name} dependencies installed successfully!`, 'green');
        resolve(true);
      } else {
        log(`❌ Failed to install ${name} dependencies (exit code: ${code})`, 'red');
        reject(new Error(`Installation failed with code ${code}`));
      }
    });

    installProcess.on('error', (error) => {
      log(`❌ Failed to install ${name} dependencies: ${error.message}`, 'red');
      reject(error);
    });
  });
}

// Start backend server
function startBackend() {
  log('\n🚀 Starting backend server...', 'blue');
  const backend = spawn('npm', ['start'], {
    cwd: join(__dirname, 'backend'),
    stdio: 'inherit',
    shell: true
  });

  backend.on('error', (error) => {
    log(`❌ Backend error: ${error.message}`, 'red');
  });

  return backend;
}

// Start frontend server
function startFrontend() {
  log('\n🚀 Starting frontend server...', 'blue');
  const frontend = spawn('npm', ['run', 'dev'], {
    cwd: join(__dirname, 'frontend'),
    stdio: 'inherit',
    shell: true
  });

  frontend.on('error', (error) => {
    log(`❌ Frontend error: ${error.message}`, 'red');
  });

  return frontend;
}

// Main function
async function main() {
  log('\n╔═══════════════════════════════════════════════════════════╗', 'bright');
  log('║     🚀 AI-ASSIGN-EVAL Setup & Launch                      ║', 'bright');
  log('╚═══════════════════════════════════════════════════════════╝', 'bright');

  const rootPath = __dirname;
  const backendPath = join(rootPath, 'backend');
  const frontendPath = join(rootPath, 'frontend');

  // Check and install root dependencies
  if (!hasNodeModules(rootPath)) {
    log('\n📦 Root node_modules not found. Installing root dependencies...', 'yellow');
    const rootInstalled = await installDependencies(rootPath, 'root');
    if (!rootInstalled) {
      log('\n❌ Failed to install root dependencies. Exiting...', 'red');
      process.exit(1);
    }
  } else {
    log('\n✅ Root dependencies already installed', 'green');
  }

  // Check and install backend dependencies
  if (!hasNodeModules(backendPath)) {
    log('\n📦 Backend node_modules not found. Installing backend dependencies...', 'yellow');
    const backendInstalled = await installDependencies(backendPath, 'backend');
    if (!backendInstalled) {
      log('\n❌ Failed to install backend dependencies. Exiting...', 'red');
      process.exit(1);
    }
  } else {
    log('\n✅ Backend dependencies already installed', 'green');
  }

  // Check and install frontend dependencies
  if (!hasNodeModules(frontendPath)) {
    log('\n📦 Frontend node_modules not found. Installing frontend dependencies...', 'yellow');
    const frontendInstalled = await installDependencies(frontendPath, 'frontend');
    if (!frontendInstalled) {
      log('\n❌ Failed to install frontend dependencies. Exiting...', 'red');
      process.exit(1);
    }
  } else {
    log('\n✅ Frontend dependencies already installed', 'green');
  }

  log('\n╔═══════════════════════════════════════════════════════════╗', 'bright');
  log('║     🎉 All dependencies installed! Starting servers...    ║', 'bright');
  log('╚═══════════════════════════════════════════════════════════╝', 'bright');

  // Start both servers
  const backendProcess = startBackend();
  const frontendProcess = startFrontend();

  // Handle process termination
  process.on('SIGINT', () => {
    log('\n\n🛑 Shutting down servers...', 'yellow');
    backendProcess.kill();
    frontendProcess.kill();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    log('\n\n🛑 Shutting down servers...', 'yellow');
    backendProcess.kill();
    frontendProcess.kill();
    process.exit(0);
  });

  // Handle process errors
  backendProcess.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      log(`\n❌ Backend process exited with code ${code}`, 'red');
    }
  });

  frontendProcess.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      log(`\n❌ Frontend process exited with code ${code}`, 'red');
    }
  });
}

// Run main function
main().catch((error) => {
  log(`\n❌ Fatal error: ${error.message}`, 'red');
  process.exit(1);
});

