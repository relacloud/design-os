@php
    $items = is_array($props['items'] ?? null) ? $props['items'] : [];
    $variant = ($props['variant'] ?? 'grid') === 'list' ? 'list' : 'grid';
@endphp
<section class="op-section" data-designos-type="{{ $type }}" data-designos-node="{{ $id }}">
    <div class="op-section-heading">
        <h2>{{ $props['title'] ?? $props['headline'] ?? 'Features' }}</h2>
        @if (!empty($props['subtitle'])) <p>{{ $props['subtitle'] }}</p> @endif
    </div>
    <div class="op-feature-grid op-feature-grid--{{ $variant }}">
        @foreach ($items as $item)
            <article class="op-card">
                <h3>{{ $item['name'] ?? $item['title'] ?? $item['question'] ?? $item['value'] ?? $item['logo'] ?? 'Feature' }}</h3>
                <p>{{ $item['description'] ?? $item['answer'] ?? $item['quote'] ?? $item['role'] ?? $item['label'] ?? '' }}</p>
                @if (is_array($item['features'] ?? null) && $item['features'] !== [])
                    <ul>
                        @foreach ($item['features'] as $feature)
                            <li>{{ $feature }}</li>
                        @endforeach
                    </ul>
                @endif
            </article>
        @endforeach
    </div>
</section>
