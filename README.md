# Trace — Code Execution Visualizer

**Understand how your Python programs execute, one step at a time.**

Trace is a Visual Studio Code extension that records the execution of Python programs and lets you explore their runtime behavior alongside your code.

Move through an execution, inspect variables and function scopes, observe supported data structures change and investigate runtime errors or unexpected output through an interactive visual workspace.

Trace is designed for developers and students who want to understand not just *what* a program produces but *how* it gets there.

[**Install Trace from the Visual Studio Marketplace**](https://marketplace.visualstudio.com/items?itemName=zdityz.trace-python-visualizer)

---

## Overview

Debugging often requires reconstructing what happened during a program's execution from print statements, breakpoints and repeated runs.

Trace provides an execution-exploration workspace that brings together:

- Source code
- Execution history
- Runtime state
- Data structure visualizations
- Console output
- Runtime errors

Instead of repeatedly running a program to inspect different moments, Trace records a bounded execution and lets you explore the captured history.

Trace is an execution-exploration companion. It is not an automatic code fixer, AI assistant, notebook or replacement for the native VS Code debugger.

## Features

### Interactive execution history

- Explore recorded execution events through a timeline.
- Move between execution snapshots.
- Inspect the source line associated with each event.
- Review variable values and function scopes at different points in the run.
- Investigate how program state changes over time.

### Runtime state inspection

- Inspect variables and their values.
- Explore function scopes.
- Follow changes in supported data structures.
- Review recorded runtime state through the history table.

### Data structure visualizations

Trace recognizes supported Python structures and provides visual representations to help make their behavior easier to understand.

Recognition is intentionally conservative. Trace focuses on structures it can identify reliably rather than attempting to visualize every arbitrary object.

### Runtime errors and output investigation

- Inspect recorded exceptions.
- Jump to the relevant source location.
- Review traceback information and captured state.
- Compare standard output against an expected result.

### Console and output capture

Trace captures standard output and standard error separately, allowing you to inspect what your program printed during execution.

### Python threads and generators

Trace can include user-code execution from newly created threads and track generator scopes across resumes.

### Focus on project code

Trace excludes virtual environments and installed Python packages from tracing so dependency internals do not overwhelm the execution history.

### Resizable workspace

The Trace panel includes independently resizable areas for:

- Code
- Visualizations
- Runtime State
- Console

Trace remembers your layout and provides a reset control.

---

## Installation

### Install from the Visual Studio Marketplace

1. Open [Trace on the Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=zdityz.trace-python-visualizer).
2. Select **Install**.
3. Open a Python file in VS Code.

You can also search for **Trace: Code Execution Visualizer** in the VS Code Extensions view.

### Install from a VSIX

To install a locally downloaded VSIX:

1. Open the Extensions view in VS Code.
2. Open the `...` menu.
3. Select **Install from VSIX…**.
4. Choose `trace-python-visualizer-1.1.3.vsix`.

---

## Requirements

- Visual Studio Code 1.90.0 or later.
- Python installed on your system.
- A trusted VS Code workspace.

The Microsoft Python extension is recommended. Trace uses its selected Python interpreter automatically.

If the Microsoft Python extension is unavailable, Trace falls back to:

- `python3` on macOS and Linux
- `python` on Windows

Trace requires a trusted workspace to execute Python files. It can open in Restricted Mode but execution is disabled while the workspace is untrusted.

---

## Getting Started

1. Open a Python project in VS Code.
2. Open the Python file you want to explore.
3. Save your file.
4. Click the **Trace Play button** in the editor toolbar.

You can also open the Command Palette and run:

**Trace: Run or Reopen Current Python File**

Trace records the execution and opens the interactive workspace.

Explore the execution timeline, inspect runtime state, review data structures and examine console output.

### Reopen a previous trace

After closing a Trace panel, use the editor toolbar Play button on the same Python file to reopen its last execution when available.

You can also run:

**Trace: Reopen Last Trace**

This opens the most recent recorded execution without rerunning the program.

### Start a fresh execution

To create a new execution even when a saved trace exists, run:

**Trace: Run Current Python File (New Execution)**

You can access this command from the Command Palette or the Python editor context menu.

### Run with a test case

Use:

**Trace: Run with Test Case**

Enter standard input and expected standard output when prompted.

Trace compares standard output against the expected result. Standard error is displayed separately.

Use the two-character sequence `\n` in the input prompt to represent a line break.

---

## Commands

| Command | Description |
|---|---|
| Trace: Run or Reopen Current Python File | Run the current Python file or reopen its previous trace |
| Trace: Run Current Python File (New Execution) | Start a fresh execution |
| Trace: Run with Test Case | Run with supplied input and expected output |
| Trace: Reopen Last Trace | Reopen the most recent recorded execution |

---

## Configuration

Trace settings can be accessed through **VS Code Settings → Trace** or by editing your `settings.json`.

| Setting | Default | Description |
|---|---:|---|
| `trace.pythonPath` | `""` | Optional machine-specific Python interpreter override |
| `trace.executionTimeoutMs` | `15000` | Maximum execution time in milliseconds |
| `trace.maxEvents` | `20000` | Maximum number of execution events recorded |
| `trace.promptForInput` | `"auto"` | Controls when Trace asks for standard input |

Example:

```json
{
  "trace.pythonPath": "",
  "trace.executionTimeoutMs": 15000,
  "trace.maxEvents": 20000,
  "trace.promptForInput": "auto"
}
```

### Standard input behavior

`trace.promptForInput` supports:

- `"auto"` — Ask for input when the file appears to read standard input.
- `"always"` — Ask for input before every run.
- `"never"` — Do not prompt; the program receives empty standard input.

**Run with Test Case** always asks for standard input.

### Execution limits

Trace uses bounded recording to keep execution history manageable.

- Execution timeout: 1,000–120,000 milliseconds.
- Event limit: 100–50,000 events.
- Standard output and standard error are captured up to a bounded size.
- Each trace has a size budget.
- Recent trace files are retained with older files cleaned up when a new run starts.

When a recording limit is reached, Trace stops the program and preserves the available history. Output produced after the recording stops will not be captured.

Trace runs the saved version of the file. Save your changes before starting a run or choose the save-and-run option when prompted.

---

## Security and Privacy

Trace executes your Python program as a separate child process using your current operating-system account and permissions.

**Trace is not a security sandbox.**

A Python program executed through Trace may access files, environment variables, processes and network resources available to your account.

Do not use Trace to execute untrusted code on a machine containing sensitive information. Use an isolated operating-system account, container or virtual machine when necessary.

Execution traces may contain:

- Variable values
- Credentials or tokens
- File paths
- Personal information
- Proprietary data

Treat trace files and screenshots as sensitive.

Trace stores execution traces in VS Code extension storage and does not send your source code or trace data to a remote service.

For security concerns, see [SECURITY.md](SECURITY.md).

---

## Development

Trace is built with TypeScript, JavaScript, and Python.

### Clone the repository

```bash
git clone https://github.com/zdityz/Trace.git
cd Trace
```

### Install dependencies

```bash
npm install
```

### Compile

```bash
npm run compile
```

### Run tests

```bash
npm test
```

The test suite covers the Python tracer and the JavaScript modules responsible for execution state, history, output comparison, structure recognition, visualization, retention, process handling, interpreter selection, input detection and layout behavior.

### Launch the development version

1. Open the project in VS Code.
2. Press **F5**.
3. Use the Extension Development Host to test Trace.

### Package the extension

Install the VS Code Extension packaging CLI:

```bash
npm install -g @vscode/vsce
```

Then package the extension:

```bash
vsce package
```

The generated VSIX can be installed using VS Code's **Install from VSIX…** option.

---

## Acknowledgements

I would like to express my sincere gratitude to **[Kuhu Vilecha](https://www.linkedin.com/in/kuhu-vilecha/)** for her valuable guidance, mentorship and support throughout the development of Trace.

Her encouragement and contributions have been meaningful throughout this journey.

---

## About Me

Hi, I'm **Aditya Srivastava**, a Computer Science student at VIT Vellore specializing in Artificial Intelligence and Machine Learning.

I enjoy building software that makes technical concepts easier to understand and use. My interests include AI/ML, software engineering, developer tools and interactive learning experiences.

Trace began with a simple idea: make program execution easier to understand through visual exploration.

I built Trace to help developers and students reason about runtime behavior, understand data structures and investigate code more intuitively.

**Connect with me:**

- [GitHub](https://github.com/zdityz)
- [Trace on the Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=zdityz.trace-python-visualizer)

---

## License

See the [LICENSE](LICENSE) file for details.
