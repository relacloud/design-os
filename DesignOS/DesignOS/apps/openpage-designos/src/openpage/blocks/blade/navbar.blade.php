@php
    $links = is_array($props['links'] ?? null) ? $props['links'] : [];
    $hrefFor = static fn ($label) => match (strtolower((string) $label)) {
        'home' => '/',
        'features' => '/features',
        'pricing' => '/pricing',
        default => '#',
    };
@endphp
<header class="op-header" data-designos-type="{{ $type }}" data-designos-node="{{ $id }}">
    <nav class="op-navbar" aria-label="Main navigation">
        <a class="op-brand" href="/">{{ $props['logo'] ?? ($site['name'] ?? 'OpenPage') }}</a>
        <div class="op-nav-links">
            @foreach ($links as $link)
                <a href="{{ $hrefFor($link) }}" @if (($currentPage['name'] ?? '') === $link) aria-current="page" @endif>{{ $link }}</a>
            @endforeach
        </div>
        @if (!empty($props['ctaText']))
            <a class="op-button op-button--small" href="/pricing">{{ $props['ctaText'] }}</a>
        @endif
    </nav>
</header>
