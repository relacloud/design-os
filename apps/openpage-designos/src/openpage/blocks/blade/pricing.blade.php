@php
    $tiers = is_array($props['tiers'] ?? null) ? $props['tiers'] : [];
@endphp
<section class="op-section" data-designos-type="{{ $type }}" data-designos-node="{{ $id }}">
    <div class="op-section-heading">
        <h2>{{ $props['title'] ?? 'Pricing' }}</h2>
        @if (!empty($props['subtitle'])) <p>{{ $props['subtitle'] }}</p> @endif
    </div>
    <div class="op-pricing-grid">
        @foreach ($tiers as $tier)
            <article class="op-price-card {{ !empty($tier['featured']) ? 'op-price-card--featured' : '' }}">
                @if (!empty($tier['featured'])) <span class="op-plan-label">Recommended</span> @endif
                <h3>{{ $tier['name'] ?? 'Plan' }}</h3>
                @if (!empty($tier['description'])) <p>{{ $tier['description'] }}</p> @endif
                <div class="op-price">{{ $tier['price'] ?? '' }} <small>{{ $tier['period'] ?? '' }}</small></div>
                <ul class="op-plan-features">
                    @foreach (($tier['features'] ?? []) as $feature)
                        <li>{{ $feature }}</li>
                    @endforeach
                </ul>
                <a class="op-button {{ !empty($tier['featured']) ? '' : 'op-button--quiet' }}" href="/features">{{ $tier['cta'] ?? 'Choose plan' }}</a>
            </article>
        @endforeach
    </div>
</section>
