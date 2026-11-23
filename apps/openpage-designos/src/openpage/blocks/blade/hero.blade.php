@php
    $variant = in_array(($props['variant'] ?? 'centered'), ['gradient', 'split', 'minimal', 'centered'], true)
        ? ($props['variant'] ?? 'centered')
        : 'centered';
    $heroClass = 'op-hero op-hero--' . $variant;
    $primaryPath = str_contains(strtolower((string) ($props['primaryCta'] ?? '')), 'feature') ? '/features' : '/pricing';
    $secondaryPath = str_contains(strtolower((string) ($props['secondaryCta'] ?? '')), 'feature') ? '/features' : '/pricing';
@endphp
<section class="{{ $heroClass }}" data-designos-type="{{ $type }}" data-designos-node="{{ $id }}">
    <div class="op-hero-copy">
        @if (!empty($props['badge']))
            <span class="op-badge"><span aria-hidden="true">✦</span>{{ $props['badge'] }}</span>
        @endif
        <h1>{{ $props['headline'] ?? '' }}</h1>
        @if (!empty($props['subheadline']))
            <p class="op-hero-subtitle">{{ $props['subheadline'] }}</p>
        @endif
        <div class="op-hero-actions">
            @if (!empty($props['primaryCta']))
                <a class="op-button" href="{{ $primaryPath }}">{{ $props['primaryCta'] }}</a>
            @endif
            @if (!empty($props['secondaryCta']))
                <a class="op-button op-button--quiet" href="{{ $secondaryPath }}">{{ $props['secondaryCta'] }}</a>
            @endif
        </div>
    </div>
    @if ($variant === 'split')
        <div class="op-hero-preview" aria-hidden="true"><div class="op-preview-frame"><span>Northstar workspace</span><div class="op-preview-lines"><i></i><i></i><i></i></div></div></div>
    @endif
</section>
