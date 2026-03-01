import boxen, { type Options as BoxenOptions } from "boxen";
import chalk from "chalk";

interface BoxOptions {
  title: string;
  content: string;
  footer?: string;
  borderColor?: BoxenOptions["borderColor"];
}

export function drawBox(opts: BoxOptions): string {
  let inner = opts.content;
  if (opts.footer) {
    inner += `\n${chalk.dim(opts.footer)}`;
  }

  return boxen(inner, {
    title: opts.title,
    titleAlignment: "left",
    padding: { top: 0, bottom: 0, left: 1, right: 1 },
    margin: { top: 0, bottom: 0, left: 2, right: 0 },
    borderStyle: "round",
    borderColor: opts.borderColor || "cyan",
  });
}
