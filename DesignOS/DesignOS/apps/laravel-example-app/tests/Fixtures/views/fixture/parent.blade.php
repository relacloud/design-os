<section data-parent-root="{{ $id }}">
    @foreach ($children as $child)
        {!! $child !!}
    @endforeach
    @foreach (($slots['body'] ?? []) as $slotChild)
        {!! $slotChild !!}
    @endforeach
</section>
