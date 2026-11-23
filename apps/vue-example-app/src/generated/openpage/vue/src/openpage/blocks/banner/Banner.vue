import "./Banner.css";
<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <template v-if="variant === 'bar'">
      <div class="px-6 py-3 @lg:px-9">
        <div
          class="reveal-fade-up reveal-d1 flex items-center justify-between gap-4 px-5 py-3.5 rounded-lg border border-border-default bg-bg-2"
        >
          <span class="text-[13px] text-text-1">{{
            text ?? "Announcement"
          }}</span>
          <template v-if="linkText">
            <a
              class="openpage-banner-link text-[13px] font-medium text-green hover:text-green-dim transition-colors flex items-center gap-1 shrink-0"
              :href="linkUrl ?? '#'"
              >{{ linkText }}<span aria-hidden="true">→</span></a
            >
          </template>
        </div>
      </div>
    </template>

    <template v-else>
      <div
        class="reveal-fade-up reveal-d1 flex items-center justify-center gap-3 px-4 py-2.5 bg-green/10 border-b border-green/20"
      >
        <span class="text-[12.5px] text-text-0 font-medium">{{
          text ?? "Announcement"
        }}</span>
        <template v-if="linkText">
          <a
            class="openpage-banner-link text-[12.5px] font-semibold text-green hover:text-green-dim transition-colors flex items-center gap-1"
            :href="linkUrl ?? '#'"
            >{{ linkText }}<span aria-hidden="true">→</span></a
          >
        </template>
      </div>
    </template>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "banner",

  props: ["variant", "text", "linkText", "linkUrl"],
});
</script>