<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="{{ $site['theme']['bg0'] ?? '#09090b' }}">
    <title>{{ $pageTitle }}</title>
    @php
        $manifestPath = public_path('build/manifest.json');
        $manifest = is_file($manifestPath) ? json_decode(file_get_contents($manifestPath), true) : [];
        $stylesheet = is_array($manifest) ? ($manifest['resources/css/app.css']['file'] ?? null) : null;
    @endphp
    @if (is_string($stylesheet) && preg_match('#^assets/[A-Za-z0-9._-]+\.css$#', $stylesheet))
        <link rel="stylesheet" href="{{ '/build/' . $stylesheet }}">
    @endif
</head>
<body class="openpage-body" style="{{ $themeCss }}">
    <a class="op-skip-link" href="#page-content">Skip to content</a>
    {!! $pageHtml !!}
</body>
</html>
