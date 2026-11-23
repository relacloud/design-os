<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <template v-if="variant === 'space'">
      <div
        :style="{
          height: `${Number(height) || 60}px`,
        }"
      ></div>
    </template>

    <template v-else>
      <template v-if="variant === 'dots'">
        <div
          class="flex items-center justify-center gap-2 py-8"
          :style="{
            minHeight: `${Number(height) || 60}px`,
          }"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-text-3"></span
          ><span class="w-1.5 h-1.5 rounded-full bg-text-3"></span
          ><span class="w-1.5 h-1.5 rounded-full bg-text-3"></span>
        </div>
      </template>

      <template v-else>
        <div
          class="flex items-center justify-center"
          :style="{
            minHeight: `${Number(height) || 60}px`,
          }"
        >
          <div
            :class="`${
              width === 'narrow'
                ? 'max-w-32'
                : width === 'centered'
                ? 'max-w-xs'
                : 'w-full'
            } mx-auto border-t border-border-default`"
          ></div>
        </div>
      </template>
    </template>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "divider",

  props: ["variant", "height", "width"],
});
</script>