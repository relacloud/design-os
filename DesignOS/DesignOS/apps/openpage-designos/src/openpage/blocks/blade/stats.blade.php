@php
    $items = is_array($props['items'] ?? null) ? $props['items'] : [];
    $variant = ($props['variant'] ?? 'grid') === 'bar' ? 'bar' : 'grid';
@endphp
<section class="op-section" data-designos-type="{{ $type }}" data-designos-node="{{ $id }}">
    @if (!empty($props['title']) || !empty($props['subtitle']))
        <div class="op-section-heading">
            @if (!empty($props['title'])) <h2>{{ $props['title'] }}</h2> @endif
            @if (!empty($props['subtitle'])) <p>{{ $props['subtitle'] }}</p> @endif
        </div>
    @endif
    <div class="op-stat-grid op-stat-grid--{{ $variant }}">
        @foreach ($items as $item)
            <article class="op-stat">
                <strong>{{ $item['value'] ?? '' }}</strong>
                <span>{{ $item['label'] ?? '' }}</span>
            </article>
        @endforeach
    </div>
</section>
