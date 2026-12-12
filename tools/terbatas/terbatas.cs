// terbatas.exe <persen> <program> [argumen...]
// Runs a program (and everything it starts, e.g. Chrome and ffmpeg) inside a Windows job object whose total CPU use
// is hard-capped at <persen>% of the whole computer (100 = no cap), and every process in it runs at HIGH priority.
// stdin/stdout/stderr are shared with the program; the exit code is passed back. If this helper is killed, the
// program and its children are killed too (KILL_ON_JOB_CLOSE). Build: tools/terbatas/buat.cmd
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

static class Terbatas {
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern IntPtr CreateJobObject(IntPtr a, string name);
  [DllImport("kernel32.dll")] static extern bool SetInformationJobObject(IntPtr job, int cls, IntPtr info, uint len);
  [DllImport("kernel32.dll")] static extern bool AssignProcessToJobObject(IntPtr job, IntPtr proc);
  [DllImport("kernel32.dll")] static extern IntPtr GetCurrentProcess();

  [StructLayout(LayoutKind.Sequential)] struct CpuRate { public uint ControlFlags; public uint CpuRateValue; }
  [StructLayout(LayoutKind.Sequential)] struct Basic {
    public long PerProcessUserTimeLimit, PerJobUserTimeLimit; public uint LimitFlags;
    public UIntPtr MinimumWorkingSetSize, MaximumWorkingSetSize; public uint ActiveProcessLimit;
    public UIntPtr Affinity; public uint PriorityClass, SchedulingClass;
  }
  [StructLayout(LayoutKind.Sequential)] struct Io { public ulong a, b, c, d, e, f; }
  [StructLayout(LayoutKind.Sequential)] struct Extended {
    public Basic BasicLimitInformation; public Io IoInfo;
    public UIntPtr ProcessMemoryLimit, JobMemoryLimit, PeakProcessMemoryUsed, PeakJobMemoryUsed;
  }

  static void Set<T>(IntPtr job, int cls, T value) {
    int n = Marshal.SizeOf(typeof(T)); IntPtr p = Marshal.AllocHGlobal(n);
    try { Marshal.StructureToPtr(value, p, false); if (!SetInformationJobObject(job, cls, p, (uint)n)) Console.Error.WriteLine("terbatas: batas tidak terpasang (" + cls + ", " + Marshal.GetLastWin32Error() + ")"); }
    finally { Marshal.FreeHGlobal(p); }
  }

  static string Quote(string a) {
    if (a.Length > 0 && a.IndexOfAny(new[] { ' ', '\t', '"' }) < 0) return a;
    var sb = new StringBuilder("\""); int bs = 0;
    foreach (char c in a) {
      if (c == '\\') { bs++; continue; }
      if (c == '"') { sb.Append('\\', bs * 2 + 1); sb.Append('"'); bs = 0; continue; }
      sb.Append('\\', bs); bs = 0; sb.Append(c);
    }
    sb.Append('\\', bs * 2); sb.Append('"'); return sb.ToString();
  }

  [DllImport("kernel32.dll")] static extern bool QueryInformationJobObject(IntPtr job, int cls, IntPtr info, uint len, IntPtr ret);
  [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(uint access, bool inherit, uint pid);
  [DllImport("kernel32.dll")] static extern bool SetPriorityClass(IntPtr proc, uint cls);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
  const uint HIGH = 0x80;

  // Every process in the job (the program, Chrome, its GPU process, ffmpeg) gets HIGH priority, so the render wins the
  // CPU and the GPU from the AI team's programs working at the same time (owner, 2026-12-08: "maksimalkan kinerja CPU
  // dan GPU saat render"). Windows does not pass HIGH on to child processes, so new ones are raised every 300 ms.
  static void Naikkan(IntPtr job) {
    var done = new System.Collections.Generic.HashSet<ulong>();
    const int max = 1024; int n = 16 + max * IntPtr.Size;
    IntPtr buf = Marshal.AllocHGlobal(n);
    while (true) {
      Marshal.WriteInt32(buf, 0, max);
      if (QueryInformationJobObject(job, 3, buf, (uint)n, IntPtr.Zero)) {   // JobObjectBasicProcessIdList
        int count = Marshal.ReadInt32(buf, 4);
        for (int i = 0; i < count && i < max; i++) {
          ulong pid = (ulong)Marshal.ReadIntPtr(buf, 8 + i * IntPtr.Size).ToInt64();
          if (done.Contains(pid)) continue;
          IntPtr h = OpenProcess(0x0200 | 0x1000, false, (uint)pid);   // SET_INFORMATION | QUERY_LIMITED_INFORMATION
          if (h != IntPtr.Zero) { if (SetPriorityClass(h, HIGH)) done.Add(pid); CloseHandle(h); }
        }
      }
      System.Threading.Thread.Sleep(300);
    }
  }

  static int Main(string[] args) {
    int persen;
    if (args.Length < 2 || !int.TryParse(args[0], out persen)) { Console.Error.WriteLine("pakai: terbatas.exe <persen> <program> [argumen...]"); return 2; }
    persen = Math.Max(10, Math.Min(100, persen));
    IntPtr job = CreateJobObject(IntPtr.Zero, null);
    var ext = new Extended(); ext.BasicLimitInformation.LimitFlags = 0x2000;   // KILL_ON_JOB_CLOSE
    Set(job, 9, ext);                                                         // JobObjectExtendedLimitInformation
    if (persen < 100) Set(job, 15, new CpuRate { ControlFlags = 0x1 | 0x4, CpuRateValue = (uint)(persen * 100) });   // ENABLE | HARD_CAP
    if (!AssignProcessToJobObject(job, GetCurrentProcess())) Console.Error.WriteLine("terbatas: tidak bisa masuk job (" + Marshal.GetLastWin32Error() + ")");
    var sbArgs = new StringBuilder();
    for (int i = 2; i < args.Length; i++) { if (i > 2) sbArgs.Append(' '); sbArgs.Append(Quote(args[i])); }
    var psi = new ProcessStartInfo(args[1], sbArgs.ToString()) { UseShellExecute = false };
    new System.Threading.Thread(() => Naikkan(job)) { IsBackground = true }.Start();
    try {
      using (var p = Process.Start(psi)) { p.WaitForExit(); return p.ExitCode; }
    } catch (Exception e) { Console.Error.WriteLine("terbatas: " + e.Message); return 127; }
  }
}
