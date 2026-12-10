'use strict';

require('clarify');

const osPathSep = require('path').sep;
const parseStackLine = require('parse-nodejs-stacktrace-line-pmb');
const defaultIcons = require(
  'parse-nodejs-stacktrace-line-pmb/extra/defaultPropIcons.js');


const objToStr = Object.prototype.toString;

function trimPrefix(s, p) {
  return ((p && s.startsWith(p)) ? s.slice(p.length) : s);
}

/*
function ellipsisUntil(s, mark) {
  const i = s.indexOf(mark);
  // Insert ellipsis only if we discard at least one character:
  if (i >= 1) { return '…' + s.slice(i); }
  return s;
}
*/

function arrLast(a) { return a[a.length - 1]; }

function popLastIf(a, c) {
  if (!a.length) { return false; }
  const p = c(arrLast(a));
  if (p) { a.pop(); }
  return p;
}



const traceIcons = {
  ...defaultIcons.miscTech,
  package: '📦️',
};


const EX = {

  active: true,
  traceIcons,

  handleUncaughtException(err) {
    if (!EX.active) { return; }
    if (!err) {
      const msg = 'Error handler invoked with false-y argument!';
      return EX.handleUncaughtException(new TypeError(msg));
    }
    try {
      console.error(EX.formatError(err));
      process.exit(1); // eslint-disable-line n/no-process-exit
    } catch (caught) {
      console.error('W: in handleUncaughtException:', String(caught));
    }
  },


  formatError(err) {
    let [msg, ...stack] = err.stack.split(/\n +at /);
    const errName = String(err.name || '');
    msg = EX.simplifyCircumflexPointerMsg(msg, stack);
    if (errName) {
      msg = trimPrefix(msg, errName + ': ');
    }
    msg = '⚠⛍⚠ ' + (errName || '?unnamed_error?') + ' ⚠⛍⚠ ' + msg;

    stack = stack.map(parseStackLine);
    stack = stack.filter(sl => !EX.belongsToInternalFlowControl(sl));
    while (popLastIf(stack, EX.belongsToModuleLoader)) { ; }
    popLastIf(stack, sl => (sl.path === 'node:internal/main/eval_string'));

    stack.forEach(function fmtTraceLine(sl) {
      msg += '\n    ' + traceIcons.name + ' ' + (sl.name || '¬');
      if (sl.alias) { msg += ' ' + traceIcons.alias + ' ' + sl.alias; }
      let path = traceIcons.path + ' ' + sl.path;
      path = EX.shortenModuleDirPaths(path, 'node_modules');
      msg += ' ' + path;
      if (sl.lineno) { msg += ' ' + traceIcons.lineno + sl.lineno; }
    });

    return msg;
  },


  simplifyCircumflexPointerMsg(orig, stack) {
    const [trace, /* codeLine */, columnPtr, blank, ...msg] = orig.split('\n');
    if (blank !== '') { return orig; }
    if (columnPtr.trimStart() !== '^') { return orig; }
    stack.unshift(trace);
    return msg.join('\n');
  },


  looksLikeAnError(x) {
    // NB: instanceof would fail for Errors from VM contexts.
    return (((x && typeof x) === 'object')
      && (objToStr.call(x) === '[object Error]'));
  },


  belongsToModuleLoader(sl) {
    return sl.path.startsWith('node:internal/modules/');
  },


  belongsToInternalFlowControl(sl) {
    const { path } = sl;
    return ((path === 'node:internal/process/execution')
      || (path === 'node:internal/vm')
    );
  },


  shortenModuleDirPaths(path, modDirBn, iconName) {
    const parts = path.split(osPathSep + modDirBn + osPathSep);
    if (parts.length < 2) { return path; }
    parts[0] = '';
    const glue = ' ' + traceIcons[iconName || 'package'];
    return parts.join(glue).trim();
  },


};


process.on('uncaughtException', EX.handleUncaughtException);

module.exports = EX;
