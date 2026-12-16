import { defineNitroConfig } from "nitro/config";

// Keep Rolldown's shared SSR helpers out of the server entry that imports
// them. Otherwise a circular chunk can call __exportAll before it exists.
export default defineNitroConfig({
  rolldownConfig: {
    output: {
      codeSplitting: {
        groups: [{ name: "ssr-helpers", test: /[/\\]rolldown-runtime-[\w-]+\.js$/ }],
      },
    },
  },
});
