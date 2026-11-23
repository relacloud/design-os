<template>
  <section
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      width: '100%',
      padding: `${Number(padding) || 48}px 24px`,
      background: background || 'transparent',
      boxSizing: 'border-box',
    }"
  >
    <div
      :style="{
        width: '100%',
        maxWidth:
          maxWidth === 'narrow'
            ? '720px'
            : maxWidth === 'full'
            ? '100%'
            : '1120px',
        margin: '0 auto',
      }"
    >
      <slot />
    </div>
  </section>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "container",

  props: ["padding", "background", "maxWidth"],
});
</script>