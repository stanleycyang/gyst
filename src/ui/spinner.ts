import ora from "ora";

export function showSpinner(text: string): {
  stop: () => void;
  updateText: (newText: string) => void;
} {
  const spinner = ora({
    text,
    color: "cyan",
    spinner: "dots",
  }).start();

  return {
    stop: () => spinner.stop(),
    updateText: (newText: string) => {
      spinner.text = newText;
    },
  };
}
