@php
    $items = is_array($props['items'] ?? null) ? $props['items'] : [];
@endphp
<section class="op-section" data-designos-type="{{ $type }}" data-designos-node="{{ $id }}">
    <div class="op-section-heading">
        <h2>{{ $props['title'] ?? 'Frequently Asked Questions' }}</h2>
        @if (!empty($props['subtitle'])) <p>{{ $props['subtitle'] }}</p> @endif
    </div>
    <div class="op-faq-list">
        @foreach ($items as $item)
            <details class="op-faq-item">
                <summary>{{ $item['question'] ?? 'Question' }}</summary>
                <p>{{ $item['answer'] ?? '' }}</p>
            </details>
        @endforeach
    </div>
</section>
