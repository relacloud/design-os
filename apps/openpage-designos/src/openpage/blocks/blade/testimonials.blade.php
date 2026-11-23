@php
    $items = is_array($props['items'] ?? null) ? $props['items'] : [];
    $variant = $props['variant'] ?? 'cards';
@endphp
<section class="op-section" data-designos-type="{{ $type }}" data-designos-node="{{ $id }}">
    @if (!empty($props['title']) || !empty($props['subtitle']))
        <div class="op-section-heading">
            @if (!empty($props['title'])) <h2>{{ $props['title'] }}</h2> @endif
            @if (!empty($props['subtitle'])) <p>{{ $props['subtitle'] }}</p> @endif
        </div>
    @endif
    <div class="op-testimonials {{ $variant === 'spotlight' ? 'op-testimonials--spotlight' : '' }}">
        @foreach ($items as $item)
            <article class="op-card">
                <p class="op-quote">{{ $item['quote'] ?? '' }}</p>
                @if (isset($item['rating']))
                    <span class="op-rating" aria-label="{{ (int) $item['rating'] }} out of 5 stars">{{ (int) $item['rating'] }}/5</span>
                @endif
                <div class="op-person">
                    <span class="op-avatar" aria-hidden="true">{{ strtoupper(substr((string) ($item['name'] ?? 'C'), 0, 1)) }}</span>
                    <span><strong>{{ $item['name'] ?? 'Customer' }}</strong><small>{{ $item['role'] ?? '' }}</small></span>
                </div>
            </article>
        @endforeach
    </div>
</section>
