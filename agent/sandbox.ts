import { defineSandbox } from "eve/sandbox";
import { JustBashSandbox } from "eve/sandbox/just-bash";

// A pure-JavaScript shell and file system, so the agent's shell and file tools work on Railway without Docker.
export const environment = JustBashSandbox.environment({ javascript: true, python: true, autoInstall: false });
export default defineSandbox(() => environment.open());
