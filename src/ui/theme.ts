import chalk from "chalk";

export const theme = {
  primary: chalk.cyan,
  success: chalk.green,
  warning: chalk.yellow,
  error: chalk.red,
  dim: chalk.dim,
  bold: chalk.bold,
  brand: chalk.bold.cyan,
  code: chalk.bgGray.white,
  heading: (text: string) => chalk.bold.underline(text),
};
