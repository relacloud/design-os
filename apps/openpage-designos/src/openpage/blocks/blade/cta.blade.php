@php
    $variant = ($props['variant'] ?? 'simple') === 'split' ? 'split' : 'simple';
@endphp
<section class="op-cta-section" data-designos-type="{{ $type }}" data-designos-node="{{ $id }}">
    <div class="op-cta op-cta--{{ $variant }}">
        <div>
            <h2>{{ $props['headline'] ?? '' }}</h2>
            @if (!empty($props['subheadline'])) <p>{{ $props['subheadline'] }}</p> @endif
        </div>
        @if (!empty($props['buttonText']))
            <a class="op-button" href="/pricing">{{ $props['buttonText'] }} <span aria-hidden="true">→</span></a>
        @endif
    </div>
</section>
