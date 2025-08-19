
const si = require('systeminformation');

const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",

  fgBlack: "\x1b[30m",
  fgWhite: "\x1b[37m",

  bgRed: "\x1b[41m",
  bgWhite: "\x1b[47m"
};

let lineColorToggle = false;

async function displayMetrics() {
  try {
    const timestamp = new Date().toLocaleTimeString();
    console.log(`${colors.bright}--- New Snapshot: ${timestamp} ---${colors.reset}\n`);

    // Collect all the data we need.
    const [processes, networkStats, users] = await Promise.all([
      si.processes(),
      si.networkStats(),
      si.users()
    ]);

    // --- Print the process list ---
    let headerBg = lineColorToggle ? colors.bgWhite : colors.bgRed;
    let headerFg = lineColorToggle ? colors.fgBlack : colors.fgWhite;
    lineColorToggle = !lineColorToggle;
    console.log(`${headerBg}${headerFg}  PID    USER          PROCESS NAME     CPU%   MEM%   STATUS    STARTED TIME  ${colors.reset}`);

    // Limit to the top 20 processes to keep the output manageable.
    const processList = processes.list.slice(0, 20);
    processList.forEach(p => {
      let background = lineColorToggle ? colors.bgWhite : colors.bgRed;
      let foreground = lineColorToggle ? colors.fgBlack : colors.fgWhite;
      lineColorToggle = !lineColorToggle;

      // Ensure fields are formatted to a consistent width for clean columns.
      const pid = String(p.pid).padEnd(6);
      const user = p.user ? p.user.substring(0, 12).padEnd(14) : "N/A".padEnd(14);
      const name = p.name ? p.name.substring(0, 16).padEnd(17) : "N/A".padEnd(17);
      const cpu = p.cpu.toFixed(1).padEnd(6);
      const mem = p.mem.toFixed(1).padEnd(7);
      const status = p.state ? p.state.padEnd(10) : "N/A".padEnd(10);
      const started = new Date(p.started).toLocaleTimeString().padEnd(14);
      
      const processLine = ` ${background}${foreground}${pid}${user}${name}${cpu}${mem}${status}${started}${colors.reset}`;
      console.log(processLine);
    });

    // --- Print the network traffic status ---
    console.log("\n"); // Add a line break for spacing.
    let networkBg = lineColorToggle ? colors.bgWhite : colors.bgRed;
    let networkFg = lineColorToggle ? colors.fgBlack : colors.fgWhite;
    lineColorToggle = !lineColorToggle;
    console.log(`${networkBg}${networkFg}  NETWORK TRAFFIC${colors.reset}`);

    networkStats.forEach(stat => {
      let background = lineColorToggle ? colors.bgWhite : colors.bgRed;
      let foreground = lineColorToggle ? colors.fgBlack : colors.fgWhite;
      lineColorToggle = !lineColorToggle;

      const iface = stat.iface.padEnd(12);
      const rx = (stat.rx_sec / 1024).toFixed(2).padEnd(8); // KB/s
      const tx = (stat.tx_sec / 1024).toFixed(2).padEnd(8); // KB/s

      const networkLine = ` ${background}${foreground}${iface}  ⬇${rx} KB/s  ⬆${tx} KB/s${colors.reset}`;
      console.log(networkLine);
    });

    // --- Print the logged-in users ---
    console.log("\n"); // Add a line break for spacing.
    let userHeaderBg = lineColorToggle ? colors.bgWhite : colors.bgRed;
    let userHeaderFg = lineColorToggle ? colors.fgBlack : colors.fgWhite;
    lineColorToggle = !lineColorToggle;
    console.log(`${userHeaderBg}${userHeaderFg}  LOGGED-IN USERS ${colors.reset}`);
    
    // Sort users by their `user` property for a consistent order.
    users.sort((a, b) => a.user.localeCompare(b.user));
    
    users.forEach(u => {
      let background = lineColorToggle ? colors.bgWhite : colors.bgRed;
      let foreground = lineColorToggle ? colors.fgBlack : colors.fgWhite;
      lineColorToggle = !lineColorToggle;

      const user = u.user.padEnd(12);
      const terminal = (u.terminal || 'N/A').padEnd(12);
      const ip = (u.ip || 'N/A').padEnd(15);
      const loggedIn = new Date(u.time * 1000).toLocaleTimeString().padEnd(12);
      
      const userLine = ` ${background}${foreground}${user}${terminal}${ip}${loggedIn}${colors.reset}`;
      console.log(userLine);
    });

    console.log(`\n${colors.bright}---------------------------------------${colors.reset}\n`);

  } catch (e) {
    console.error('Error fetching system data:', e);
  }
}

// Set up an interval to call the displayMetrics function every 3 seconds.
const intervalId = setInterval(displayMetrics, 3000);

// Set a listener to stop the process gracefully with Ctrl+C.
process.on('SIGINT', () => {
  clearInterval(intervalId);
  console.log("\nAnalytics monitoring stopped.");
  process.exit();
});
