<footer class="op-footer" data-designos-type="{{ $type }}" data-designos-node="{{ $id }}">
    <div class="op-footer-inner">
        <a class="op-brand" href="/">{{ $props['logo'] ?? ($site['name'] ?? 'OpenPage') }}</a>
        <nav class="op-footer-links" aria-label="Footer links">
            @foreach (($props['links'] ?? []) as $link)
                <span>{{ $link }}</span>
            @endforeach
        </nav>
        @if (!empty($props['copyright'])) <small class="op-copyright">{{ $props['copyright'] }}</small> @endif
    </div>
</footer>
