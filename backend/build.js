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

// Main function
async function main() {
  log('\n╔═══════════════════════════════════════════════════════════╗', 'bright');
  log('║     🔨 AI-ASSIGN-EVAL Build Process                       ║', 'bright');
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

  // Build frontend
  log('\n╔═══════════════════════════════════════════════════════════╗', 'bright');
  log('║     🔨 Building Frontend for Production...               ║', 'bright');
  log('╚═══════════════════════════════════════════════════════════╝', 'bright');
  
  try {
    await buildFrontend(frontendPath);
    log('\n╔═══════════════════════════════════════════════════════════╗', 'bright');
    log('║     ✅ Build Complete! Ready for deployment.             ║', 'bright');
    log('╚═══════════════════════════════════════════════════════════╝', 'bright');
  } catch (error) {
    log('\n❌ Build failed. Exiting...', 'red');
    process.exit(1);
  }
}

// Run main function
main().catch((error) => {
  log(`\n❌ Fatal error: ${error.message}`, 'red');
  process.exit(1);
});

