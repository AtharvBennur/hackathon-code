import { spawn } from 'child_process';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createConnection } from 'net';

const isProduction = process.env.NODE_ENV === 'production';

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

// Build frontend
function buildFrontend(frontendPath) {
  return new Promise((resolve, reject) => {
    log(`\n🔨 Building frontend for production...`, 'cyan');
    const buildProcess = spawn('npm', ['run', 'build'], {
      cwd: frontendPath,
      stdio: 'inherit',
      shell: true
    });

    buildProcess.on('close', (code) => {
      if (code === 0) {
        log(`✅ Frontend built successfully!`, 'green');
        resolve(true);
      } else {
        log(`❌ Failed to build frontend (exit code: ${code})`, 'red');
        reject(new Error(`Build failed with code ${code}`));
      }
    });

    buildProcess.on('error', (error) => {
      log(`❌ Failed to build frontend: ${error.message}`, 'red');
      reject(error);
    });
  });
}

// Start backend server
function startBackend() {
  log('\n🚀 Starting backend server...', 'blue');
  const backend = spawn('npm', ['start'], {
    cwd: __dirname, // Current directory (backend)
    stdio: 'inherit',
    shell: true
  });

  backend.on('error', (error) => {
    log(`❌ Backend error: ${error.message}`, 'red');
  });

  return backend;
}

// Check if a port is ready
function checkPort(port, host = 'localhost') {
  return new Promise((resolve) => {
    const socket = createConnection(port, host);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => {
      resolve(false);
    });
  });
}

// Wait for port to be ready
async function waitForPort(port, host = 'localhost', maxAttempts = 30, delay = 1000) {
  for (let i = 0; i < maxAttempts; i++) {
    if (await checkPort(port, host)) {
      return true;
    }
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  return false;
}

// Open browser based on platform
function openBrowser(url) {
  const platform = process.platform;
  let command, args;

  if (platform === 'win32') {
    // Windows - use cmd /c start
    command = 'cmd';
    args = ['/c', 'start', '', url];
  } else if (platform === 'darwin') {
    // macOS
    command = 'open';
    args = [url];
  } else {
    // Linux and others
    command = 'xdg-open';
    args = [url];
  }

  spawn(command, args, {
    shell: false,
    stdio: 'ignore'
  });
}

// Start frontend server
function startFrontend() {
  log('\n🚀 Starting frontend server...', 'blue');
  const frontend = spawn('npm', ['run', 'dev'], {
    cwd: join(__dirname, '..', 'frontend'), // Go up one level, then into frontend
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

  // Paths relative to backend directory
  const backendPath = __dirname; // Current directory (backend)
  const rootPath = join(__dirname, '..'); // One level up (root)
  const frontendPath = join(__dirname, '..', 'frontend'); // One level up, then frontend

  // Check and install root dependencies
  if (!hasNodeModules(rootPath)) {
    log('\n📦 Root node_modules not found. Installing root dependencies...', 'yellow');
    try {
      await installDependencies(rootPath, 'root');
    } catch (error) {
      log('\n❌ Failed to install root dependencies. Exiting...', 'red');
      process.exit(1);
    }
  } else {
    log('\n✅ Root dependencies already installed', 'green');
  }

  // Check and install backend dependencies
  if (!hasNodeModules(backendPath)) {
    log('\n📦 Backend node_modules not found. Installing backend dependencies...', 'yellow');
    try {
      await installDependencies(backendPath, 'backend');
    } catch (error) {
      log('\n❌ Failed to install backend dependencies. Exiting...', 'red');
      process.exit(1);
    }
  } else {
    log('\n✅ Backend dependencies already installed', 'green');
  }

  // Check and install frontend dependencies
  if (!hasNodeModules(frontendPath)) {
    log('\n📦 Frontend node_modules not found. Installing frontend dependencies...', 'yellow');
    try {
      await installDependencies(frontendPath, 'frontend');
    } catch (error) {
      log('\n❌ Failed to install frontend dependencies. Exiting...', 'red');
      process.exit(1);
    }
  } else {
    log('\n✅ Frontend dependencies already installed', 'green');
  }

  // Build frontend in production mode (if not already built)
  if (isProduction) {
    const frontendBuildPath = join(frontendPath, 'dist');
    if (!existsSync(frontendBuildPath)) {
      log('\n╔═══════════════════════════════════════════════════════════╗', 'bright');
      log('║     🔨 Production Mode - Building Frontend...             ║', 'bright');
      log('╚═══════════════════════════════════════════════════════════╝', 'bright');
      
      try {
        await buildFrontend(frontendPath);
      } catch (error) {
        log('\n❌ Failed to build frontend. Exiting...', 'red');
        process.exit(1);
      }
    } else {
      log('\n✅ Frontend build already exists', 'green');
    }
  }

  log('\n╔═══════════════════════════════════════════════════════════╗', 'bright');
  log('║     🎉 All dependencies installed! Starting server...     ║', 'bright');
  log('╚═══════════════════════════════════════════════════════════╝', 'bright');

  if (isProduction) {
    // Production: Start only backend (which serves frontend build)
    log('\n🚀 Starting production server...', 'blue');
    const backendProcess = startBackend();

    // Handle process termination
    process.on('SIGINT', () => {
      log('\n\n🛑 Shutting down server...', 'yellow');
      backendProcess.kill();
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      log('\n\n🛑 Shutting down server...', 'yellow');
      backendProcess.kill();
      process.exit(0);
    });

    backendProcess.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        log(`\n❌ Server process exited with code ${code}`, 'red');
      }
    });
  } else {
    // Development: Start both servers
    const backendProcess = startBackend();
    const frontendProcess = startFrontend();

    // Wait for frontend server to be ready and open browser
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    log(`\n⏳ Waiting for frontend server to be ready...`, 'cyan');
    
    waitForPort(5173, 'localhost', 60, 1000).then((isReady) => {
      if (isReady) {
        log(`\n🌐 Opening browser at ${frontendUrl}...`, 'green');
        setTimeout(() => {
          openBrowser(frontendUrl);
          log(`\n✅ Browser opened! Application is ready.`, 'green');
        }, 2000); // Wait 2 seconds after port is ready to ensure server is fully up
      } else {
        log(`\n⚠️  Frontend server took too long to start. Please open ${frontendUrl} manually.`, 'yellow');
      }
    }).catch((error) => {
      log(`\n⚠️  Could not detect frontend server status. Please open ${frontendUrl} manually.`, 'yellow');
    });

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
}

// Run main function
main().catch((error) => {
  log(`\n❌ Fatal error: ${error.message}`, 'red');
  process.exit(1);
});

