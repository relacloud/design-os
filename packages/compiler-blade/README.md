# DesignOS Blade compiler

`@designos/compiler-blade` is the Blade target for the DesignOS compiler pipeline. It transforms neutral `ComponentIR` into generated `.blade.php` templates. It does not render `PageDocument` data; that is the responsibility of `designos/renderer-blade`.

The first target supports markup, props, conditionals, loops, default children, and slots. Client-only state, events, effects, and spread bindings produce parity warnings and are not silently emitted.
