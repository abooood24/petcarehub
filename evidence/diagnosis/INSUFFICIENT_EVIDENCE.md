# Diagnosis where initial evidence is insufficient (M4)

**Symptom observed:** On a Windows laptop, `npm.cmd start` stopped straight away with an error saying the port
was already in use (`EADDRINUSE` on port 3000). The site did not open.

**Evidence collected so far:** only the error printed by Node:
[paste the exact error text you saw here]

**Why it cannot identify the root cause:** The error says that *something* is already listening on port 3000,
but not *what*. It does not show the process name or ID, and it does not show whether the port is really in use
or blocked by Windows. Several different causes give the exact same message.

**Candidate causes:**
1. An earlier copy of PetCareHub is still running (for example in another PowerShell window, or a window that
   was closed without stopping the server).
2. A different program is using port 3000 (other course projects, React/Vite dev servers, Docker containers).
3. Windows has reserved a port range that includes 3000 (this can happen with Hyper-V, WSL or Docker),
   so no program can use it even though none is listening.

**Further evidence needed and how to get it:**
- Which process owns the port: `netstat -ano | findstr :3000` gives the PID in the last column.
- What that process is: `tasklist /FI "PID eq <PID>"` (if it is `node.exe`, check whether it is PetCareHub).
- Whether the port is reserved: `netsh interface ipv4 show excludedportrange protocol=tcp` and check if 3000
  is inside one of the listed ranges.
- Whether another port works: `$env:PORT = "3001"; npm.cmd start`. If 3001 works, the problem is specific to 3000.

**Next action / workaround:** The server reads the `PORT` setting, so the app can run on another port while the
cause is checked. The README now explains both the workaround and how to stop the process using port 3000.
