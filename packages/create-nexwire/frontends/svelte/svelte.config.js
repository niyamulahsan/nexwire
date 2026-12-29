/** @type {{ compilerOptions?: import('svelte/compiler').CompileOptions }} */
const config = {
  compilerOptions: {
    warningFilter: (warning) => !warning.code.startsWith("a11y_")
  }
};

export default config;
