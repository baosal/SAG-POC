const path = require("path");
const { NormalModuleReplacementPlugin } = require("webpack");
const CopyPlugin = require("copy-webpack-plugin");

module.exports = (env = {}) => {
  const isWc = env.wc === "true" || env.wc === true;
  const isParcels = env.parcels === "true" || env.parcels === true;

  return {
    mode: "development",

    entry: isWc
      ? "./app/extension/render/index.wc.js"
      : isParcels
      ? "./app/extension/render/parcels/index.js"
      : "./app/index.js",

    output: {
      path: path.join(__dirname, "public"),
      filename: isWc
        ? "custom-components.js"
        : isParcels
        ? "parcels.js"
        : "index.js",

      ...((isWc || isParcels) && {
        library: { type: "module" },
      }),
    },

    ...((isWc || isParcels) && {
      experiments: { outputModule: true },
    }),

    devtool: isWc || isParcels ? false : "source-map",

    devServer:
      isWc || isParcels
        ? undefined
        : {
            static: {
              directory: path.join(__dirname, "public"),
            },
            hot: true,
            historyApiFallback: true,
            allowedHosts: "all",
            client: {
              overlay: true,
            },
            watchFiles: ["app/**/*"],
          },

    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: {
            loader: "babel-loader",
            options: {
              presets: [["@babel/preset-env", { targets: "defaults" }]],
              plugins: [
                [
                  "@babel/plugin-transform-react-jsx",
                  { pragma: "h", pragmaFrag: "Fragment" },
                ],
              ],
            },
          },
        },
        {
          test: /\.css$/,
          use:
            isWc || isParcels
              ? {
                  loader: "css-loader",
                  options: {
                    exportType: "string",
                  },
                }
              : ["style-loader", "css-loader"],
        },
        {
          test: /\.svg$/,
          type: "asset/source",
        },
      ],
    },

    plugins: [
      ...(!isWc && !isParcels
        ? [
            new CopyPlugin({
              patterns: [{ from: "app/index.html", to: "." }],
            }),
          ]
        : []),

      new NormalModuleReplacementPlugin(
        /^(..\/preact|preact)(\/[^/]+)?$/,
        function (resource) {
          const replMap = {
            "preact/hooks": path.resolve(
              "node_modules/preact/hooks/dist/hooks.module.js"
            ),
            "preact/jsx-runtime": path.resolve(
              "node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js"
            ),
            preact: path.resolve("node_modules/preact/dist/preact.module.js"),
            "../preact/hooks": path.resolve(
              "node_modules/preact/hooks/dist/hooks.module.js"
            ),
            "../preact/jsx-runtime": path.resolve(
              "node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js"
            ),
            "../preact": path.resolve(
              "node_modules/preact/dist/preact.module.js"
            ),
          };

          const replacement = replMap[resource.request];
          if (replacement) {
            resource.request = replacement;
          }
        }
      ),
    ],
  };
};
