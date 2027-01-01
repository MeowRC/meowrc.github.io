#!/usr/bin/env node
/*
 * build-assets.js — v11 asset bundler
 *
 * The site keeps small, single-purpose source layers in assets/ and ships
 * one CSS bundle + one JS bundle per browser family from assets/dist/.
 * Re-run after editing any source layer:  node tools/build-assets.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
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

Object.keys(CSS_BUNDLES).forEach(function (name) {
  var layers = CSS_BUNDLES[name];
  var body = layers.map(function (src) {
    return '/* layer: ' + src + ' */\n' + read(src).replace(/\s+$/, '');
  }).join('\n');
  fs.writeFileSync(path.join(OUT, name), body + '\n');
  console.log('css', name, Buffer.byteLength(body), 'bytes', '<=', layers.join(' + '));
});

Object.keys(JS_BUNDLES).forEach(function (name) {
  var sources = JS_BUNDLES[name];
  var body = sources.map(function (src) {
    return '/* module: ' + src + ' */\n' + read(src).replace(/\s+$/, '');
  }).join('\n;\n');
  fs.writeFileSync(path.join(OUT, name), body + '\n');
  console.log('js ', name, Buffer.byteLength(body), 'bytes', '<=', sources.join(' + '));
});
