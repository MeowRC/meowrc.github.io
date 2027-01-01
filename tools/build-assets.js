#!/usr/bin/env node
/*
 * build-assets.js — v12 asset bundler
 *
 * Concatenates the layered sources in assets/ into one CSS bundle and one JS
 * bundle per browser family, minifies them with esbuild, and writes
 * assets/dist/manifest.json with a content hash for cache busting.
 *
 * Re-run after editing any source layer:  node tools/build-assets.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');
var esbuild = require('esbuild');

var ROOT = path.resolve(__dirname, '..');
var SRC = path.join(ROOT, 'assets');
var OUT = path.join(SRC, 'dist');

function read(name) { return fs.readFileSync(path.join(SRC, name), 'utf8'); }

var SHARED = ['polish.css', 'glow-fx.css', 'compat-android7.css', 'mobile-perf.css', 'ios-adapt.css'];
var SHARED_IE = ['glow-fx.css', 'compat-android7.css', 'mobile-perf.css', 'ios-adapt.css'];

var CSS_BUNDLES = {
  'site.css':        ['index.css', 'aesthetic.css'].concat(SHARED),
  'site-apple.css':  ['index-apple.css', 'aesthetic.css'].concat(SHARED),
  'site-legacy.css': ['index-legacy.css', 'aesthetic.css'].concat(SHARED),
  'site-ie.css':     ['index-ie.css'].concat(SHARED_IE),
  'site-online.css': ['online-base.css', 'aesthetic.css', 'polish.css', 'glow-fx.css',
                      'compat-android7.css', 'mobile-perf.css', 'ios-adapt.css'],
  'site-online-ie.css': ['online-base.css', 'aesthetic.css', 'glow-fx.css',
                         'compat-android7.css', 'mobile-perf.css', 'ios-adapt.css']
};

var JS_BUNDLES = {
  'device.js': ['compat-detect.js', 'mobile-perf.js'],
  'ios.js':    ['ios-adapt.js'],
  'app.js':      ['online-compat.js', 'aesthetic.js', 'glow-fx.js'],
  'app-lite.js': ['online-compat.js', 'glow-fx.js']
};

fs.mkdirSync(OUT, { recursive: true });

var manifest = {};

function hash(s) {
  return crypto.createHash('sha256').update(s).digest('hex').slice(0, 8);
}

function build(name, layers, kind) {
  var body = layers.map(function (src) {
    var tag = kind === 'css' ? '/* layer: ' : '/* module: ';
    return tag + src + ' */\n' + read(src).replace(/\s+$/, '');
  }).join(kind === 'css' ? '\n' : '\n;\n');

  var min = esbuild.transformSync(body, {
    loader: kind,
    minify: true,
    legalComments: 'none',
    charset: 'utf8'
  }).code;

  var markers = layers.map(function (src) {
    return kind === 'css' ? '/* layer: ' + src + ' */' : '/* module: ' + src + ' */';
  }).join('\n');

  var out = markers + '\n' + min;
  fs.writeFileSync(path.join(OUT, name), out);
  manifest[name] = hash(out);
  console.log(kind, name, Buffer.byteLength(out), 'bytes <=', layers.join(' + '));
}

Object.keys(CSS_BUNDLES).forEach(function (name) {
  build(name, CSS_BUNDLES[name], 'css');
});
Object.keys(JS_BUNDLES).forEach(function (name) {
  build(name, JS_BUNDLES[name], 'js');
});

fs.writeFileSync(path.join(OUT, 'manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n');
console.log('manifest: ' + Object.keys(manifest).length + ' entries');