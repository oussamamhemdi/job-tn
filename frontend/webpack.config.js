import webpack from 'webpack';
const webpack = require('webpack');

module.exports = (config, options) => {
  config.resolve.fallback = { "url": require.resolve("url/") };

  // Add any other modifications to the config if needed

  return config;
};
