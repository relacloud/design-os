<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <footer
      :class="
        variant === 'minimal'
          ? 'px-6 @md:px-10 py-6'
          : 'border-t border-border-subtle px-6 @md:px-10 py-9 @md:py-11'
      "
    >
      <div
        class="flex flex-col @md:flex-row @md:items-center @md:justify-between gap-5 max-w-6xl mx-auto"
      >
        <a href="/" class="font-semibold tracking-tight text-text-0">{{
          logo || "Brand"
        }}</a>
        <nav
          aria-label="Footer links"
          class="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-text-2"
        >
          <template :key="`${link}-${index}`" v-for="(link, index) in links">
            <span>{{ link }}</span>
          </template>
        </nav>
        <template v-if="copyright">
          <small class="max-w-xs text-xs leading-relaxed text-text-3">{{
            copyright
          }}</small>
        </template>
      </div>
    </footer>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "footer",

  props: ["variant", "logo", "links", "copyright"],
});
</script>