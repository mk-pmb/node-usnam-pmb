
<!--#echo json="package.json" key="name" underline="=" -->
usnam-pmb
=========
<!--/#echo -->

<!--#echo json="package.json" key="description" -->
Concise stack traces for node.
<!--/#echo -->

Concise stack traces for node.js.



⚠ Degraded UI experience ⚠
--------------------------

Unfortunately, in December 2026, a security vulnerability occurred in our
dependency `pretty-error` that did most of our error styling under the hood.
That was when I had to review the dependency tree and saw a lot of bloat.

That's when I decided I have to fully rewrite a new, lean usnam.

So for now, usnam merely auto-requires [`clarify`][npm-clarify] for you.

  [npm-clarify]: https://www.npmjs.com/package/clarify



Package name
------------

The package name was derrived from "Ausnahme", German for *exception*,
dialectally contracted to the limits of what I could recognize.

I've meanwhile upgraded my sense of humor, but since so many of my packages
depend on this one, I can't reasonably rename it.



Example error display
---------------------

Back in the days when we still used the `pretty-error` module,
an error could have looked like this:

![out of memory](https://github.com/mk-pmb/node-usnam-pmb/raw/master/docs/201220.example-error.png)



Todo
----

* Extend my terminal's font with 📦 (U+1f4e6 Package) and
  📂 (U+1f4c2 Open File Folder).
* Alias prefixes: use 📦 for packages and 📂 for current directory.




<!--#toc stop="scan" -->



&nbsp;


License
-------
<!--#echo json="package.json" key=".license" -->
ISC
<!--/#echo -->
